<template>
  <el-container>
    <el-aside width="130px">
      <el-card shadow="never">
        <div slot="header" class="clearfix">
          <b>{{ currentMenu.name }}</b>
        </div>
        <el-menu
          :default-active="activeMenuIndex"
          @select="handleSelect"
          unique-opened
        >
          <template v-for="menu in menus">
            <el-menu-item
              v-if="!menu.children || menu.children.length == 0"
              :key="menu.id"
              :index="menu.alias"
              >{{ menu.name }}</el-menu-item
            >
            <el-submenu v-else :key="menu.id" :index="menu.id">
              <template slot="title">{{ menu.name }}</template>
              <template v-if="menu.children && menu.children.length > 0">
                <el-menu-item
                  v-for="item in menu.children"
                  :key="item.id"
                  :index="item.alias"
                  >{{ item.name }}</el-menu-item
                >
              </template>
            </el-submenu>
          </template>
        </el-menu>
      </el-card>
    </el-aside>
    <el-main> <router-view /> </el-main>
  </el-container>
</template>

<script>
import { mapState, mapActions } from "vuex";
export default {
  name: "flow",
  computed: mapState({
    menuAll: state => state.menu.all,
    menus: state => state.menu.menuMaps[state.menu.currentMenu.alias],
    currentMenu: state => state.menu.currentMenu
  }),
  data() {
    return {
      activeMenuIndex: null
    };
  },
  methods: {
    handleSelect(key) {
      this.$router.push({ path: key });
    },
    selectCurentMenu(newVal) {
      let paths = this.$route.path.split("/");
      if (paths.length < 3) {
        if (this.menus && this.menus.length > 0) {
          this.activeMenuIndex = this.menus[0].alias
            ? this.menus[0].alias
            : this.menus[0].children[0].alias;
        }
      } else {
        if (
          newVal == null &&
          this.menus == null &&
          this.activeMenuIndex == null
        ) {
          this.setCurrentMenu(paths[paths.length - 2]);
          this.$root.$emit("checkActiveMenu", paths[paths.length - 2]);
        }
        this.activeMenuIndex = paths[paths.length - 1];
      }
    },
    setCurrentMenu(path) {
      let that = this;
      for (let i = 0; i < that.menuAll.length; i++) {
        if (that.menuAll[i].alias === path) {
          if (path.indexOf("/") > -1) {
            path = path.replace("/", "");
          }
          this.$store.dispatch("menu/getCurrentMenu", {
            alias: that.menuAll[i].code,
            name: that.menuAll[i].name
          });
          break;
        }
      }
    }
  },
  created() {
    this.selectCurentMenu(this.menus);
  },
  watch: {
    menus: function(newVal) {
      this.selectCurentMenu(newVal);
    }
  }
};
</script>

<style lang="stylus" scoped>
.el-main {
  padding-top: 0px;
}

.el-card {
  background-color: transparent;
}

.el-card >>> .el-card__header {
  height: 48px;
  border-bottom: 1.5px solid #dedede;
  color: #a2a2a2;
}

.el-card >>> .el-card__body {
  padding: 0;
}

.menu-ul {
  list-style: none;
  margin: 0;
  padding-left: 0;
}

.menu-ul > li {
  padding: 10px 0 10px 0;
  height: 30px;
  line-height: 30px;
  list-style: none;
  cursor: pointer;
  white-space: nowrap;
  border-bottom: 1px solid #dfdfdf;
}

.menu-ul > li:last-child {
  border-bottom: 0;
}

.menu-ul > li > a {
  color: #000;
  padding: 2px 5px 2px 17px;
  border-left: 2px solid transparent;
  text-decoration: none;
}

.menu-ul > li > a:hover {
  color: #2761ff;
}

.menu-ul > li > a.router-link-active {
  border-left: 2px solid #2761ff;
  color: #2761ff;
}

.el-menu, >>> .el-menu {
  background-color: transparent;
  border-right: none;
}
</style>
