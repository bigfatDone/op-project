<template>
  <el-container>
    <el-aside width="240px">
      <el-menu default-active="1-4-1" class="el-menu-vertical-demo">
        <template v-for="(_r, idx) in constantRoutes">
          <el-submenu v-if="_r && _r.children && _r.children.length > 0" :key="idx" :index="idx + ''">
            <template slot="title">
              <span slot="title">{{ (_r.meta && _r.meta.title) || _r.name || _r.path }}</span>
            </template>
            <el-menu-item v-for="(_rChild, idxC) in _r.children" :key="idx + '_' + idxC" :index="idx + '_' + idxC" @click="toTarget(_rChild)">
              <i class="el-icon-document"></i>
              <span slot="title">{{ (_rChild.meta && _rChild.meta.title) || _rChild.name || _rChild.path }}</span>
            </el-menu-item>
          </el-submenu>
          <el-menu-item v-else :key="'sub_' + idx" :index="idx + ''" @click="toTarget(_r)">
            <i class="el-icon-document"></i>
            <span slot="title">{{ (_r.meta && _r.meta.title) || _r.name || _r.path }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>
    <el-main>
      <router-view></router-view>
    </el-main>
  </el-container>
</template>
<script>
import { constantRoutes } from '@/router'
import { defineComponent } from 'vue-demi'
// import { useFeishuOauth } from './hooks/useFeishu'

export default defineComponent({
  setup() {
    // console.log(123)
    // const { getTokenFromFeishu } = useFeishuOauth('cli_a70edf049e7f501c', 'FEBG3X19R5J')
    // getTokenFromFeishu().then((token) => {
    //   console.log(token)
    // })
  },
  data() {
    return {
      constantRoutes
    }
  },
  methods: {
    toTarget(menu) {
      this.$router.push(menu.path).catch((_) => {})
    }
  }
})
</script>
<style lang="postcss">
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-align: center;
  color: #2c3e50;
  margin-top: 60px;
}
.el-main {
  height: 100vh;
  width: 100%;
  overflow: hidden;
}
</style>
