<template>
  <div id="app" class="fullheight">
    <router-view class="fullheight" />
  </div>
</template>

<script>
export default {
  name: 'app',
  components: {},
  data() {
    return {}
  },
  methods: {
    reload() {
      this.isRouterAlive = false
      setTimeout(() => {
        this.isRouterAlive = true
      }, 10)
    },
  },
  created() {
    this.$root.$on('updateKeepAlive', value => {
      this.isKeepAlive = value
    })
  },
}
</script>

<style lang="stylus" scoped>
.el-table {
  -ms-flex: none !importan;
  flex: none !importan;
  height: max-conten;
}
.base-main {
  background-color: #E9EEF3;
}

.base-footer {
  border-top: 1.5px solid #ededed;
}

.el-dialog__header {
  padding: 10px !important;
  background: #F8F8F8;
  border-bottom: 1px solid #eee;
}

.el-dialog__header > .el-dialog__title {
  font-size: 15px;
}

.el-dialog__header > .el-dialog__headerbtn {
  top: 13px;
}

.el-dialog__header .el-dialog__close {
  font-weight: bold;
}

.el-dialog__footer {
  border-top: 1px solid #eee;
}

.rotating {
  animation: rotating 1.7s linear infinite;
}
.menu{
  background: #fef2e5;
}
</style>
