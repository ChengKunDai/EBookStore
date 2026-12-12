import { defineStore } from 'pinia'
import { ref, computed, watch } from 'vue'
import type { Product } from './products'

/**
 * 购物车项：继承 Product 全部字段，追加购买数量。
 * 采用「商品快照」策略——加购时复制商品数据，后续商品改名/调价不影响购物车记录。
 */
export interface CartItem extends Product {
  quantity: number
}

export interface Coupon {
  code: string
  type: 'fixed' | 'percent'
  value: number
  minAmount: number
  desc: string
}

const STORAGE_KEY = 'cart-items'

export const useCartStore = defineStore('cart', () => {
  // ========== State ==========
  const items = ref<CartItem[]>([])
  const couponCode = ref('')

  const availableCoupons = ref<Coupon[]>([
    { code: 'SAVE10', type: 'fixed', value: 10, minAmount: 50, desc: '满50减10' },
    { code: 'SAVE20', type: 'percent', value: 0.2, minAmount: 100, desc: '满100打8折' },
    { code: 'NEWUSER', type: 'fixed', value: 15, minAmount: 0, desc: '新用户立减15' }
  ])

  // 从 localStorage 恢复数据（PBL 子任务1）
  const savedItems = localStorage.getItem(STORAGE_KEY)
  if (savedItems) {
    try {
      const parsed: unknown = JSON.parse(savedItems)
      if (Array.isArray(parsed)) {
        items.value = parsed.filter(
          (item): item is CartItem =>
            !!item &&
            typeof item === 'object' &&
            typeof (item as CartItem).id === 'number' &&
            typeof (item as CartItem).quantity === 'number'
        )
      }
    } catch (e) {
      console.error('购物车数据解析失败', e)
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  // 深度监听 items 变化并自动保存（必须 deep: true，否则监听不到 quantity 等内部属性变化）
  watch(
    items,
    (newItems) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newItems))
    },
    { deep: true }
  )

  // ========== Getters ==========
  /** 商品总件数 */
  const cartCount = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  /** 商品总价（计算链一级：subtotal） */
  const cartTotal = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  /** cartTotal 的别名，对应教材计算链中的 subtotal */
  const subtotal = computed(() => cartTotal.value)

  /** 购物车是否为空 */
  const isEmpty = computed(() => items.value.length === 0)

  /** 优惠金额（计算链二级，依赖 cartTotal） */
  const discountAmount = computed(() => {
    const coupon = availableCoupons.value.find((c) => c.code === couponCode.value)
    if (!coupon || cartTotal.value < coupon.minAmount) return 0

    const amount = coupon.type === 'fixed' ? coupon.value : cartTotal.value * coupon.value
    return Math.min(amount, cartTotal.value)
  })

  /** 应付总额（计算链三级，依赖 cartTotal 与 discountAmount） */
  const finalTotal = computed(() => {
    const total = cartTotal.value - discountAmount.value
    return total > 0 ? total : 0
  })

  // ========== Actions ==========
  /** 添加商品：去重合并 + 库存上限 + 参数防御 */
  const addToCart = (product: Product, quantity = 1) => {
    if (!product.isAvailable || product.stock <= 0) return false

    const qty = Number.isFinite(quantity) && quantity >= 1 ? Math.floor(quantity) : 1
    const existing = items.value.find((item) => item.id === product.id)

    if (existing) {
      const next = existing.quantity + qty
      if (next > existing.stock) {
        existing.quantity = existing.stock
        console.warn('已达最大库存')
      } else {
        existing.quantity = next
      }
    } else {
      // 展开运算符创建浅拷贝：购物车项保存商品快照，且每项有独立 quantity
      items.value.push({ ...product, quantity: Math.min(qty, product.stock) })
    }
    return true
  }

  /** 删除单个商品 */
  const removeFromCart = (productId: number) => {
    const index = items.value.findIndex((item) => item.id === productId)
    if (index > -1) items.value.splice(index, 1)
  }

  /** 直接设置数量：限制在 [1, stock] 且为整数 */
  const updateQuantity = (productId: number, quantity: number) => {
    const item = items.value.find((i) => i.id === productId)
    if (!item) return

    if (!Number.isFinite(quantity) || quantity < 1) {
      item.quantity = 1
      return
    }
    item.quantity = Math.min(Math.floor(quantity), Math.max(1, item.stock))
  }

  /** 增加数量：上限为库存 */
  const increaseQuantity = (productId: number) => {
    const item = items.value.find((i) => i.id === productId)
    if (item && item.quantity < item.stock) item.quantity++
  }

  /** 减少数量：下限为 1 */
  const decreaseQuantity = (productId: number) => {
    const item = items.value.find((i) => i.id === productId)
    if (item && item.quantity > 1) item.quantity--
  }

  /** 清空购物车 */
  const clearCart = () => {
    items.value = []
    couponCode.value = ''
    localStorage.removeItem(STORAGE_KEY)
  }

  /** 应用优惠券，返回是否成功 */
  const applyCoupon = (code: string) => {
    const coupon = availableCoupons.value.find((c) => c.code === code)
    if (!coupon) return false
    couponCode.value = code
    return true
  }

  /** 移除优惠券 */
  const removeCoupon = () => {
    couponCode.value = ''
  }

  return {
    items,
    couponCode,
    availableCoupons,
    cartCount,
    cartTotal,
    subtotal,
    isEmpty,
    discountAmount,
    finalTotal,
    addToCart,
    removeFromCart,
    updateQuantity,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
    applyCoupon,
    removeCoupon
  }
})
