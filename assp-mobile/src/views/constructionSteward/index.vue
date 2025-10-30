<template>
  <div class="page">
    <!-- <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">匠心安装管家</span>
      </HeaderBar>
    </van-sticky> -->
    <div class="page__banner"></div>
    <div class="page__content">
      <div
        class="page__content-card"
        @click="handleJump('punch')"
        v-if="!isTims"
      >
        <div class="page__content-card-title">安装打卡</div>
        <div class="page__content-card__content">
          <img src="./img/icon1.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc card-desc-last">
              协助商场管理报装安装业务，可对师傅进行派单、现场打卡、上传安装效果图、完成服务评价等
            </div>
          </div>
        </div>
      </div>
      <div class="page__content-card" @click="handleJump('quality')">
        <div class="page__content-card-title">安装质量反馈</div>
        <div class="page__content-card__content">
          <img src="./img/icon2.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc card-desc-last">
              安装现场如遇问题可扫码快速处理，支持遗留申请、快速改制，确保客户问题快速解决闭环
            </div>
          </div>
        </div>
      </div>
      <div class="page__content-card" @click="handleJump('know')">
        <div class="page__content-card-title">知学堂</div>
        <div class="page__content-card__content">
          <img src="./img/icon3.png" class="card-icon" />
          <div class="card-text">
            <div class="card-desc card-desc-last">
              专属安装知识加油站，你值得拥有！<br />
              安装技能篇：新品安装、五金安装、高效工具<br />
              问题解决篇：问题解决方案、修复技巧、保养技巧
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
import { useExternalUser } from "@/composables/useExternalUser.js";
import { Sticky } from "vant";
import verifyLogin from "@/views/constructionSteward/verifyLogin.vue";

Vue.use(Sticky);
export default defineComponent({
  components: { verifyLogin },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const showStatus = ref(false);
    const isTims = ref(false);
    const { getOuterToken } = useExternalUser();
    getOuterToken();
    function handleJump(type) {
      if (type === "punch") {
        window.location.href =
          "weixin://dl/business/?appid=wx40520b8af519725b&path=pages/login/login";
      } else if (type === "quality") {
        router.push({
          name: isTims.value
            ? "qualityFeedbackWhiteTims"
            : "qualityFeedbackWhite"
        });
      } else if (type === "know") {
        navigateTo();
      }
    }
    function navigateTo() {
      let url = `${process.env.VUE_APP_STUDY_ZHI_XUE_TANG_URL}`;
      if (route.query.mobile) {
        url += `?mobile=${route.query.mobile}`;
      }
      window.location.href = url;
    }

    onMounted(() => {
      isTims.value = route.name === "constructionStewardTimsIndex";
      if (route.query.mobile) {
        sessionStorage.setItem("mobile", route.query.mobile);
      }
    });
    return {
      showStatus,
      handleJump,
      navigateTo,
      isTims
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
  background: #f1f3f5;
  ::v-deep .van-hairline--bottom:after {
    border-bottom-width: 0;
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
      padding: 12px 12px 4px;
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
          font-size: 13px;
          &-last {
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
