<template>
  <div>
    <div v-if="crumbsList.length" class="op-clear op-route-historical-record">
      <el-tag
        type="info"
        v-for="(item, index) in crumbsList"
        :key="index + 'breadcrumb'"
        class="op-left op-crumbsList-list"
        size="default"
        :class="{ active: $router.currentRoute.path === item.path }"
      >
        <span
          @dblclick="reload(item)"
          @click="handleLink(item)"
          @contextmenu.prevent="otherHandle(item, $event)"
          >{{ item.meta.name }}</span
        >
        <i class="el-icon el-icon-close" @click="closeLink(item)"></i>
      </el-tag>
      <ul
        v-show="visible"
        class="contextmenu"
        :style="{ left: left + 'px', top: top + 'px' }"
      >
        <li @click="refreshSelectedTag()">刷新</li>
        <li @click="closeLink(selectedTag)">
          关闭
        </li>
        <li @click="closeOthersTags">关闭其他</li>
        <li @click="closeAllTags()">关闭全部</li>
      </ul>
    </div>
    <div class="placeholder" v-if="crumbsList.length"></div>
  </div>
</template>

<script>
export default {
  name: "RouteHisroticalRecord",
  components: {},
  data() {
    return {
      crumbsList: "",
      visible: "",
      top: "20px",
      left: 0,
      selectedTag: {}
    };
  },
  props: {
    logo: {
      type: String
    },
    active: {
      type: String
    },
    title: {
      type: String
    },
    collapse: {
      type: Boolean,
      default: false
    },
    menusTree: {
      type: Array
    }
  },
  watch: {
    /**
     * @paramsConfig
     * 监听父组件数据实时更新子组件，必须用这个方法，否则初始化的时候无法回显一个默认项
     * 不要在第一种搜索方式的父组件使用this.$refs.searchArea.reset()
     * 外部去监听某个筛选项的变化去进行重置params，如this.searchParams.XX = ""
     */
    $route: {
      handler(newValue, oldValue) {
        this.getCrumbsList();
      },
      deep: true
    },
    visible(value) {
      if (value) {
        document.body.addEventListener("click", this.closeoTherHandle);
      } else {
        document.body.removeEventListener("click", this.closeoTherHandle);
      }
    }
  },
  created() {
    this.getCrumbsList();
  },
  methods: {
    /*
     * 获取路由历史记录
     * */
    getCrumbsList() {
      this.currentRouteName = this.$router.currentRoute.name;
      let crumbsList = sessionStorage.getItem("crumbsList") || "[]";
      crumbsList = JSON.parse(crumbsList);
      if (crumbsList && crumbsList.length) {
        crumbsList = crumbsList.filter(item => {
          return item.meta.name;
        });
        this.crumbsList = crumbsList;
      }
    },

    /*
     * 跳转路由
     * */
    handleLink(item) {
      this.$router.push({
        path: item.path,
        query: item.query
      });
    },

    /*
     * 删除路由记录
     * */
    closeLink(item) {
      // // 删除当前组件的缓存,如果存在二个以上同名组件则暂不删除
      // if (item.meta && item.meta.componentName) {
      //   if (this.keepAliveList.includes(item.meta.componentName)) {
      //     this.deleteKeepAlive(item.meta.componentName);
      //   }
      // }
      // 如需在关闭当前页面时清除指定页面的缓存，在url上添加清空参数，键为clear,值为组件name
      if (item.query && item.query.clear) {
        this.deleteKeepAlive(item.query.clear);
      }
      let crumbsList = [];
      for (let list of this.crumbsList) {
        list.path !== item.path && crumbsList.push(list);
      }
      this.specialHandle(crumbsList, item);
      this.crumbsList = crumbsList;
      this.setStorage(item);
      let lastPath = crumbsList.length
        ? crumbsList[crumbsList.length - 1].path
        : "/";
      let lastQuery = crumbsList.length
        ? crumbsList[crumbsList.length - 1].query
        : "";
      this.specialRoute(item) &&
        this.$router.push({ path: lastPath, query: lastQuery });
    },
    // 关闭页面时缓存处理
    setStorage(item) {
      sessionStorage.setItem("crumbsList", JSON.stringify(this.crumbsList));
      // 关闭页面时清除iframe页面对应缓存
      let iframeComponentList = JSON.parse(
        sessionStorage.getItem("iframeComponentList") || "[]"
      );
      iframeComponentList = iframeComponentList.filter(items => {
        if (
          item.meta &&
          item.meta.componentName &&
          item.meta.componentName === items.component
        ) {
          return false;
        }
        return true;
      });
      sessionStorage.setItem(
        "iframeComponentList",
        JSON.stringify(iframeComponentList)
      );
    },
    // 额外处理关联路由
    specialHandle(crumbsList, item) {
      // 删除补贴项目配置子项
      if (item.name == "marketSubsidyList") {
        crumbsList = crumbsList.filter(
          i =>
            ![
              "marketSubsidyDetailOne",
              "marketSubsidyDetailTwo",
              "marketSubsidyDetailThree",
              "marketSubsidyDetailFour"
            ].includes(i.name)
        );
      }
    },
    // 额外判断关联路由
    specialRoute(item) {
      if (item.name == "marketSubsidyList") {
        return (
          this.crumbsList.length == 0 ||
          [
            "marketSubsidyDetailOne",
            "marketSubsidyDetailTwo",
            "marketSubsidyDetailThree",
            "marketSubsidyDetailFour"
          ].includes(this.$route.name)
        );
      }
      return this.$route.path === item.path;
    },
    // 鼠标右键其他功能
    otherHandle(tag, e) {
      this.visible = true;
      const menuMinWidth = 105;
      const offsetLeft = this.$el.getBoundingClientRect().left; // container margin left
      const offsetWidth = this.$el.offsetWidth; // container width
      const maxLeft = offsetWidth - menuMinWidth; // left boundary
      const left = e.clientX - offsetLeft + 15; // 15: margin right
      if (left > maxLeft) {
        this.left = maxLeft;
      } else {
        this.left = left;
      }
      this.selectedTag = tag;
    },
    // 点击空白区域关闭右键功能菜单
    closeoTherHandle() {
      this.visible = false;
    },
    // 刷新
    refreshSelectedTag(view) {
      this.$emit("reload");
    },
    // 关闭其他
    closeOthersTags() {
      this.crumbsList = [this.selectedTag];
      this.setStorage(this.selectedTag);
      this.$router.push({
        path: this.selectedTag.path,
        query: this.selectedTag.query
      });
    },
    // 关闭所有
    closeAllTags(view) {
      this.crumbsList = [];
      this.setStorage(this.crumbsList);
      this.$router.push("/");
    }
  }
};
</script>

