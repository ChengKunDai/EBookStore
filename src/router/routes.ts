import type { RouteRecordRaw } from 'vue-router'
import Home from '../pages/Home.vue'
import ProductDetail from '../pages/ProductDetail.vue'
import Category from '../pages/Category.vue'
import Cart from '../pages/Cart.vue'
import Checkout from '../pages/Checkout.vue'
import UserCenter from '../pages/UserCenter.vue'
import NewProducts from '../pages/NewProducts.vue'
import HotSales from '../pages/HotSales.vue'
import About from '../pages/About.vue'
import Login from '../pages/Login.vue'
import Register from '../pages/Register.vue'
import NotFound from '../pages/NotFound.vue'

/**
 * 11 个页面的路由表（PPT5 任务 5.1 页面规划）。
 * 需要登录的页面用 meta.requiresAuth 标记，拦截逻辑统一放在全局守卫中——标记与逻辑分离。
 */
const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home,
    meta: { breadcrumbName: '首页' }
  },
  {
    path: '/product/:id',
    name: 'ProductDetail',
    component: ProductDetail,
    meta: { breadcrumbName: '商品详情' }
  },
  {
    path: '/category/:type?',
    name: 'Category',
    component: Category,
    meta: { breadcrumbName: '分类浏览' }
  },
  {
    path: '/new-products',
    name: 'NewProducts',
    component: NewProducts,
    meta: { breadcrumbName: '新品上市' }
  },
  {
    path: '/hot-sales',
    name: 'HotSales',
    component: HotSales,
    meta: { breadcrumbName: '热卖排行' }
  },
  {
    path: '/cart',
    name: 'Cart',
    component: Cart,
    meta: { breadcrumbName: '购物车' }
  },
  {
    path: '/checkout',
    name: 'Checkout',
    component: Checkout,
    meta: { breadcrumbName: '订单结算', requiresAuth: true }
  },
  {
    path: '/user',
    name: 'UserCenter',
    component: UserCenter,
    meta: { breadcrumbName: '用户中心', requiresAuth: true }
  },
  {
    path: '/about',
    name: 'About',
    component: About,
    meta: { breadcrumbName: '关于我们' }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { breadcrumbName: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { breadcrumbName: '注册' }
  },
  // 通配符 404：必须放在路由表最后，兜底所有未匹配路径
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { breadcrumbName: '页面不存在' }
  }
]

export default routes
