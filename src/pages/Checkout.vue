<template>
  <div class="checkout">
    <h2 class="page-title">订单结算</h2>

    <div v-if="cartItems.length > 0" class="checkout-container">
      <!-- 左侧：收货信息表单 -->
      <div class="checkout-form">
        <section class="form-section">
          <h3 class="section-title">收货信息</h3>

          <div class="form-group">
            <label for="receiverName">收货人姓名 <span class="required">*</span></label>
            <input
              id="receiverName"
              v-model="orderForm.receiverName"
              type="text"
              placeholder="请输入收货人姓名"
              @blur="validateField('receiverName')"
            />
            <p v-if="errors.receiverName" class="error-text">{{ errors.receiverName }}</p>
          </div>

          <div class="form-group">
            <label for="phone">手机号码 <span class="required">*</span></label>
            <input
              id="phone"
              v-model="orderForm.phone"
              type="tel"
              placeholder="请输入11位手机号码"
              @blur="validateField('phone')"
            />
            <p v-if="errors.phone" class="error-text">{{ errors.phone }}</p>
          </div>

          <div class="form-group">
            <label for="city">所在城市 <span class="required">*</span></label>
            <input
              id="city"
              v-model="orderForm.city"
              type="text"
              placeholder="请输入所在城市"
              @blur="validateField('city')"
            />
            <p v-if="errors.city" class="error-text">{{ errors.city }}</p>
          </div>

          <div class="form-group">
            <label for="address">详细地址 <span class="required">*</span></label>
            <input
              id="address"
              v-model="orderForm.address"
              type="text"
              placeholder="请输入详细收货地址"
              @blur="validateField('address')"
            />
            <p v-if="errors.address" class="error-text">{{ errors.address }}</p>
          </div>
        </section>

        <section class="form-section">
          <h3 class="section-title">配送方式</h3>
          <div class="radio-group">
            <label class="radio-label" :class="{ selected: orderForm.delivery === 'standard' }">
              <input v-model="orderForm.delivery" type="radio" value="standard" />
              <span>标准配送（免费，3-5天）</span>
            </label>
            <label class="radio-label" :class="{ selected: orderForm.delivery === 'express' }">
              <input v-model="orderForm.delivery" type="radio" value="express" />
              <span>快速配送（¥10，次日达）</span>
            </label>
          </div>
        </section>

        <section class="form-section">
          <h3 class="section-title">支付方式</h3>
          <div class="radio-group">
            <label class="radio-label" :class="{ selected: orderForm.payment === 'alipay' }">
              <input v-model="orderForm.payment" type="radio" value="alipay" />
              <span>支付宝</span>
            </label>
            <label class="radio-label" :class="{ selected: orderForm.payment === 'wechat' }">
              <input v-model="orderForm.payment" type="radio" value="wechat" />
              <span>微信支付</span>
            </label>
            <label class="radio-label" :class="{ selected: orderForm.payment === 'cod' }">
              <input v-model="orderForm.payment" type="radio" value="cod" />
              <span>货到付款</span>
            </label>
          </div>
        </section>
      </div>

      <!-- 右侧：订单明细 -->
      <aside class="order-summary">
        <div class="summary-card">
          <h3>订单明细</h3>
          <div v-for="item in cartItems" :key="item.id" class="order-item">
            <span class="order-item-name">{{ item.name }} ×{{ item.quantity }}</span>
            <span>¥{{ (item.price * item.quantity).toFixed(2) }}</span>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-line">
            <span>商品总价</span>
            <span>¥{{ subtotal.toFixed(2) }}</span>
          </div>
          <div v-if="couponDiscount > 0" class="summary-line discount">
            <span>优惠券优惠</span>
            <span>-¥{{ couponDiscount.toFixed(2) }}</span>
          </div>
          <div class="summary-line">
            <span>配送费</span>
            <span>{{ shippingFee > 0 ? `¥${shippingFee.toFixed(2)}` : '免费' }}</span>
          </div>

          <div class="summary-divider"></div>

          <div class="summary-total">
            <span>应付总额</span>
            <span class="total-price">¥{{ totalAmount.toFixed(2) }}</span>
          </div>

          <button class="submit-btn" @click="submitOrder">提交订单</button>
          <router-link to="/cart" class="back-to-cart">← 返回购物车</router-link>
        </div>
      </aside>
    </div>

    <!-- 空购物车 -->
    <div v-else class="empty-checkout">
      <p>购物车为空，无法结算。</p>
      <router-link to="/" class="back-to-home">去选购商品</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, computed } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { useCartStore } from '../stores/cart'
import { useOrderStore } from '../stores/orders'

const router = useRouter()
const cartStore = useCartStore()
const orderStore = useOrderStore()

// 用 storeToRefs 保持 State/Getter 的响应式
const { items: cartItems, cartTotal: subtotal, discountAmount: couponDiscount } = storeToRefs(cartStore)

