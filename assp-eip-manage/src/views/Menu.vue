<template>
  <div class="aside-container">
    <el-collapse-transition>
      <el-aside width="210px" v-if="menuShow">
        <div class="menu-header">
          <span>
            <span class="pre-span" />
            <span class="tail-span" />
            EIP管理系统
          </span>
        </div>
        <div>
          <el-collapse v-model="collapseItemActive" accordion ref="elCollapse">
            <el-collapse-item
              :title="menu.name"
              v-for="(menu, index) in menus"
              :class="{ 'last-collapse-item': index + 1 == menus.length }"
              :key="menu.id"
              :name="menu.alias"
            >
              <el-menu
                ref="elMenu"
                :default-active="menuItemActive"
                class="menu-vertical"
                :collapse="false"
                :router="true"
                @select="handleSelect"
              >
                <el-menu-item
                  v-for="item in menu.children"
                  :class="{ 'is-active': item.alias == menuItemActive }"
                  :key="item.alias"
                  :index="'/' + item.alias"
                >
                  <span slot="title">{{ item.name }}</span>
                </el-menu-item>
              </el-menu>
            </el-collapse-item>
          </el-collapse>
        </div>
      </el-aside>
    </el-collapse-transition>
  </div>
</template>

<script>
import menu from "@/api/menu.js";
import utils from "hotent-ui/src/utils.js";
import { mapState } from "vuex";

export default {
  props: {
    menuShow: {
      type: Boolean,
      default: true
    }
  },
  computed: {
    ...mapState({
      menus: state => state.menu.menus
    })
  },
  data() {
    return {
      collapseItemActive: "",
      menuItemActive: ""
    };
  },
  created() {
    this.$watch("menus", (newV, oldV) => {
      if (newV && newV.length > 0) {
        this.$root.$emit("load-menu-complete");
        this.syncUrlToMenu();
      }
    });
  },
  mounted() {},
  methods: {
    // 同步当前url地址到目录菜单中，选中对应的目录菜单
    syncUrlToMenu: function() {
      let routePath = this.$route.path;
      if (routePath) {
        routePath = routePath.replace("/", "");
        this.handleSelect(routePath);
      }
    },

    handleSelect: function(alias) {
      //判断字符串开头是否包含“/”
      if (alias.substr(0, 1) == "/") {
        alias = alias.replace("/", "");
      }
      let _this = this;
      menu.getMenuByAlias(alias, m => {
        m && _this.$emit("menuChange", m);
        if (m && m.parent) {
          _this.collapseItemActive = m.parent.alias;
          _this.menuItemActive = m.alias;
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";

.aside-container {
  position: relative;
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

li.el-menu-item.is-active {
  background: $--color-primary;
  color: #fff;
  font-weight: bold;
  margin-right: -1px;
}

.is-active + .el-collapse-item >>> .el-collapse-item__header {
  border-top: 1px solid #dedede;
}

.el-menu-item:hover,
.el-menu-item:focus {
  background-color: $--color-secondary;
}

.last-collapse-item >>> .el-collapse-item__header {
  border-bottom-width: 0;
}

>>> .el-collapse-item__header {
  background-color: transparent;
  margin: 0 20px;
  color: #a8a8a8;
  border-bottom-color: #dedede;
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
  background: #eb9a8d;
  margin-right: 10px;
}
</style>
