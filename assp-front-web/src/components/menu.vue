<template>
  <el-aside width="190">
    <div class="aside-container menu-container">
      <el-collapse-transition>
        <div>
          <router-link
            to="/home"
            style="text-decoration: none;background: #ffffff;color: #333;"
          >
            <ul class="el-menu">
              <li
                class="el-menu-item"
                :class="{ 'is-active': 'home' == menuItemActive }"
                style="width:100%"
                @click="homeActive"
              >
                首页
              </li>
            </ul>
          </router-link>
          <el-collapse
            v-model="activeName"
            accordion
            ref="elCollapse"
            style="background: #ffffff;width:190px"
          >
            <el-collapse-item
              :title="menu.name"
              v-for="(menu, index) in menus"
              class="custom-collapse-item el-collapse-item"
              :class="{ 'last-collapse-item': index + 1 == menus.length }"
              :key="menu.id"
              :name="menu.alias"
              style="background: #ffffff;"
            >
              <el-menu
                ref="elMenu"
                :default-active="menuItemActive"
                class="menu-vertical"
                :collapse="false"
                @select="handleSelect"
              >
                <template v-for="item in menu.children">
                  <el-submenu
                    v-if="item.children && item.children.length > 0"
                    :index="'/' + item.alias"
                    :key="item.alias"
                    style="background: #ffffff;"
                  >
                    <template slot="title">{{ item.name }}</template>
                    <el-menu-item
                      v-for="sitem in item.children"
                      :class="{
                        'is-active':
                          (menuItemActive && sitem.alias == menuItemActive) ||
                          (iframeHrefActive && iframeHrefActive === sitem.href)
                      }"
                      :key="sitem.alias"
                      :index="'/' + sitem.alias"
                    >
                      <span slot="title">{{ sitem.name }}</span>
                    </el-menu-item>
                  </el-submenu>
                  <el-menu-item
                    v-else
                    :class="{
                      'is-active':
                        (menuItemActive && item.alias == menuItemActive) ||
                        (iframeHrefActive && iframeHrefActive === item.href)
                    }"
                    :key="item.alias"
                    :index="'/' + item.alias"
                  >
                    <span slot="title">{{ item.name }}</span>
                  </el-menu-item>
                </template>
              </el-menu>
            </el-collapse-item>
          </el-collapse>
        </div>
      </el-collapse-transition>
    </div>
  </el-aside>
</template>

<script>
import { mapState } from "vuex";

export default {
  data() {
    return {
      activeName: "",
      activeMenuIndex: "",
      menuItemActive: "",
      iframeHrefActive: "",
      relevantFlow: {}
    };
  },
  computed: mapState({
    menus: state => state.menu.all,
    currentMenu: state => state.menu.currentMenu
  }),
  methods: {
    homeActive() {
      this.menuItemActive = "home";
    },
    handleSelect(key, keyPath) {
      this.menuItemActive = key.replace("\/", "");
      this.$root.$emit("updateKeepAlive", true);
      this.setCurrentMenu(this.menuItemActive);
    },
    setCurrentMenu(path) {
      this.getMenuByAlias(path, selectMenu => {
        if (
          selectMenu.href &&
          selectMenu.tabsStyle &&
          JSON.parse(selectMenu.tabsStyle).tabType == "_blank"
        ) {
          window.open(selectMenu.href, "_blank");
        } else if (selectMenu.href) {
          let src = encodeURIComponent(selectMenu.href);
          this.$router.push({
            path: "/iframe/" + src,
            query: { name: selectMenu.name }
          });
        } else {
          this.$router.push({ path: "/" + path });
        }
        setTimeout(() => {
          this.$root.$emit("updateKeepAlive", true);
        }, 10);
        this.$store.dispatch("menu/setCurrentMenu", selectMenu);
      });
    },
    searchTree(element, alias) {
      // 根据id查找节点
      let value = null;
      let ret = recurision(element, alias);
      return ret;
      function recurision(item, alias) {
        if (!item) return null;
        for (var i = 0; i < item.length; i++) {
          if (item[i].alias == alias) {
            value = item[i];
            break;
          }
          if (item[i].children) {
            recurision(item[i].children, alias);
          }
        }
        return value;
      }
    },
    getMenuByAlias(alias, cb) {
      let _menu = this.menus;
      let r = this.searchTree(_menu, alias);
      cb(r);
    },
    // 获取当前激活的菜单信息,存储页面关联流程配置
    getRelevantFlow(array) {
      array.forEach(list => {
        if (list.relevantFlow !== null && list.relevantFlow !== "") {
          this.relevantFlow[list.alias] = list.relevantFlow;
        } else {
          this.getRelevantFlow(list.children);
        }
      });
      sessionStorage.setItem("relevantFlow", JSON.stringify(this.relevantFlow));
    }
  },
  mounted() {
    this.$watch("menus", (newV, oldV) => {
      if (
        newV &&
        newV != oldV &&
        (!this.currentMenu || !this.currentMenu.alias) &&
        !this.activeName
      ) {
        this.getRelevantFlow(newV);
        // 默认展开第一个菜单
        /*  this.activeName = newV[0].alias;*/
      }
    });

    this.$watch("$route.path", (newV, oldV) => {
      if (newV.indexOf("/iframe") != 0) {
        this.iframeHrefActive = "";
        this.menuItemActive = this.$route.path.replace("/", "");
      } else {
        this.menuItemActive = "";
        this.iframeHrefActive = decodeURIComponent(
          this.$route.path.replace("/iframe/", "")
        );
      }
    });
  },
  created() {}
};
</script>

