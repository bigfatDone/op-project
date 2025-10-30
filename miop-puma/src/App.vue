<template>
  <div id="app">
    <router-view />
  </div>
</template>
<script>
import { mapActions, mapGetters } from 'vuex'
import { cacheToken } from './services/utils'
export default {
  name: 'App',
  data() {
    return {
      transitionName: '',
    }
  },
  computed: {
    ...mapGetters(['dic', 'userInfo']),
  },
  methods: {
    ...mapActions({
      getDics: 'ucDic/getDicsFromUc',
    }),
  },
  mounted() {
    const _this = this
    if (window.__POWERED_BY_WUJIE__) {
      console.log('----------MOUNTED')
      // 监听路由变化
      window.$wujie.bus.$on('route-change', function (route) {
        console.log('---------------------------------------------ON_ASSP' + Math.random(), route)
        _this.$router.push({
          path: route.path,
          query: route.query,
          params: route.params,
        })
      })
    }
  },
  created() {
    cacheToken()
    this.dic() || this.getDics()
  },
}
</script>
<style>
html {
  font-size: 16px !important;
}
</style>
