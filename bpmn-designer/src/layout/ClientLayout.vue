<template>
  <el-container>
    <template v-if="!isIframe">
      <el-aside width="120px">
      <el-menu
        router
        :default-active="$route.path"
        class="el-menu-vertical-demo">
        <template v-for="(route, index) in ClientRoutes">
          <el-menu-item :index="route.path" :key="index" v-if="!route.meta.isHidden">
            <i class="el-icon-menu"></i>
            <span slot="title">{{ route.meta.title }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>
    <el-main>
      <el-header>
        <el-dropdown class="mobile-menu" size="medium" style="margin-right: 10px;" @command="onCommand">
          <el-button type="text" style="font-weight: bold;font-size: 14px;" >
            菜单<i class="el-icon-arrow-down el-icon-s-unfold"></i>
          </el-button>
          <el-dropdown-menu slot="dropdown">
            <template v-for="(route, index) in ClientRoutes">
              <el-dropdown-item :index="route.path"
                                :key="index"
                                v-if="!route.meta.isHidden"
                                :command="route.path">
                <i class="el-icon-menu"></i>
                <span>{{ route.meta.title }}</span>
              </el-dropdown-item>
            </template>
          </el-dropdown-menu>
        </el-dropdown>
        <el-breadcrumb separator="/">
          <el-breadcrumb-item v-for="(route, idx) in $route.matched" :to="{ path: route.path }" :key="idx">
            {{ route.meta.title }}</el-breadcrumb-item>
        </el-breadcrumb>
        <div class="header-right" >
          <el-avatar size="medium"  icon="el-icon-user-solid"></el-avatar>
          <el-dropdown @command="onDropdown" v-if="userInfo">
            <span class="el-dropdown-link">
              {{userInfo.name}}<i class="el-icon-arrow-down el-icon--right"></i>
            </span>
            <el-dropdown-menu slot="dropdown">
              <el-dropdown-item icon="el-icon-outline" command="logout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
      </el-header>
      <router-view />
    </el-main>
    </template>
    <template v-else>
      <router-view />
    </template>
  </el-container>
</template>

<script>
import ClientRoutes from "@/router/clientRoutes";
import {mapGetters} from "vuex";
import {removeCacheToken} from "@/helper";
export default {
  name: "ClientLayout",
  data() {
    return {
      ClientRoutes: ClientRoutes[0].children,
      isIframe: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
  },
  methods: {
    onCommand(path) {
      this.$router.push({ path }).catch(() => {})
    },
    onDropdown(command) {
      switch (command) {
        case "logout":
          this.$store.dispatch('updateUserInfo', null)
          removeCacheToken()
          this.$router.replace('/')
          return;
        default:
          return;
      }
    }
  },
  mounted() {
    this.isIframe = window !== top
  }
}
</script>

<style scoped>
@media screen and (max-width: 1024px){
  ::v-deep .el-container{
    position: relative;
  }
  ::v-deep .el-aside {
    position: fixed;
    top: 60px;
    left: 0;
    z-index: 999;
  }
  ::v-deep .el-menu {
    display: none;
  }
  ::v-deep .el-main{
    padding: 0 !important;
  }

  ::v-deep .el-header{
    padding-left: 10px !important;
  }
  ::v-deep .el-dropdown-menu__item{
    padding: 5px 17px;
  }
  ::v-deep .el-dropdown-menu__item + .el-dropdown-menu__item{
    border-top: solid 1px #ededed;
  }
  ::v-deep .el-dropdown{
    display: block !important;
  }
  .mobile-menu{
    display: block;
  }
}
.mobile-menu{
  display: none;
}
::v-deep .el-container{
  margin: 0;
  padding: 0;
  overflow: hidden;
}
::v-deep .el-main{
  padding: 0 20px;
}
::v-deep .el-menu{
  border-right: solid 0px #e6e6e6;
  height: 100vh;
}
::v-deep .el-aside{
  border-right: solid 1px #e6e6e6;
}
::v-deep .el-header{
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding-left: 25px;
  border-bottom: solid 1px #ededed;
  margin-bottom: 20px;
  box-sizing: border-box;
}
.header-right{
  display: flex;
  align-items: center;
  margin-left: auto;
}
::v-deep .el-dropdown{
  margin-left: 10px;
}
</style>
