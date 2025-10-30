<template>
  <el-container>
    <el-aside width="180px" v-if="!$route.meta.single">
      <el-card shadow="never">
        <div slot="header" class="clearfix"><b>报表中心</b></div>
        <el-menu
          :default-active="activeMenuIndex"
          @select="handleSelect"
          unique-opened
        >
          <template v-for="menu in menus">
            <el-menu-item
              v-if="!menu.children || menu.children.length == 0"
              :key="menu.id"
              :index="
                menu.activeTab ? menu.activeTab : '/statement/' + menu.alias
              "
              :class="{ 'is-active': menu.alias == activeMenuIndex }"
              >{{ menu.name }}</el-menu-item
            >
            <el-submenu v-else :key="menu.id" :index="menu.id">
              <template slot="title">{{ menu.name }}</template>
              <template v-if="menu.children && menu.children.length > 0">
                <el-menu-item
                  v-for="item in menu.children"
                  :key="item.id"
                  :index="
                    item.activeTab ? item.activeTab : '/statement/' + item.alias
                  "
                  :class="{ 'is-active': menu.alias == activeMenuIndex }"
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
  name: "statement",
  computed: {
    ...mapState({
      menus: state => {
        return state.menu.menuMaps["statement"];
      }
    })
  },
  data() {
    return {
      activeMenuIndex: null
    };
  },
  watch: {
    menus: {
      handler: function(newVal, oldValue) {
        if (newVal && newVal != oldValue) {
          this.init();
        }
      },
      deep: true,
      immediate: true
    }
  },
  created() {
    // this.init();
  },
  methods: {
    init() {
      if (this.menus && this.menus.length > 0) {
        if (this.$route.path === "/statement") {
          let activeMenuIndex = this.menus[0].alias
            ? this.menus[0].alias
            : this.menus[0].children[0]
            ? this.menus[0].children[0].alias
            : null;
          activeMenuIndex = "/statement/" + activeMenuIndex;
          this.handleSelect(activeMenuIndex);
        } else {
          this.handleSelect(this.$route.path);
        }
      }
    },
    handleSelect(key) {
      this.activeMenuIndex = key;
      this.$router.push({ path: key });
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
