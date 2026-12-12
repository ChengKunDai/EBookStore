<template>
  <div class="cart">
    <h2 class="page-title">购物车</h2>

    <!-- 购物车有商品时 -->
    <div v-if="cartItems.length > 0" class="cart-container">
      <!-- 左侧：商品列表 -->
      <div class="cart-items">
        <div v-for="item in cartItems" :key="item.id" class="cart-item">
          <router-link :to="`/product/${item.id}`" class="item-image-link">
            <img :src="item.image" :alt="item.name" class="item-image" />
          </router-link>

          <div class="item-details">
            <router-link :to="`/product/${item.id}`" class="item-name-link">
              <h3 class="item-name">{{ item.name }}</h3>
            </router-link>
            <p class="item-price">¥{{ item.price.toFixed(2) }}</p>
            <p class="item-stock">库存 {{ item.stock }} 件</p>
          </div>

          <!-- 数量调节：+/- 按钮 + 直接输入 -->
          <div class="item-quantity">
            <button class="qty-btn" :disabled="item.quantity <= 1" @click="decreaseQuantity(item.id)">-</button>
            <input
              v-model.number="item.quantity"
              type="number"
              class="qty-input"
              min="1"
              :max="item.stock"
              @change="validateQuantity(item)"
            />
            <button class="qty-btn" :disabled="item.quantity >= item.stock" @click="increaseQuantity(item.id)">+</button>
          </div>

          <div class="item-subtotal">¥{{ (item.price * item.quantity).toFixed(2) }}</div>

          <button class="remove-btn" @click="removeItem(item.id)" title="删除商品">删除</button>
        </div>
      </div>

      <!-- 右侧：订单汇总 -->
      <aside class="cart-summary">
        <div class="summary-card">
          <h3>订单汇总</h3>
          <div class="summary-item">
            <span>商品总数:</span>
            <span>{{ totalQuantity }}</span>
          </div>
          <div class="summary-item">
            <span>商品总价:</span>
            <span>¥{{ totalPrice.toFixed(2) }}</span>
          </div>

          <!-- 优惠券输入区 -->
          <div class="coupon-section">
            <div class="coupon-input-group">
              <input v-model="couponInput" type="text" placeholder="输入优惠码" class="coupon-input" />
              <button class="coupon-btn" @click="handleApplyCoupon">使用</button>
            </div>
            <p v-if="couponMessage" :class="couponMessageType">{{ couponMessage }}</p>
            <p class="coupon-hint">试试 SAVE10 / SAVE20 / NEWUSER</p>
            <button v-if="cartStore.couponCode" class="remove-coupon" @click="handleRemoveCoupon">移除优惠券</button>
          </div>

          <div v-if="cartStore.discountAmount > 0" class="summary-item discount">
            <span>优惠:</span>
            <span class="discount-amount">-¥{{ cartStore.discountAmount.toFixed(2) }}</span>
          </div>

          <div class="summary-divider"></div>
          <div class="summary-total">
            <span>应付总额:</span>
            <span class="total-price">¥{{ cartStore.finalTotal.toFixed(2) }}</span>
          </div>
          <button class="checkout-btn" @click="goToCheckout">去结算</button>
          <router-link to="/" class="continue-shopping">继续购物</router-link>
        </div>
      </aside>
    </div>

    <!-- 购物车为空时 -->
    <div v-else class="empty-cart">
      <div class="empty-icon">🛒</div>
      <p class="empty-text">购物车还是空的，去逛逛吧</p>
      <router-link to="/" class="back-to-home">返回首页继续购物</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useCartStore } from '../stores/cart'
import type { CartItem } from '../stores/cart'

const router = useRouter()
const cartStore = useCartStore()

// 用 storeToRefs 解构 State/Getter，保持响应式（直接赋值会丢失响应性）
const { items: cartItems, cartCount: totalQuantity, cartTotal: totalPrice } = storeToRefs(cartStore)

// 薄组件：方法只做事件转发，业务逻辑集中在 Store
const increaseQuantity = (id: number) => cartStore.increaseQuantity(id)
const decreaseQuantity = (id: number) => cartStore.decreaseQuantity(id)
const removeItem = (id: number) => cartStore.removeFromCart(id)
const goToCheckout = () => router.push('/checkout')

// 输入校验：NaN / <1 重置为 1，小数向下取整，并同步回 Store
const validateQuantity = (item: CartItem) => {
  if (isNaN(item.quantity) || item.quantity < 1) {
    item.quantity = 1
  }
  if (!Number.isInteger(item.quantity)) {
    item.quantity = Math.floor(item.quantity)
  }
  cartStore.updateQuantity(item.id, item.quantity)
}

// 优惠券逻辑
const couponInput = ref('')
const couponMessage = ref('')
const couponMessageType = ref('success')

const handleApplyCoupon = () => {
  const code = couponInput.value.trim().toUpperCase()
  if (!code) {
    couponMessage.value = '请输入优惠码'
    couponMessageType.value = 'error'
    return
  }
  const success = cartStore.applyCoupon(code)
  couponMessage.value = success ? '优惠券已应用' : '无效的优惠码'
  couponMessageType.value = success ? 'success' : 'error'
}

