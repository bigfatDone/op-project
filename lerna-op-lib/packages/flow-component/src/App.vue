<template>
  <div id="app">
    <el-container style="margin: 0; padding: 0;">
      <el-aside width="180px" style="border-right: solid 2px #ededed;">
        <el-menu
          theme="dark"
          router
          @select="select"
          default-active="0_"
          class="el-menu-vertical-demo"
          @open="handleOpen"
          @close="handleClose"
          :collapse="isCollapse"
        >
          <template v-for="(route, index) in routes">
            <el-submenu v-if="route.children" :key="index" :index="index + '_'">
              <template slot="title">
                <i class="el-icon-location"></i>
                <span slot="title">导航一</span>
              </template>
              <el-menu-item-group>
                <span slot="title">分组一</span>
                <el-menu-item index="1-1">选项1</el-menu-item>
                <el-menu-item index="1-2">选项2</el-menu-item>
              </el-menu-item-group>
            </el-submenu>
            <el-menu-item
              :index="index + '_'"
              :route="route"
              :key="index"
              v-else-if="!route.meta.hide"
            >
              <i class="el-icon-menu"></i>
              <span slot="title">{{ route.meta.title }}</span>
            </el-menu-item>
          </template>
        </el-menu>
      </el-aside>
      <el-main>
        <div>
          <router-view class="fullheight" />
        </div>
      </el-main>
    </el-container>
  </div>
</template>

<script>
import { routes } from './router'
export default {
  name: 'app',
  components: {},
  data() {
    return {
      isCollapse: false,
      routes,
    }
  },
  methods: {
    reload() {
      this.isRouterAlive = false
      setTimeout(() => {
        this.isRouterAlive = true
      }, 10)
    },
    handleOpen(key, keyPath) {
      console.log(key, keyPath)
    },
    handleClose(key, keyPath) {
      console.log(key, keyPath)
    },
    select(e) {
      console.log(e)
    },
  },
  created() {
    this.$root.$on('updateKeepAlive', value => {
      this.isKeepAlive = value
    })
  },
}
</script>

<style lang="scss" scoped>
body,
html {
  height: 100vh;
  margin: 0;
  padding: 0;
}
#app {
  display: flex;
  height: 100%;
  width: 100%;
  margin: 0;
  padding: 0;
}
::v-deep {
  .el-menu {
    border-right: none !important;
  }
  .el-main {
    //padding: 0;
  }
}
</style>
