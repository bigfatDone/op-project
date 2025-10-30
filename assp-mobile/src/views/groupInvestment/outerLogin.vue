<template>
  <div class="page">
    <HeaderBar ref="headerBar">
      <span slot="title">登录</span>
    </HeaderBar>
  </div>
</template>
<script>
import { defineComponent, onMounted, getCurrentInstance } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import flowCenter from "@/api/flowCenter";

export default defineComponent({
  setup(props, { emit }) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const getOuterLoginToken = async () => {
      const res = await vm.proxy.$outerLogin();
      if (res.status) {
        const ajaxRes = await flowCenter.getTaskIdFormInstId({
          processInstanceId: route.query.instId,
          pageNo: 1,
          pageSize: 10
        });
        if (
          ajaxRes &&
          ajaxRes.records &&
          ajaxRes.records.length > 0 &&
          route.query.instId
        ) {
          let toEdit = false;
          if (ajaxRes.records[0].activityId == "Activity_005g1qe") {
            // 去填报
            toEdit = true;
          }
          router.push({
            path: "/groupInvestment/agreementDetail",
            query: {
              token: res.token,
              taskId: ajaxRes.records[0].taskId,
              instId: route.query.instId,
              toEdit: toEdit
            }
          });
        } else {
          router.push({
            path: "/groupInvestment/agreementDetail",
            query: {
              token: res.token,
              instId: route.query.instId,
              toEdit: false
            }
          });
        }
      }
    };
    onMounted(async () => {
      await getOuterLoginToken();
    });
    return {
      getOuterLoginToken
    };
  }
});
</script>
<style lang="scss" scoped>
</style>
