<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">安装打卡</span>
      </HeaderBar>
    </van-sticky>
    <div class="page__banner">
      <div class="page__banner-title">安装打卡</div>
      <div class="page__banner-desc">
        协助商场管理安装业务，收集客户满意度。
      </div>
    </div>
    <div class="page__content">
      <div class="page__content-card" @click="onScan">
        <div class="page__content-card-title">客户订单安装</div>
        <div class="page__content-card__content">
          <img src="./img/icon1.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc">
              扫板件二维码进行客户合同单安装。支持按客户进行多品类安装打卡。
            </div>
            <div
              class="card-link"
              @click.stop="navigateTo(routeName.CONSTRUCTION_CUSTOMER_LIST)"
            >
              <van-icon name="search" size="12px" /> 若您扫不了板件码，点这里
            </div>
          </div>
        </div>
      </div>
      <div class="page__content-card" @click="onScan(1)">
        <div class="page__content-card-title">遗留单安装</div>
        <div class="page__content-card__content">
          <img src="./img/icon2.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc">
              扫板件二维码进行遗留单安装。每次扫码只对该柜体安装打卡，若客户有多个柜体有遗留，则须分开安装打卡。
            </div>
            <div
              class="card-link"
              @click.stop="navigateTo(routeName.CONSTRUCTION_LEFT_OVER)"
            >
              <van-icon name="search" size="12px" /> 若您扫不了板件码，点这里
            </div>
          </div>
        </div>
      </div>
      <div class="menu-box">
        <div class="menu-box__title">其他服务</div>
        <div
          class="menu-box__item"
          v-for="(route, index) in menuList"
          @click="$router.push({ name: route.route })"
          :key="index"
        >
          <div :class="[`menu-box__icon-${index}`]"></div>
          <!--          <img :src="import(`./img/menu${index}.png`)" />-->
          <div class="menu-box__item-title">{{ route.label }}</div>
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import Vue from "vue";
import {
  Search,
  Button,
  Sticky,
  Cell,
  CellGroup,
  Loading,
  Icon,
  Dialog,
  Notify
} from "vant";
import { onMounted, ref } from "@vue/composition-api";
import routeName from "../../routers/constructionPunch/routeName";
import { mapState } from "vuex";
import uc from "@/api/uc";
import { useRouter } from "@/hooks/useVueApi";
import MY_WARRANTY_CARD_ICON from "../../assets/img/constructionPunch/MY_WARRANTY_CARD.svg";
import SHOP_INSTALL_ICON from "../../assets/img/constructionPunch/SHOP_INSTALL.svg";
import MY_PUNCH_LIST_ICON from "../../assets/img/constructionPunch/MY_PUNCH_LIST.svg";
import QUALITY_FEEDBACK_ICON from "../../assets/img/constructionPunch/QUALITY_FEEDBACK.svg";
import { usePartScan } from "@/composables/usePartScan";

