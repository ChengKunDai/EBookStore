<template>
  <div class="login-page">
    <div class="login-card">
      <h2 class="card-title">登录账户</h2>
      <p class="card-subtitle">登录后即可结算下单、查看订单与收藏</p>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label for="username">邮箱或用户名</label>
          <input
            id="username"
            v-model="form.username"
            type="text"
            placeholder="请输入邮箱或用户名"
            autocomplete="username"
          />
        </div>
        <div class="form-group">
          <label for="password">密码</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            placeholder="请输入密码"
            autocomplete="current-password"
          />
        </div>

        <p v-if="errorMessage" class="error-message">{{ errorMessage }}</p>

        <button type="submit" class="submit-btn">登录</button>
      </form>

      <p class="register-link">
        没有账户？
        <router-link :to="registerTarget">立即注册</router-link>
      </p>
      <p class="demo-tip">演示环境：任意非空用户名与密码即可登录</p>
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

const form = reactive({ username: '', password: '' })
const errorMessage = ref('')

// 携带 redirect 参数，登录后回到用户原本要访问的页面（PPT5 任务 5.7 扩展思考）
const redirect = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' ? value : '/'
})
const registerTarget = computed(() => ({
  name: 'Register',
  query: route.query.redirect ? { redirect: route.query.redirect } : {}
}))

const handleLogin = () => {
  if (!form.username.trim() || !form.password.trim()) {
    errorMessage.value = '请输入用户名和密码'
    return
  }
  if (userStore.login(form.username, form.password)) {
    errorMessage.value = ''
    router.push(redirect.value)
  } else {
    errorMessage.value = '登录失败，请重试'
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 520px;
}

.login-card {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 420px;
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
  margin-bottom: 20px;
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
  margin: -6px 0 16px;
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

.register-link {
  text-align: center;
  font-size: 14px;
  color: #666;
  margin: 20px 0 0;
}

.register-link a {
  color: #4caf50;
  text-decoration: none;
  font-weight: 600;
}

.register-link a:hover {
  text-decoration: underline;
}

.demo-tip {
  text-align: center;
  font-size: 12px;
  color: #bbb;
  margin: 16px 0 0;
}
</style>