<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";

.aside-container {
  position: relative;
  overflow-y: auto;
  height: calc(100vh - 51px);
  &::-webkit-scrollbar {
    width: 0;
    background-color: transparent;
  }
}
.aside-container,
.el-menu::after {
  background: #ffffff;
}

.el-menu-item,
.el-submenu__title {
  background: #ffffff;
}

div.custom-collapse-item.is-active
  ::v-deep
  .el-collapse-item__wrap
  .el-collapse-item__content {
  background: #ffffff;
}

div.el-collapse-item.is-active
  ::v-deep
  .el-collapse-item__wrap
  .el-collapse-item__content
  .el-menu
  .el-submenu
  .el-submenu__title {
  background: #ffffff;
}

div.custom-collapse-item.is-active
  ::v-deep
  .el-collapse-item__wrap
  .el-collapse-item__content
  .el-menu
  li.el-menu-item.is-active
  span {
  color: var(--primary-color);
}

div.custom-collapse-item.is-active
  ::v-deep
  .el-collapse-item__wrap
  .el-collapse-item__content
  .el-menu
  .el-submenu
  .el-menu
  li.el-menu-item.is-active
  span {
  color: var(--primary-color);
}

div.custom-collapse-item.is-active
  ::v-deep
  .el-collapse-item__wrap
  .el-collapse-item__content
  .el-menu
  li.el-menu-item.is-active {
  background: var(--primary-color-light);
}

div.custom-collapse-item.is-active
  ::v-deep
  .el-collapse-item__wrap
  .el-collapse-item__content
  .el-menu
  .el-submenu
  .el-menu
  li.el-menu-item.is-active {
  background: var(--primary-color-light);
}

.custom-collapse-item >>> .el-collapse-item__wrap {
  background: #ffffff;
}
.custom-collapse-item >>> .el-collapse-item__content {
  background: #ffffff;
}

.el-aside {
  margin-top: 3px;
  position: relative;
  overflow: hidden;
}

.menu-header {
  height: 35px;
  padding-left: 20px;
  border-bottom: 1px solid #dedede;
}

.menu-header span {
  font-size: 14px;
  font-weight: bold;
  line-height: 38px;
  color: #373d41;
}

.menu-vertical:not(.el-menu--collapse) {
  background: transparent;
  border-right-width: 0;
}

.el-collapse {
  border-top-width: 0;
  border-bottom-width: 0;
}

.el-menu-item {
  height: 45px;
  line-height: 45px;
}
.el-menu-item span {
  color: #333;
}
>>> li.el-menu-item.is-active {
  background: var(--primary-color-light);
  color: #333;
  font-weight: bold;
  margin-right: -1px;
}

.is-active + .el-collapse-item >>> .el-collapse-item__header {
  border-top: 1px solid var(--primary-color-light);
}

.el-menu-item:hover {
  background-color: #efefef;
}
.el-menu-item:focus {
  background-color: var(--primary-color-light) !important;
}

.last-collapse-item >>> .el-collapse-item__header {
  border-bottom-width: 0;
}

>>> .el-collapse-item__wrap {
  background-color: transparent;
  border-bottom-width: 0;
}

>>> .el-collapse-item__content {
  padding-bottom: 10px;
}

>>> .el-collapse-item__arrow {
  margin-right: 0;
  font-size: 16px;
  font-weight: bold;
}

.pre-span,
.tail-span {
  height: 12px;
  width: 12px;
  display: inline-block;
  border-radius: 2px;
  transform: rotate(45deg);
}

.pre-span {
  background: $--color-primary;
  margin-right: -5px;
}

.tail-span {
  background: var(--primary-color);
  margin-right: 10px;
}
.home ::v-deep .el-collapse-item__wrap .el-collapse-item__content {
  display: none;
}

.menu-container
  ::v-deep
  .el-aside
  .router-link-active
  .el-menu
  .el-menu-item.is-active {
  background: var(--primary-color);
  color: #333;
}
</style>
