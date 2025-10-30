<template>
  <div class="page" :style="{ backgroundImage: `url(${bg})` }">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">安装打卡</span>
      </HeaderBar>
    </van-sticky>
    <div class="page__content">
      <van-search
        shape="round"
        v-model="searchTxt"
        @input="debouncedQuery"
        @clear="onclear"
        placeholder="输入客户姓名/手机号进行安装打卡"
      />
      <van-cell-group v-if="list && list.length && !isLoading">
        <van-cell
          :value="`导购：${item.saleName}`"
          v-for="(item, index) in list"
          :key="index"
          is-link
          clickable
          border
          @click="
            $router.push({
              name: routeName.CUSTOMER_DETAIL,
              query: { serviceId: item.serviceId }
            })
          "
        >
          <template #title>
            <span class="custom-title">{{ item.customerMobile }}</span>
            <span type="danger">{{ item.customerName }}</span>
          </template>
        </van-cell>
      </van-cell-group>
      <div class="loading-holder" v-if="isLoading">
        <van-loading
          color="var(--primary-color)"
          size="38px"
          type="spinner"
          vertical
          >努力加载中哦...</van-loading
        >
      </div>
    </div>
  </div>
</template>
<script>
import Vue from "vue";
import { Search, Button, Sticky, Cell, CellGroup, Loading, Dialog } from "vant";
import { onMounted, ref } from "@vue/composition-api";
import routeName from "../../routers/constructionPunch/routeName";
import req from "@/request.js";
import { mapState } from "vuex";
import _ from "lodash";
import uc from "@/api/uc";

Vue.use(Search);
Vue.use(Button);
Vue.use(Sticky);
Vue.use(CellGroup);
Vue.use(Cell);
Vue.use(Loading);
export default {
  name: "customerList",
  setup() {
    const value = ref();

    return {
      value,
      routeName
    };
  },
  data() {
    return {
      searchTxt: "",
      isLoading: false,
      list: [],
      bg: window.context.oss + "ASSP/app/constructionPunch/bg.jpg",
      icon:
        window.context.oss +
        "ASSP/app/constructionPunch/icon.png?a=" +
        new Date().valueOf(),
      shop:
        window.context.oss +
        "ASSP/app/constructionPunch/shop.svg?a=" +
        new Date().valueOf()
    };
  },
  computed: mapState({
    currentUser: state => {
      return state.login.currentUser ? state.login.currentUser : {};
    },
    currentPositionList: state =>
      state.login.currentPositionList ? state.login.currentPositionList : []
  }),
  mounted() {
    this.$nextTick(() => {
      this.showDialogForNoPermission();
    });
  },
  methods: {
    checkUserMenuToPost() {
      return (
        uc
          .checkUserMenuToPost({
            userId: this.currentUser.id,
            menuPlatformType: "MTDS",
            menuPermissionList: ["constructionPunch"]
          })
          .then(res => res && res["constructionPunch"])
          // eslint-disable-next-line no-unused-vars
          .catch(_ => false)
      );
    },
    async showDialogForNoPermission() {
      // 检查菜单权限，是否有constructionPunch权限
      const isConstructionPunch = (await this.checkUserMenuToPost()) || false;
      if (!isConstructionPunch) {
        Dialog.alert({
          title: "系统提示",
          confirmButtonText: "返回",
          confirmButtonColor: "var(--primary-color)",
          allowHtml: true,
          message: `<div style="text-align: left; color: #333333;">您没有权限操作本模块！<br/>请联系您的经销商超管添加权限：安装<br/>负责人角色、售服负责人角色、售服对<br/>接人角色  才具有权限哟~<br/></div>`
        })
          .then(() => {
            // on confirm
            this.$refs.headerBar.back();
          })
          .catch(() => {
            // on cancel
          });
      }
    },
    onclear() {
      this.searchTxt = "";
    },
    debouncedQuery: _.throttle(function() {
      this.onInput();
    }, 500),
    onInput() {
      const regex = /^\d+(\.\d+)?$/;
      if (
        (!regex.test(this.searchTxt) && this.searchTxt.length >= 2) ||
        (regex.test(this.searchTxt) && this.searchTxt.length === 11)
      ) {
        this.getServiceNoList();
      }
    },
    async getServiceNoList() {
      if (
        !this.currentUser ||
        !this.currentUser.attributes ||
        !this.currentUser.attributes.orgId
      )
        return;
      this.isLoading = true;
      const resp = await req
        .post(window.apiageway + "/consumerservice/serviceNo/list", {
          orgId: this.currentUser.attributes.orgId,
          searchTxt: this.searchTxt
        })
        .finally(() => {
          this.isLoading = false;
        });
      this.list = resp.data.status ? resp.data.data : [];
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  width: 100%;
  background-size: 100%;
  background-repeat: no-repeat;
  &:before {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background-color: rgba(243, 243, 243, 0.35);
    z-index: 1;
  }
  &__content {
    z-index: 2;
    height: 100%;
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 120px 15px 0;
    box-sizing: border-box;
    position: relative;
    .van-search {
      border-radius: 6px;
    }
    .title {
      height: 40px;
      line-height: 40px;
      font-size: 14px;
      color: #fff;
      display: flex;
      align-items: center;
      margin-bottom: 10px;
      justify-content: center;
    }
    .menu-list {
      display: flex;
      justify-content: center;
      align-items: center;
      position: absolute;
      bottom: 0;
      left: 0;
      width: 100%;
      background: #fff;
      padding: 10px 0;
      box-sizing: border-box;
      padding-bottom: calc(env(safe-area-inset-bottom) + 10px);
    }
    .install-button {
      //background-color: rgba(255, 255, 255, 0.5);
      //margin-left: auto;
      //margin-right: 50px;
      //margin-bottom: 50px;
      //margin-right: 15px;
      //border-radius: 50%;
      height: 50px;
      width: 25%;
      display: flex;
      justify-content: center;
      align-items: center;
      flex-direction: column;
      //box-shadow: 0px 10px 15px rgba(0, 0, 0, 0.1),
      //  0px 4px 6px rgba(0, 0, 0, 0.1), 0px 1px 3px rgba(0, 0, 0, 0.1);
      .icon {
        font-size: 42px;
        color: var(--primary-color);
        text-align: center;
      }
      img {
        height: 32px;
        width: 32px;
      }
      .text {
        color: #333333;
        font-size: 12px;
        margin-top: 5px;
      }
    }
    .van-cell-group {
      background-color: rgba(255, 255, 255, 0.85);
      margin: 15px 0 30px;
      height: calc(100vh - 420px);
      border-radius: 6px;
      overflow: auto;
      .van-cell {
        background-color: transparent;
      }
      .van-cell__title {
        flex: 0.6;
      }
      .van-cell__value {
        color: #333333;
        flex: 0.4;
      }
    }
    .custom-title {
      color: #aa7700;
      padding-right: 10px;
      font-weight: 500;
    }
  }
  .loading-holder {
    margin-top: 15px;
    display: flex;
    justify-content: center;
    align-items: center;
    height: calc(100vh - 420px);
    background-color: rgba(255, 255, 255, 0.75);
    border-radius: 6px;
  }
}
</style>
