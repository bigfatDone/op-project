<template>
  <div id="app">
    <keep-alive>
      <router-view :key="key" />
    </keep-alive>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      activeName: 'first1',
    };
  },
  computed:{
    cachedViews() {
      return this.$router.options.routes[2].children.map(_r => _r.component.name)
    },
    key() {
      return this.$route.path;
    },
  }
};
</script>

<style>
:root{
  --prmary-color: #4b63c1;
}
body{
  margin: 0;
  padding: 0;
  height: 100%;
  width: 100%;
}
#app {
  font-family: Avenir, Helvetica, Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  color: #2c3e50;
  margin: 0;
  padding: 0;
}
.el-dialog {
  transform: none;
  left: 0;
  position: relative;
  margin: 0 auto;
  border-radius: 8px !important;
  overflow: hidden;
}
.el-loading-spinner svg {
  display: inline-block!important;
}

.el-dialog__header {
  background-color: #4b63c1;
  height: 40px;
  box-sizing: border-box;
  line-height: 0;
}
.el-dialog__header .el-dialog__title {
  color: #fff;
  font-weight: 500;
  font-size: 16px;
  height: 40px;
  line-height: 0;
}
.el-dialog__header .el-dialog__headerbtn {
  top: 12px;
}
.el-dialog__headerbtn .el-dialog__close {
  color: #ffffff !important;
}

</style>
