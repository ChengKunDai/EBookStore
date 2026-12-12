<template>
  <div class="not-found">
    <div class="not-found-card">
      <div class="error-code">404</div>
      <div class="error-icon">🧭</div>
      <h2 class="error-title">页面走丢了</h2>
      <p class="error-desc">你访问的路径不存在，或页面已被移动到别处。</p>
      <router-link to="/" class="home-link">返回首页</router-link>
    </div>
  </div>
</template>

<script setup lang="ts">
// 404 通配路由页面：处理无效路径（PPT5 任务 5.1 页面规划）
</script>

<style scoped>
.not-found {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 520px;
}

.not-found-card {
  background: #fff;
  border-radius: 10px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  padding: 50px 40px;
  text-align: center;
  width: 100%;
  max-width: 520px;
}

.error-code {
  font-size: 72px;
  font-weight: 700;
  color: #4caf50;
  line-height: 1;
}

.error-icon {
  font-size: 40px;
  margin: 10px 0;
}

.error-title {
  font-size: 22px;
  color: #333;
  margin: 0 0 12px;
}

.error-desc {
  color: #999;
  font-size: 14px;
  margin: 0 0 28px;
}

.home-link {
  display: inline-block;
  padding: 11px 30px;
  background-color: #4caf50;
  color: #fff;
  border-radius: 4px;
  text-decoration: none;
  font-size: 15px;
  font-weight: 600;
  transition: background-color 0.3s ease;
}

.home-link:hover {
  background-color: #45a049;
}
</style>