<style lang="scss" scoped>
.op-route-historical-record {
  overflow-x: auto;
  width: calc(100% - 200px);
  background: #fff;
  border-bottom: 1px solid #d8dce5;
  padding: 6px 0;
  box-sizing: border-box;
  white-space: nowrap;
  position: fixed;
  z-index: 999;
  .op-crumbsList-list {
    -webkit-user-select: none;
    -moz-user-select: none;
    -ms-user-select: none;
    user-select: none;
    margin-right: 10px;
    font-size: 14px;
    color: #111;
    span {
      padding: 6px 4px;
    }
    &:hover {
      cursor: pointer;
      background-color: #efefef;
      color: #333;
      .el-icon-close {
        color: #333;
      }
    }
    &.active {
      background-color: var(--primary-color-light);
      color: var(--primary-color);
      .el-icon-close {
        color: var(--primary-color);
      }
    }
    .el-icon-close:hover {
      border-radius: 100%;
      background-color: var(--primary-color);
      color: #fff;
    }
  }
}
.placeholder {
  width: 100%;
  background: #fff;
  height: 45px;
}
.contextmenu {
  margin: 0;
  background: #fff;
  z-index: 3000;
  position: absolute;
  list-style-type: none;
  padding: 5px 0;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 400;
  color: #333;
  box-shadow: 2px 2px 3px 0 rgba(0, 0, 0, 0.3);
  li {
    margin: 0;
    padding: 7px 16px;
    cursor: pointer;
    &:hover {
      background: #fdf6ec;
    }
  }
}
</style>
