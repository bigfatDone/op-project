<template>
  <div>
    <el-tabs v-model="activeName">
      <el-tab-pane label="全部售后单" name="1" lazy>
        <consumerSalesServiceList />
      </el-tab-pane>
      <el-tab-pane label="全部安装单" name="2" lazy>
        <outsideInstall />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { defineComponent, watch, ref } from "vue-demi";
import consumerSalesServiceList from "./consumerSalesServiceList.vue";
import outsideInstall from "./outsideInstall.vue";
import { useRoute } from "@/hooks/useVueApi";

export default defineComponent({
  name: "qualityFeedbackList",
  components: {
    consumerSalesServiceList,
    outsideInstall
  },
  setup() {
    const route = useRoute();
    console.log(route.query);
    let curActiveName =
      route.query.activeName ||
      sessionStorage.getItem("consumerSalesServiceAll") ||
      "1";
    const activeName = ref(curActiveName);
    watch([activeName], (newValue, old) => {
      console.log(newValue, newValue[0], old);
      sessionStorage.setItem("consumerSalesServiceAll", newValue[0]);
    });
    return {
      activeName
    };
  }
});
</script>

<style lang="scss" scoped></style>
