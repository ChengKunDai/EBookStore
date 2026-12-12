# 阶段 12-任务6.1-购物篮业务逻辑分析

**对应子任务**：任务6.1 购物篮业务逻辑分析（含模块6 完整购物篮功能实现 + 模块5 路由体系）
**阶段类型**：知识 + 实战

## 本阶段状态

依据《模块5-VueRouter路由管理》与《模块6-购物篮功能实现》PPT 完成 EBook Store 全流程实现：

### 路由体系（模块5）
- 11 个页面路由：首页 / 商品详情 / 分类浏览 / 新品 / 热卖 / 购物车 / 结账 / 用户中心 / 关于我们 / 登录 / 注册，另有 404 通配兜底
- `createWebHistory` + 命名路由 + 动态路由 `/product/:id`、`/category/:type`
- 全局前置守卫读取 `meta.requiresAuth` 拦截 `/checkout`、`/user`，未登录重定向 `/login?redirect=原路径`，登录后自动回跳
- 全局后置守卫滚动置顶；面包屑基于 `route.matched` 生成

### 购物篮功能（模块6）
- 购物车数据模型 `CartItem extends Product`（商品快照 + quantity）
- Pinia Setup Store `src/stores/cart.ts`：State / Getters / Actions
- 价格计算链：subtotal → discount → finalTotal（含优惠券 SAVE10 / SAVE20 / NEWUSER）
- 多入口加购：列表页（emit → 父组件）、分类页、详情页（直接调用 Store）
- 导航栏购物车数字角标（读取 cartCount）
- 购物车页面：Grid 双栏布局、空状态、数量增减与输入校验、删除、优惠券
- 结算页面：表单验证、配送/支付方式、价格明细、下单后清空购物车
- localStorage 持久化（`watch` 深度监听）+ 异常数据防御

### 用户与收藏
- 独立登录 / 注册页面，模拟登录、表单校验、登录后回跳
- 用户中心 Tab 化：我的订单（详情弹层）、我的收藏（取消收藏/加购）、账户信息（在线编辑）

## 运行

```bash
cd 12-任务6.1-购物篮业务逻辑分析
npm install
npm run dev
```

生产构建：

```bash
npm run build
npm run preview
```

> 完整演进说明见项目根目录《模块5-6项目代码递进式拆解.md》。
