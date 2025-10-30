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
      <div class="page__content-card" @click="checkAuthJump(0)">
        <div class="page__content-card-title">客户订单安装</div>
        <div class="page__content-card__content">
          <img src="./img/icon1.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc card-desc-last">
              扫板件二维码进行客户合同单安装。支持按客户进行多品类安装打卡。
            </div>
          </div>
        </div>
      </div>
      <div class="page__content-card" @click="checkAuthJump(1)">
        <div class="page__content-card-title">遗留单安装</div>
        <div class="page__content-card__content">
          <img src="./img/icon2.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc card-desc-last">
              扫板件二维码进行遗留单安装。每次扫码只对该柜体安装打卡，若客户有多个柜体有遗留，则须分开安装打卡。
            </div>
          </div>
        </div>
      </div>
      <div class="menu-box">
        <div class="menu-box__title">其他服务</div>
        <div
          class="menu-box__item"
          v-for="(route, index) in menuList"
          @click="checkAuthJump(2, index)"
          :key="index"
        >
          <div :class="[`menu-box__icon-${index + 2}`]"></div>
          <div class="menu-box__item-title">{{ route.label }}</div>
        </div>
      </div>
    </div>
    <verify-login :showStatus.sync="showStatus" @submit="submit" />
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
  Notify
} from "vant";
import { defineComponent, ref, onMounted } from "vue-demi";
import routeName from "../../routers/constructionPunch/routeName";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { usePartScan } from "@/composables/usePartScan";
import { useExternalUser } from "@/composables/useExternalUser";
import verifyLogin from "@/views/constructionSteward/verifyLogin.vue";

Vue.use(Search);
Vue.use(Button);
Vue.use(Sticky);
Vue.use(CellGroup);
Vue.use(Cell);
Vue.use(Loading);
Vue.use(Icon);
export default defineComponent({
  components: { verifyLogin },
  setup() {
    const route = useRoute();
    const router = useRouter();
    const { checkStatus } = useExternalUser();

    const showStatus = ref(false);
    const type = ref("");
    const routeIdx = ref(0);

    const menuList = ref([
      {
        label: "我的安装",
        route: routeName.MY_PUNCH_LIST
      },
      {
        label: "安装反馈",
        route: "qualityFeedbackWhite"
      }
    ]);
    async function checkAuthJump(status = 0, index = 0) {
      type.value = status;
      routeIdx.value = index;
      const token = sessionStorage.getItem("Oauth2-AccessToken");
      if (token) {
        if (status == 2) {
          navigateTo(index);
        } else {
          const isActive = await checkStatus();
          if (isActive) {
            onScan();
          }
        }
      } else {
        showStatus.value = true;
      }
    }
    const { getPartDataByScan } = usePartScan();

    async function onScan() {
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
              old: type.value,
              category: data.productionOrderInfo.category,
              categoryName: data.productionOrderInfo.categoryName,
              createDt: data.productionOrderInfo.createDt,
              productionOrderContractNo: type.value == 1 ? orderSelfNum : ""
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
              old: type.value,
              category: data.productionOrderInfo.category,
              categoryName: data.productionOrderInfo.categoryName,
              productionOrderContractNo: type.value == 1 ? orderSelfNum : ""
            }
          });
          return;
        }
        Notify({ type: "danger", message: "未查询到服务订单，请稍后再试试～" });
      }
    }

    function navigateTo(index) {
      router.push({
        name: menuList.value[index].route
      });
    }
    async function submit() {
      if (type.value == 2) {
        navigateTo(routeIdx.value);
      } else {
        const isActive = await checkStatus();
        if (isActive) {
          onScan();
        }
      }
    }
    return {
      routeName,
      menuList,
      showStatus,

      checkAuthJump,
      navigateTo,
      submit
    };
  }
});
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
          &-last {
            padding-bottom: 10px;
            margin-bottom: 15px;
          }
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
