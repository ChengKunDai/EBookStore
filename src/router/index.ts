import { createRouter, createWebHistory } from 'vue-router'
import routes from './routes'
import { useUserStore } from '../stores/user'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes
})

/**
 * 全局前置守卫（PPT5 任务 5.7）：
 * 1. 读取路由 meta.requiresAuth 判断是否需要登录——标记与拦截逻辑分离
 * 2. 未登录访问受保护页面 → 重定向到 /login，并携带 redirect=to.fullPath
 * 3. 登录成功后 Login.vue 读取 redirect 跳回原页面
 */
router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
    return
  }

  // 已登录用户访问登录/注册页时直接回首页，避免重复登录
  if ((to.name === 'Login' || to.name === 'Register') && userStore.isLoggedIn) {
    next('/')
    return
  }

  next()
})

// 全局后置守卫：页面切换后自动滚动到顶部
router.afterEach(() => {
  window.scrollTo(0, 0)
})

export default router
