<template>
  <div>
    <common-bpm-list
      business-type="SQGZ"
      export-name="安装结算明细"
      :handle-view="viewOrderNumberInfo"
    />
  </div>
</template>
<script>
import { defineComponent } from "@vue/composition-api";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import CommonBpmList from "@/views/payment/commonBpmList.vue";

export default defineComponent({
  name: "qualityFeedbackBpmList",
  components: {
    CommonBpmList
  },
  setup() {
    const router = useRouter();

    function viewOrderNumberInfo(row) {
      if (window.top !== window) {
        window.open(
          `${process.env.VUE_APP_ASSP_FRONT}/qualityFeedback/list?activeName=3&no=${row.businessOrderNo}&display=single`,
          "_blank"
        );
      } else {
        router.push({
          name: "qualityFeedbackList",
          query: { activeName: "3", no: row.businessOrderNo }
        });
      }
    }

    return {
      viewOrderNumberInfo
    };
  }
});
</script>
<style lang="scss" scoped>
// 如果需要特定样式可以在这里添加
</style>