const orderForm = reactive({
  receiverName: '',
  phone: '',
  city: '',
  address: '',
  delivery: 'standard' as 'standard' | 'express',
  payment: 'alipay' as 'alipay' | 'wechat' | 'cod'
})

const shippingFee = computed(() => (orderForm.delivery === 'express' ? 10 : 0))

// 应付总额 = 商品总价 - 优惠 + 配送费
const totalAmount = computed(() => {
  const total = subtotal.value - couponDiscount.value + shippingFee.value
  return total > 0 ? total : 0
})

// 表单验证（AI 辅助场景二：validateOrderForm）
type FieldName = 'receiverName' | 'phone' | 'city' | 'address'
const errors = reactive<Record<FieldName, string>>({
  receiverName: '',
  phone: '',
  city: '',
  address: ''
})

const validateField = (field: FieldName) => {
  const value = orderForm[field].trim()
  switch (field) {
    case 'receiverName':
      errors.receiverName = value ? '' : '请输入收货人姓名'
      break
    case 'phone':
      if (!value) {
        errors.phone = '请输入手机号码'
      } else if (!/^1[3-9]\d{9}$/.test(value)) {
        errors.phone = '请输入正确的手机号码'
      } else {
        errors.phone = ''
      }
      break
    case 'city':
      errors.city = value ? '' : '请输入所在城市'
      break
    case 'address':
      errors.address = value ? '' : '请输入收货地址'
      break
  }
}

const validateForm = () => {
  ;(['receiverName', 'phone', 'city', 'address'] as FieldName[]).forEach(validateField)
  return !Object.values(errors).some((msg) => msg)
}

// 提交订单：验证 → 建单 → 清空购物车 → 提示 → 跳转
const submitOrder = () => {
  if (!validateForm()) {
    alert('请完善收货信息后再提交订单')
    return
  }

  const orderItems = cartItems.value.map((item) => ({
    id: item.id,
    name: item.name,
    price: item.price,
    quantity: item.quantity
  }))

  const order = orderStore.createOrder(
    orderItems,
    totalAmount.value,
    `${orderForm.city}，${orderForm.address}（${orderForm.receiverName} ${orderForm.phone}）`
  )

  cartStore.clearCart()

  alert(`订单已提交！\n订单号：${order.id}\n应付金额：¥${totalAmount.value.toFixed(2)}`)
  router.push('/user')
}
</script>

<style scoped>
.checkout {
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

.checkout-container {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 30px;
  align-items: start;
}

.form-section {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 24px;
  margin-bottom: 20px;
}

.section-title {
  font-size: 18px;
  margin: 0 0 20px;
  color: #333;
  padding-bottom: 12px;
  border-bottom: 1px solid #e0e0e0;
}

.form-group {
  margin-bottom: 18px;
}

.form-group:last-child {
  margin-bottom: 0;
}

.form-group label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  color: #555;
  margin-bottom: 8px;
}

.required {
  color: #f44336;
}

.form-group input[type='text'],
.form-group input[type='tel'] {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  box-sizing: border-box;
}

.error-text {
  color: #f44336;
  font-size: 12px;
  margin: 6px 0 0;
}

.radio-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.radio-label {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 16px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  color: #555;
  transition: all 0.3s ease;
}

.radio-label.selected {
  border-color: #4caf50;
  background-color: #f0f8f5;
  color: #4caf50;
}

.radio-label input {
  accent-color: #4caf50;
}

.order-summary {
  position: sticky;
  top: 100px;
}

.summary-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 24px;
}

.summary-card h3 {
  font-size: 18px;
  margin: 0 0 20px;
  color: #333;
}

.order-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  color: #555;
  margin-bottom: 12px;
}

.order-item-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.summary-divider {
  height: 1px;
  background-color: #e0e0e0;
  margin: 16px 0;
}

.summary-line {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #555;
  margin-bottom: 14px;
}

.summary-line.discount {
  color: #4caf50;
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
  font-size: 24px;
  color: #ff6b6b;
}

.submit-btn {
  width: 100%;
  padding: 13px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.3s ease;
}

.submit-btn:hover {
  background-color: #45a049;
}

.back-to-cart {
  display: block;
  text-align: center;
  margin-top: 14px;
  color: #666;
  font-size: 13px;
  text-decoration: none;
}

.back-to-cart:hover {
  color: #4caf50;
}

.empty-checkout {
  text-align: center;
  padding: 80px 20px;
  background-color: white;
  border-radius: 8px;
  color: #666;
}

.back-to-home {
  display: inline-block;
  margin-top: 16px;
  padding: 10px 24px;
  background-color: #4caf50;
  color: white;
  border-radius: 4px;
  text-decoration: none;
}

@media (max-width: 992px) {
  .checkout-container {
    grid-template-columns: 1fr;
  }

  .order-summary {
    position: relative;
    top: 0;
  }
}
</style>
