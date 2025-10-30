<template>
  <div class="page">
    <div>
      <div class="page_title">{{ detail.title }}</div>
      <div class="page_time">
        <span>填报时间：</span>
        <span>{{ detail.startDt }} 至 {{ detail.endDt }}</span>
      </div>
      <div class="page_btn">
        <el-button size="small" class="page_btn_start" @click="toStart">开始填报</el-button>
      </div>
    </div>
    <verify-login :showStatus.sync="showStatus" @submit="navigateTo" />
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import { Toast } from "vant";
import verifyLogin from "@/views/constructionSteward/verifyLogin.vue";
import proxyEntry from "@/api/proxyEntry";

export default defineComponent({
  components: { verifyLogin },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const detail = ref({
      title: decodeURIComponent(route.query.title),
      startDt: decodeURIComponent(route.query.startDt),
      endDt: decodeURIComponent(route.query.endDt),
      id: route.query.id,
      classifyCode: route.query.classifyCode
    });
    const showStatus = ref(false);

    function toStart() {
      const startDate = new Date(detail.value.startDt);
      const endDate = new Date(detail.value.endDt);
      const currentTime = new Date();
      if (currentTime >= startDate && currentTime <= endDate) {
        const token = sessionStorage.getItem("Oauth2-AccessToken");
        if (token) {
          navigateTo();
        } else {
          showStatus.value = true;
        }
      } else {
        Toast("当前时间不允许提交填报信息");
      }
    }
    async function navigateTo() {
      let userInfo = sessionStorage.getItem("currentUser");
      userInfo = JSON.parse(userInfo);
      let mobile = userInfo.mobile;
      if (userInfo.loginUserCategory == "IDENTITY_PROXY") {
        mobile = mobile.slice(2);
      }
      const res = await proxyEntry.getDistributorsList({
        activityId: detail.value.id,
        distributorNumber: mobile,
        deleted: 0,
        classifyCode: detail.value.classifyCode
      });
      if (res.data && res.data.records.length > 0) {
        router.push({
          name: "proxyEntryStart",
          query: {
            ...route.query,
            title: detail.value.title,
            distributorName: res.data.records[0].distributorName,
            distributorNumber: res.data.records[0].distributorNumber
          }
        });
      } else {
        Toast("请联系总代理商录入手机号码或检查手机号码是否有误");
      }
    }
    return {
      detail,
      showStatus,

      toStart,
      navigateTo
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  background-image: url("../../assets/img/proxyBg.jpg");
  background-size: cover;
  background-repeat: no-repeat;
  width: 100%;
  height: 100vh;
  &_title {
    padding-top: 30%;
    font-weight: 700;
    font-style: normal;
    font-size: 20px;
    color: #eef009;
    text-align: center;
  }
  &_time {
    padding-top: 20px;
    font-style: normal;
    font-size: 13px;
    color: white;
    text-align: center;
  }
  &_btn {
    padding-top: 30%;
    text-align: center;
    &_start {
      width: 80%;
      border-radius: 25px;
      height: 40px;
      font-size: 15px;
    }
  }
}
</style>
