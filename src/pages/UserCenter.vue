<template>
  <div class="user-center">
    <h2 class="page-title">个人中心</h2>

    <!-- 未登录：引导去登录页（导航守卫已拦截，这里作为兜底展示） -->
    <div v-if="!isLoggedIn" class="login-prompt">
      <div class="prompt-icon">🔒</div>
      <h3>请先登录</h3>
      <p>登录后即可查看订单、管理收藏与个人信息。</p>
      <router-link :to="{ name: 'Login', query: { redirect: '/user' } }" class="prompt-btn">
        去登录
      </router-link>
    </div>

    <div v-else class="user-container">
      <aside class="user-sidebar">
        <div class="user-card">
          <div class="user-avatar">👤</div>
          <h3 class="user-name">{{ user?.name }}</h3>
          <p class="user-email">{{ user?.email }}</p>
          <button class="logout-btn" @click="logout">退出登录</button>
        </div>
      </aside>

      <main class="user-content">
        <!-- Tab 切换：个人信息 / 订单管理 / 收藏管理（PPT5 用户中心方案） -->
        <div class="tab-bar">
          <button
            v-for="tab in tabs"
            :key="tab.key"
            :class="['tab-btn', { active: activeTab === tab.key }]"
            @click="activeTab = tab.key"
          >
            {{ tab.label }}
          </button>
        </div>

        <!-- 订单管理 -->
        <section v-if="activeTab === 'orders'" class="user-section">
          <h3 class="section-title">我的订单</h3>

          <div v-if="orders.length > 0" class="orders-list">
            <div v-for="order in orders" :key="order.id" class="order-item">
              <div class="order-header">
                <span class="order-id">订单号: {{ order.id }}</span>
                <span :class="['order-status', order.status]">{{ getStatusText(order.status) }}</span>
              </div>

              <div class="order-content">
                <span class="order-date">{{ order.date }}</span>
                <span class="order-amount">¥{{ order.amount.toFixed(2) }}</span>
              </div>

              <div class="order-action">
                <button class="detail-btn" @click="viewOrderDetail(order.id)">查看详情</button>
              </div>
            </div>
          </div>

          <div v-else class="no-orders">暂无订单记录，去挑选几本好书吧</div>
        </section>

        <!-- 收藏管理 -->
        <section v-if="activeTab === 'favorites'" class="user-section">
          <h3 class="section-title">
            我的收藏
            <span class="count-badge">{{ favorites.length }}</span>
          </h3>

          <div v-if="favorites.length > 0" class="favorites-grid">
            <div v-for="item in favorites" :key="item.id" class="favorite-item">
              <router-link :to="`/product/${item.id}`" class="fav-image-link">
                <img :src="item.image" :alt="item.name" class="fav-image" />
              </router-link>
              <div class="fav-info">
                <router-link :to="`/product/${item.id}`" class="fav-name">{{ item.name }}</router-link>
                <p class="fav-price">¥{{ item.price.toFixed(2) }}</p>
                <div class="fav-actions">
                  <button class="fav-add-cart" @click="addToCart(item)">加入购物车</button>
                  <button class="fav-remove" @click="favoritesStore.removeFavorite(item.id)">取消收藏</button>
                </div>
              </div>
            </div>
          </div>

          <div v-else class="no-orders">还没有收藏的商品，去首页逛逛吧</div>
        </section>

        <!-- 账户信息 -->
        <section v-if="activeTab === 'profile'" class="user-section">
          <h3 class="section-title">账户信息</h3>

          <template v-if="!isEditing">
            <div class="user-info">
              <div class="info-item">
                <span class="label">姓名:</span>
                <span class="value">{{ user?.name }}</span>
              </div>
              <div class="info-item">
                <span class="label">邮箱:</span>
                <span class="value">{{ user?.email }}</span>
              </div>
              <div class="info-item">
                <span class="label">电话:</span>
                <span class="value">{{ user?.phone || '未填写' }}</span>
              </div>
              <div class="info-item">
                <span class="label">地址:</span>
                <span class="value">{{ user?.address || '未填写' }}</span>
              </div>
            </div>
            <button class="edit-btn" @click="startEdit">编辑个人信息</button>
          </template>

          <template v-else>
            <div class="edit-form">
              <div class="edit-field">
                <label>姓名</label>
                <input v-model="editForm.name" type="text" />
              </div>
              <div class="edit-field">
                <label>邮箱</label>
                <input v-model="editForm.email" type="email" />
              </div>
              <div class="edit-field">
                <label>电话</label>
                <input v-model="editForm.phone" type="tel" />
              </div>
              <div class="edit-field">
                <label>地址</label>
                <input v-model="editForm.address" type="text" />
              </div>
              <p v-if="editError" class="edit-error">{{ editError }}</p>
              <div class="edit-actions">
                <button class="save-btn" @click="saveProfile">保存</button>
                <button class="cancel-btn" @click="isEditing = false">取消</button>
              </div>
            </div>
          </template>
        </section>
      </main>
    </div>

    <!-- 订单详情弹层 -->
    <div v-if="selectedOrder" class="modal-mask" @click.self="selectedOrder = null">
      <div class="order-modal">
        <div class="modal-header">
          <h3>订单详情</h3>
          <button class="modal-close" @click="selectedOrder = null">×</button>
        </div>
        <div class="modal-body">
          <div class="modal-meta">
            <span>订单号：{{ selectedOrder.id }}</span>
            <span>下单时间：{{ selectedOrder.date }}</span>
            <span :class="['order-status', selectedOrder.status]">
              {{ getStatusText(selectedOrder.status) }}
            </span>
          </div>
          <div class="modal-items">
            <div v-for="line in selectedOrder.items" :key="line.id" class="modal-item">
              <span>{{ line.name }} × {{ line.quantity }}</span>
              <span>¥{{ (line.price * line.quantity).toFixed(2) }}</span>
            </div>
          </div>
          <div class="modal-total">
            <span>订单总额</span>
            <span class="modal-amount">¥{{ selectedOrder.amount.toFixed(2) }}</span>
          </div>
          <div class="modal-address">
            <span class="label">收货地址：</span>{{ selectedOrder.shippingAddress }}
          </div>
          <div v-if="selectedOrder.trackingNumber" class="modal-address">
            <span class="label">物流单号：</span>{{ selectedOrder.trackingNumber }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { storeToRefs } from 'pinia'
import { useUserStore } from '../stores/user'
import { useOrderStore } from '../stores/orders'
import { useFavoritesStore } from '../stores/favorites'
import { useCartStore } from '../stores/cart'
import type { Order } from '../stores/orders'
import type { Product } from '../stores/products'

const userStore = useUserStore()
const orderStore = useOrderStore()
const favoritesStore = useFavoritesStore()
const cartStore = useCartStore()

// 用 storeToRefs 保持响应式：直接解构 store 状态会丢失响应式
const { isLoggedIn, user } = storeToRefs(userStore)
const { orders } = storeToRefs(orderStore)
const { favorites } = storeToRefs(favoritesStore)

type TabKey = 'orders' | 'favorites' | 'profile'
const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'orders', label: '我的订单' },
  { key: 'favorites', label: '我的收藏' },
  { key: 'profile', label: '账户信息' }
]
const activeTab = ref<TabKey>('orders')

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '待支付',
    processing: '待发货',
    shipped: '已发货',
    delivered: '已签收'
  }
  return statusMap[status] || '未知'
}

