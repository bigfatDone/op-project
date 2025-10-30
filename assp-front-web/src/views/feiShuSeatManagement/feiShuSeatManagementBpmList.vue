<template>
  <div>
    <common-bpm-list
      business-type="FS_SEAT_APPLICATION"
      export-name="BPM结算明细"
      :handle-view="handleView"
    />
  </div>
</template>
<script>
import { defineComponent } from "@vue/composition-api";
import { useRoute } from "@/hooks/useVueApi";
import CommonBpmList from "@/views/payment/commonBpmList.vue";
import { useRouter } from "@/hooks/useVueApi";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";

export default defineComponent({
  name: "feiShuSeatManagementBpmList",
  components: {
    CommonBpmList
  },
  setup() {
    const router = useRouter();
    const handleView = row => {
      if (!row.businessOrderNo) {
        return;
      }
      const instId = row.businessOrderNo.split("FS_SEAT_APPLICATION_")[1];
      router.push({
        name: "applyDetail",
        query: {
          instId
        },
        params: {
          category: FLOW_CATEGORY.FSXW
        }
      });
    };
    return {
      handleView
    };
  }
});
</script>
<style lang="scss" scoped>
// 如果需要特定样式可以在这里添加
</style>
