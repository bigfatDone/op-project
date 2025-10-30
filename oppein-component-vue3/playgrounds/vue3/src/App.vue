<script setup lang="ts">
import routes from './router/routes'

// 将routes的path转成href, name转成title, 如果遇到children则递归处理
function handleMenu(routes: any, parentPath = '') {
  return routes.map((route: any) => {
    const menu: any = {
      href: parentPath ? `${parentPath}/${route.path}` : '',
      title: route.name,
    }
    if (route.children) {
      menu.child = handleMenu(route.children, route.path)
    }
    return menu
  })
}

const menu = handleMenu(routes)
</script>

<template>
  <el-container>
    <el-aside width="300px">
      <sidebar-menu :menu="menu" />
    </el-aside>
    <el-container>
      <el-main>
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