const handleRemoveCoupon = () => {
  cartStore.removeCoupon()
  couponInput.value = ''
  couponMessage.value = '已移除优惠券'
  couponMessageType.value = 'success'
}
</script>

<style scoped>
.cart {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 20px 40px;
}

.page-title {
  font-size: 32px;
  font-weight: 600;
  margin-bottom: 30px;
  color: #333;
}

/* Grid 双栏布局：左侧自适应，右侧固定 320px */
.cart-container {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 30px;
}

.cart-items {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

/* 商品行五列 Grid：图片 · 信息 · 数量 · 小计 · 删除 */
.cart-item {
  display: grid;
  grid-template-columns: 80px 1fr 150px 120px 60px;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border-bottom: 1px solid #e0e0e0;
  transition: background-color 0.3s ease;
}

.cart-item:last-child {
  border-bottom: none;
}

.cart-item:hover {
  background-color: #f9f9f9;
}

.item-image-link {
  display: block;
}

.item-image {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: 4px;
}

.item-name-link {
  text-decoration: none;
  color: inherit;
}

.item-name {
  font-size: 16px;
  font-weight: 600;
  margin: 0 0 8px;
  color: #333;
}

.item-name-link:hover .item-name {
  color: #4caf50;
}

.item-price {
  font-size: 14px;
  color: #ff6b6b;
  font-weight: 600;
  margin: 0 0 4px;
}

.item-stock {
  font-size: 12px;
  color: #999;
  margin: 0;
}

.item-quantity {
  display: flex;
  align-items: center;
  gap: 6px;
}

.qty-btn {
  width: 30px;
  height: 30px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background-color: white;
  color: #333;
  font-size: 16px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.qty-btn:hover:not(:disabled) {
  border-color: #4caf50;
  color: #4caf50;
}

.qty-btn:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.qty-input {
  width: 50px;
  height: 30px;
  text-align: center;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
}

.item-subtotal {
  font-size: 16px;
  font-weight: 600;
  color: #333;
  text-align: right;
}

.remove-btn {
  border: none;
  background: none;
  color: #f44336;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 0;
}

.remove-btn:hover {
  text-decoration: underline;
}

/* 汇总卡片：sticky 粘性定位 */
.cart-summary {
  height: fit-content;
  position: sticky;
  top: 100px;
}

.summary-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 20px;
}

.summary-card h3 {
  font-size: 18px;
  margin: 0 0 20px;
  color: #333;
}

.summary-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #555;
  margin-bottom: 14px;
}

.summary-item.discount {
  color: #4caf50;
}

.discount-amount {
  font-weight: 600;
}

.coupon-section {
  margin: 18px 0;
  padding: 14px 0;
  border-top: 1px dashed #e0e0e0;
  border-bottom: 1px dashed #e0e0e0;
}

.coupon-input-group {
  display: flex;
  gap: 6px;
}

.coupon-input {
  flex: 1;
  min-width: 0;
  padding: 8px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 13px;
}

.coupon-btn {
  padding: 8px 12px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
}

.coupon-btn:hover {
  background-color: #45a049;
}

.coupon-section p {
  margin: 8px 0 0;
  font-size: 12px;
}

.coupon-section .success {
  color: #4caf50;
}

.coupon-section .error {
  color: #f44336;
}

.coupon-hint {
  color: #999;
}

.remove-coupon {
  margin-top: 6px;
  border: none;
  background: none;
  color: #999;
  font-size: 12px;
  cursor: pointer;
  text-decoration: underline;
  padding: 0;
}

.summary-divider {
  height: 1px;
  background-color: #e0e0e0;
  margin: 16px 0;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 20px;
}

.total-price {
  font-size: 22px;
  color: #ff6b6b;
}

.checkout-btn {
  width: 100%;
  padding: 12px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.checkout-btn:hover {
  background-color: #45a049;
}

.continue-shopping {
  display: block;
  text-align: center;
  margin-top: 14px;
  color: #666;
  font-size: 13px;
  text-decoration: none;
}

.continue-shopping:hover {
  color: #4caf50;
}

.empty-cart {
  text-align: center;
  padding: 60px 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 20px;
}

.empty-text {
  font-size: 18px;
  color: #666;
  margin-bottom: 24px;
}

.back-to-home {
  display: inline-block;
  padding: 10px 24px;
  background-color: #4caf50;
  color: white;
  border-radius: 4px;
  text-decoration: none;
}

.back-to-home:hover {
  background-color: #45a049;
}

/* 移动端适配：双栏 → 单栏，五列 → 两列 */
@media (max-width: 768px) {
  .cart-container {
    grid-template-columns: 1fr;
  }

  .cart-item {
    grid-template-columns: 60px 1fr;
  }

  .item-image {
    width: 60px;
    height: 60px;
  }

  .cart-summary {
    position: relative;
    top: 0;
  }
}
</style>