const logout = () => {
  userStore.logout()
}

const addToCart = (product: Product) => {
  cartStore.addToCart(product, 1)
}

// 订单详情：读取 Store 中的订单数据，渲染弹层
const selectedOrder = ref<Order | null>(null)
const viewOrderDetail = (orderId: string) => {
  selectedOrder.value = orderStore.orderById(orderId) ?? null
}

// 编辑个人信息
const isEditing = ref(false)
const editError = ref('')
const editForm = reactive({ name: '', email: '', phone: '', address: '' })

const startEdit = () => {
  editError.value = ''
  editForm.name = user.value?.name ?? ''
  editForm.email = user.value?.email ?? ''
  editForm.phone = user.value?.phone ?? ''
  editForm.address = user.value?.address ?? ''
  isEditing.value = true
}

const saveProfile = () => {
  if (!editForm.name.trim() || !editForm.email.trim()) {
    editError.value = '姓名和邮箱不能为空'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.email.trim())) {
    editError.value = '请输入正确的邮箱地址'
    return
  }
  userStore.updateProfile({
    name: editForm.name.trim(),
    email: editForm.email.trim(),
    phone: editForm.phone.trim(),
    address: editForm.address.trim()
  })
  isEditing.value = false
  editError.value = ''
}
</script>

<style scoped>
.user-center {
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

.login-prompt {
  text-align: center;
  padding: 70px 20px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.prompt-icon {
  font-size: 56px;
  margin-bottom: 16px;
}

.login-prompt h3 {
  font-size: 20px;
  margin: 0 0 10px;
  color: #333;
}

.login-prompt p {
  color: #999;
  font-size: 14px;
  margin: 0 0 24px;
}

.prompt-btn {
  display: inline-block;
  padding: 10px 28px;
  background-color: #4caf50;
  color: white;
  border-radius: 4px;
  text-decoration: none;
  font-weight: 600;
}

.user-container {
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 30px;
}

.user-sidebar {
  height: fit-content;
  position: sticky;
  top: 100px;
}

.user-card {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 30px 20px;
  text-align: center;
}

.user-avatar {
  font-size: 64px;
  margin-bottom: 15px;
}

.user-name {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 8px;
  color: #333;
}

.user-email {
  font-size: 14px;
  color: #999;
  margin: 0 0 20px;
  word-break: break-all;
}

.logout-btn {
  width: 100%;
  padding: 10px;
  background-color: #f5f5f5;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  color: #666;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background-color: #ffebee;
  border-color: #f44336;
  color: #f44336;
}

.user-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.tab-bar {
  display: flex;
  gap: 8px;
  background-color: white;
  padding: 8px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.tab-btn {
  flex: 1;
  padding: 10px;
  border: none;
  background: none;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
  color: #666;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  background-color: #f5f5f5;
}

.tab-btn.active {
  background-color: #4caf50;
  color: white;
}

.user-section {
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  padding: 30px;
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 20px;
  color: #333;
}

.count-badge {
  display: inline-block;
  margin-left: 6px;
  padding: 2px 8px;
  background-color: #f0f8f5;
  color: #4caf50;
  border-radius: 12px;
  font-size: 12px;
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.order-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  transition: background-color 0.3s ease;
}

.order-item:hover {
  background-color: #f9f9f9;
}

.order-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.order-id {
  font-weight: 600;
  color: #333;
}

.order-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  width: fit-content;
}

.order-status.pending {
  background-color: #fff3cd;
  color: #856404;
}

.order-status.processing {
  background-color: #d1ecf1;
  color: #0c5460;
}

.order-status.shipped {
  background-color: #d4edda;
  color: #155724;
}

.order-status.delivered {
  background-color: #d4edda;
  color: #155724;
}

.order-content {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex: 1;
  text-align: right;
}

.order-date {
  font-size: 12px;
  color: #999;
}

.order-amount {
  font-size: 16px;
  font-weight: 600;
  color: #ff6b6b;
}

.order-action {
  margin-left: 20px;
}

.detail-btn {
  padding: 8px 16px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.detail-btn:hover {
  background-color: #45a049;
}

.no-orders {
  text-align: center;
  padding: 40px 20px;
  color: #999;
  font-size: 14px;
}

.favorites-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 16px;
}

.favorite-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
}

.fav-image-link {
  flex-shrink: 0;
}

.fav-image {
  width: 64px;
  height: 64px;
  object-fit: cover;
  border-radius: 4px;
}

.fav-info {
  flex: 1;
  min-width: 0;
}

.fav-name {
  display: block;
  font-size: 14px;
  font-weight: 600;
  color: #333;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fav-name:hover {
  color: #4caf50;
}

.fav-price {
  color: #ff6b6b;
  font-weight: 600;
  font-size: 14px;
  margin: 6px 0 10px;
}

.fav-actions {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.fav-add-cart,
.fav-remove {
  padding: 5px 8px;
  font-size: 12px;
  border-radius: 3px;
  cursor: pointer;
  border: 1px solid #e0e0e0;
  background-color: white;
}

.fav-add-cart {
  background-color: #4caf50;
  border-color: #4caf50;
  color: white;
}

.fav-add-cart:hover {
  background-color: #45a049;
}

.fav-remove {
  color: #999;
}

.fav-remove:hover {
  color: #f44336;
  border-color: #f44336;
}

.user-info {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.label {
  font-weight: 600;
  color: #555;
  font-size: 14px;
}

.value {
  color: #333;
}

.edit-btn {
  padding: 10px 20px;
  background-color: #4caf50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.3s ease;
}

.edit-btn:hover {
  background-color: #45a049;
}

.edit-form {
  max-width: 520px;
}

.edit-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 16px;
}

.edit-field label {
  font-weight: 600;
  font-size: 14px;
  color: #555;
}

.edit-field input {
  padding: 9px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
}

.edit-field input:focus {
  outline: none;
  border-color: #4caf50;
}

.edit-error {
  color: #f44336;
  font-size: 13px;
  margin: -6px 0 14px;
}

.edit-actions {
  display: flex;
  gap: 12px;
}

.save-btn,
.cancel-btn {
  padding: 10px 24px;
  border: none;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
}

.save-btn {
  background-color: #4caf50;
  color: white;
}

.save-btn:hover {
  background-color: #45a049;
}

.cancel-btn {
  background-color: #f5f5f5;
  color: #666;
}

/* 订单详情弹层 */
.modal-mask {
  position: fixed;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.order-modal {
  background-color: white;
  border-radius: 8px;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 24px;
  border-bottom: 1px solid #e0e0e0;
}

.modal-header h3 {
  margin: 0;
  font-size: 18px;
  color: #333;
}

.modal-close {
  border: none;
  background: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  line-height: 1;
}

.modal-close:hover {
  color: #333;
}

.modal-body {
  padding: 24px;
}

.modal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  font-size: 13px;
  color: #666;
  margin-bottom: 18px;
}

.modal-items {
  border-top: 1px solid #e0e0e0;
  border-bottom: 1px solid #e0e0e0;
  padding: 12px 0;
  margin-bottom: 18px;
}

.modal-item {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  color: #555;
  padding: 6px 0;
}

.modal-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  color: #333;
  margin-bottom: 16px;
}

.modal-amount {
  font-size: 22px;
  color: #ff6b6b;
}

.modal-address {
  font-size: 13px;
  color: #666;
  line-height: 1.6;
  margin-top: 6px;
}

@media (max-width: 768px) {
  .user-container {
    grid-template-columns: 1fr;
  }

  .user-sidebar {
    position: relative;
    top: 0;
  }

  .user-info {
    grid-template-columns: 1fr;
  }

  .order-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .order-content {
    align-items: flex-start;
    text-align: left;
  }

  .order-action {
    margin-left: 0;
    margin-top: 10px;
    width: 100%;
  }

  .detail-btn {
    width: 100%;
  }
}
</style>
