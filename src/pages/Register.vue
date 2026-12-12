<template>
  <div class="register-page">
    <div class="register-card">
      <h2 class="card-title">注册新账户</h2>
      <p class="card-subtitle">创建账户，开启你的 EBook Store 之旅</p>

      <form class="register-form" @submit.prevent="handleRegister">
        <div class="form-group">
          <label for="username">用户名</label>
          <input
            id="username"
            v-model="form.username"
            type="text"
            placeholder="请输入用户名"
            autocomplete="username"
          />
        </div>
        <div class="form-group">
          <label for="email">邮箱</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            placeholder="请输入邮箱"
            autocomplete="email"
          />
        </div>
        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="请设置密码（至少 6 位）"
            autocomplete="new-password"
          />
        </div>
        <div class="form-group">
          <label for="confirmPassword">确认密码</label>
          <input
            id="confirmPassword"
            v-model="form.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            autocomplete="new-password"
          />
        </div>

        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

        <button type="submit" class="submit-btn">注册并登录</button>
      </form>

      <p class="login-link">
        已有账户？
        <router-link :to="loginTarget">返回登录</router-link>
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '../stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const form = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: ''
})
const errorMessage = ref('')

const redirect = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' ? value : '/'
})
const loginTarget = computed(() => ({
  name: 'Login',
  query: route.query.redirect ? { redirect: route.query.redirect } : {}
}))

const handleRegister = () => {
  if (!form.username.trim() || !form.email.trim() || !form.password.trim()) {
    errorMessage.value = '请填写完整的注册信息'
    return
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    errorMessage.value = '请输入正确的邮箱地址'
    return
  }
  if (form.password.length < 6) {
    errorMessage.value = '密码至少需要 6 位'
    return
  }
  if (form.password !== form.confirmPassword) {
    errorMessage.value = '两次输入的密码不一致'
    return
  }

  if (userStore.register(form.username, form.email, form.password)) {
    errorMessage.value = ''
    router.push(redirect.value)
  } else {
    errorMessage.value = '注册失败，请重试'
  }
}
</script>

<style scoped>
.register-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 520px;
}

.register-card {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 460px;
}

.card-title {
  font-size: 24px;
  font-weight: 600;
  text-align: center;
  margin: 0 0 8px;
  color: #333;
}

.card-subtitle {
  text-align: center;
  color: #999;
  font-size: 13px;
  margin: 0 0 30px;
}

.form-group {
  margin-bottom: 18px;
  display: flex;
  flex-direction: column;
}

.form-group label {
  font-weight: 600;
  margin-bottom: 8px;
  color: #555;
  font-size: 14px;
}

.form-group input {
  padding: 11px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  font-size: 14px;
  transition: border-color 0.3s ease;
}

.form-group input:focus {
  outline: none;
  border-color: #4caf50;
  box-shadow: 0 0 0 2px rgba(76, 175, 80, 0.1);
}

.error-message {
  color: #f44336;
  font-size: 13px;
  margin: -4px 0 16px;
}

.submit-btn {
  width: 100%;
  padding: 12px;
  background-color: #4caf50;
  color: #fff;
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

.login-link {
  text-align: center;
  font-size: 14px;
  color: #666;
  margin: 20px 0 0;
}

.login-link a {
  color: #4caf50;
  text-decoration: none;
  font-weight: 600;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>
