<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">安装质量反馈</span>
      </HeaderBar>
    </van-sticky>
    <div class="page__banner"></div>
    <div class="page__content">
      <div
        class="page__content-card"
        @click="checkAuthJump(item.type)"
        v-for="(item, index) in tableList"
        :key="index"
      >
        <div class="page__content-card-title">
          {{ item.title }}
        </div>
        <div class="page__content-card__content">
          <img :src="item.img" class="card-icon" />
          <div class="card-text">
            <div class="card-desc card-desc-last">
              {{ item.description }}
            </div>
          </div>
        </div>
      </div>
    </div>
    <verify-login :showStatus.sync="showStatus" @submit="navigateTo" />
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Dialog, Notify, Sticky } from "vant";
import { useExternalUser } from "@/composables/useExternalUser";
import verifyLogin from "@/views/constructionSteward/verifyLogin.vue";
import icon1 from "./img/icon1.png";
import icon2 from "./img/icon2.png";
import icon3 from "./img/icon3.png";
import icon4 from "./img/icon4.png";

Vue.use(Sticky);
export default defineComponent({
  components: { verifyLogin },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const { checkStatus } = useExternalUser();
    const showStatus = ref(false);
    const isTims = ref(false);
    const type = ref("");
    const tableList = ref([
      {
        type: "yiliuStart",
        title: "申请遗留",
        img: icon4,
        description:
          "3D看图选板，板件遗留资料线上精准传递商场售后，核实提交后即可传单生产。",
        searchDesc: "若您扫不了板件码，点这里"
      },
      {
        type: "changeSizeStart",
        title: "快速改制",
        img: icon3,
        description:
          "集团特设快速改制点，快速解决客户问题，支持板件原板大小改制/新增不排孔封板。"
      },
      {
        type: "list",
        title: "记录查询",
        img: icon2,
        description:
          "查看申请改制记录、申请遗留记录、安装问题反馈记录、保存的草稿。"
      }
    ]);
    function checkAuthJump(status) {
      type.value = status;
      const token = sessionStorage.getItem("Oauth2-AccessToken");
      if (token) {
        navigateTo();
      } else {
        showStatus.value = true;
      }
    }
    async function navigateTo() {
      if (type.value == "start" || type.value == "yiliuStart") {
        const isActive = await checkStatus();
        if (isActive) {
          router.push({
            name: "qualityFeedbackMyStart",
            query: {
              pageType:
                type.value == "start" ? "INSTALL_FEEDBACK" : "SPECIAL_APPLY",
              type: "scan"
            }
          });
        }
      } else if (type.value == "changeSizeStart") {
        router.push({
          name: "changeSizeStart",
          query: {
            type: "scan"
          }
        });
      } else {
        router.push({
          name: "qualityFeedbackList"
        });
      }
    }
    onMounted(() => {
      isTims.value = route.name === "qualityFeedbackWhiteTims";
      if (route.query.mobile) {
        sessionStorage.setItem("mobile", route.query.mobile);
      }
    });
    return {
      showStatus,
      checkAuthJump,
      tableList,
      navigateTo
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
        font-weight: 540;
      }
      &__content {
        margin-top: 12px;
        display: flex;
        align-items: flex-start;
      }
      .card {
        &-icon {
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
  }
}
</style>