Vue.use(Search);
Vue.use(Button);
Vue.use(Sticky);
Vue.use(CellGroup);
Vue.use(Cell);
Vue.use(Loading);
Vue.use(Icon);
export default {
  setup() {
    const value = ref();

    const router = useRouter();
    function navigateTo(name) {
      router.push({ name });
    }

    const menuList = ref([
      {
        label: "激活报修卡",
        route: routeName.MY_WARRANTY_CARD,
        icon: MY_WARRANTY_CARD_ICON
      },
      {
        label: "商场安装",
        route: routeName.SHOP_INSTALL,
        icon: SHOP_INSTALL_ICON
      },
      {
        label: "我的安装",
        route: routeName.MY_PUNCH_LIST,
        icon: MY_PUNCH_LIST_ICON
      },
      {
        label: "安装反馈",
        route: "qualityFeedback",
        icon: QUALITY_FEEDBACK_ICON
      }
    ]);

    const { getPartDataByScan } = usePartScan();
    async function onScan(old = 0) {
      const { status, data } = await getPartDataByScan(true);
      if (status) {
        const serviceOrderInfoCO = data.serviceOrderInfoCO;
        const orderSelfNum = data.orderSelfNum;
        if (serviceOrderInfoCO && serviceOrderInfoCO.withinList.length) {
          router.push({
            name: routeName.MY_PUNCH_UPDATE_DETAIL,
            query: {
              serviceId: serviceOrderInfoCO.withinList[0].serviceId,
              fromType: "",
              old,
              category: data.productionOrderInfo.category,
              categoryName: data.productionOrderInfo.categoryName,
              createDt: data.productionOrderInfo.createDt,
              productionOrderContractNo: old == 1 ? orderSelfNum : ""
            }
          });
          return;
        }
        if (serviceOrderInfoCO && serviceOrderInfoCO.overList.length) {
          router.push({
            name: routeName.MY_PUNCH_UPDATE_DETAIL,
            query: {
              serviceId: serviceOrderInfoCO.overList[0].serviceId,
              fromType: "OVER",
              old,
              category: data.productionOrderInfo.category,
              categoryName: data.productionOrderInfo.categoryName,
              productionOrderContractNo: old == 1 ? orderSelfNum : ""
            }
          });
          return;
        }
        Notify({ type: "danger", message: "未查询到服务订单，请稍后再试试～" });
        // serviceId=860496304123047937&fromType=OVER
      }
    }

    return {
      value,
      routeName,
      menuList,
      onScan,
      navigateTo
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
  //background-color: #f5f5f5;
  background: #f1f3f5;
  ::v-deep .van-hairline--bottom:after {
    border-bottom-width: 0;
    //border-bottom-color: rgba(0,0,0,0.2);
  }
  &__banner {
    background-image: url("./img/bg.png");
    background-size: 100%;
    background-repeat: no-repeat;
    width: 100%;
    height: 200px;
    color: #ffffff;
    &-title,
    &-desc {
      padding: 30px 35px 0;
    }
    &-title {
      font-size: 30px;
      font-weight: 600;
    }
    &-desc {
      padding-top: 10px;
      font-weight: 300;
      font-size: 14px;
      width: 58%;
    }
  }
  &__content {
    overflow: hidden;
    margin-top: -66px;
    display: flex;
    flex-direction: column;
    padding: 10px;
    box-sizing: border-box;
    &-card {
      border-radius: 12px;
      background-color: #fff;
      padding: 12px 12px 0;
      box-sizing: border-box;
      margin-bottom: 8px;
      &-title {
        font-size: 16px;
        font-weight: 500;
      }
      &__content {
        margin-top: 12px;
        display: flex;
        align-items: flex-start;
      }
      .card {
        &-icon {
          margin-top: 5px;
          height: 44px;
          width: 44px;
          margin-right: 10px;
        }
        &-text {
          width: calc(100% - 70px);
        }
        &-desc {
          color: #333333;
          font-weight: 400;
          font-size: 14px;
        }
        &-link {
          color: var(--primary-color);
          margin: 10px 0 0 0;
          font-size: 12px;
          font-weight: 400;
          padding-bottom: 10px;
        }
      }
    }

    .menu-box {
      display: flex;
      justify-content: space-evenly;
      align-items: center;
      width: 100%;
      background: #fff;
      padding: 42.5px 0 10px;
      box-sizing: border-box;
      border-radius: 12px;
      position: relative;
      &__title {
        left: 10px;
        position: absolute;
        top: 10px;
        height: 22.5px;
        font-weight: 500;
        font-size: 16px;
        color: #333333;
      }
      &__item {
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        min-width: 65px;
        &-title {
          font-size: 13px;
          color: #333333;
          text-align: center;
          margin-top: 8px;
          font-weight: 400;
          line-height: 18.5px;
        }
      }
      $path: "./img/menu";
      $suffix: ".png";
      @for $i from 0 through 3 {
        .menu-box__icon-#{$i} {
          background-image: url(#{$path}#{$i}#{$suffix});
          background-size: 100%;
          width: 38px;
          height: 38px;
        }
      }
    }
  }
}
</style>
