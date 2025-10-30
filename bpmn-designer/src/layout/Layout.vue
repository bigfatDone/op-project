<template>
  <el-container class="layout">
    <el-header height="50px" class="layout-header">工作流管理和后台</el-header>
    <el-container>
      <el-aside width="160px" style="background-color: #ededed;overflow: hidden;" >
        <el-menu
            default-active="0_0"
            class="el-menu-vertical"
            background-color="#ededed"
            text-color="#333"
            active-text-color="#4b63c1"
            @open="handleOpen"
            @close="handleClose">
          <template v-for="(route, idx) in routes">
            <el-submenu :index="idx.toString()" :key="idx.toString()" v-if="route.children && route.children.length && !route.hidden">
              <template slot="title">
                <i class="el-icon-location"></i>
                <span>{{ route.meta.title }}</span>
              </template>
              <template v-for="(childRoute, idxC) in route.children">
                <el-menu-item :index="idx+'_'+idxC"
                              v-if="!childRoute.hidden"
                              @click="select(childRoute)"
                              :key="idx+'_'+idxC">
                  <i class="el-icon-menu"></i>
                  <span slot="title">{{ childRoute.meta.title }}</span>
                </el-menu-item>
              </template>
            </el-submenu>
            <template v-else>
              <el-menu-item :index="idx.toString()" :key="idx.toString()"
                            v-if="!route.hidden"
                            @click="select(route)" >
                <i class="el-icon-menu"></i>
                <span slot="title">{{ route.meta.title }}</span>
              </el-menu-item>
            </template>
          </template>
        </el-menu>
      </el-aside>
      <section class="app-main">
        <transition name="fade-transform" mode="out-in">
          <router-view :key="key" />
        </transition>
      </section>
    </el-container>
  </el-container>
</template>

<script>

export default {
  name: 'Layout',
  computed: {
    key() {
      return this.$route.path;
    },
  },
  data() {
    return {
      routes: [],
    };
  },
  created() {
    this.routes = this.$router.options.routes.filter(_r => !_r.hidden)
  },
  methods: {
    handleOpen(item) {
      console.log(item);
    },
    select({ name }) {
      this.$router.push({ name }).catch(()=>{});
    },
    handleClose() {
    },
  },
};
</script>

<style lang="scss" scoped>
.layout{
  height: 100vh;
  overflow: hidden;
  margin: 0;
  padding: 0;
  ::v-deep {
    .layout-header{
      display: flex;
      align-items: center;
      font-weight: bold;
      background-color: rgb(237, 237, 237);
    }
  }
  .app-main {
    /*50 = navbar  */
    height: calc(100vh - 50px);
    width: 100%;
    position: relative;
    overflow: hidden;
  };
  .el-menu-vertical{
    text-align: left !important;
  }
  .el-submenu .el-menu {
    border: none;
    text-align: left !important;
  }
  .el-submenu__title{
    padding-left: 10px !important;
  }
  .fixed-header+.app-main {
    padding-top: 50px;
  }
  .el-menu-item, .el-submenu__title {
    height: 40px;
    line-height: 40px;
  }
  .el-submenu__icon-arrow {
     position: absolute;
     top: 50%;
     right: 20px;
     margin-top: -3px;
     transition: transform .3s;
     font-size: 12px;
   }
}
</style>

  <style lang="scss">
// fix css style bug in open el-dialog
 .el-popup-parent--hidden {
    .fixed-header {
      padding-right: 15px;
    }
  }
</style>
