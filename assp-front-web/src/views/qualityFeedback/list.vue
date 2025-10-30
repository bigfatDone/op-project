<template>
  <div>
    <el-tabs v-model="activeName">
      <el-tab-pane label="申请改制" name="3" lazy>
        <change-size-list
          title="申请改制"
          :handleDealTask="dealTask"
          :handleViewInfo="viewInfo"
          :no="no"
        ></change-size-list>
      </el-tab-pane>
      <el-tab-pane label="申请遗留" name="2" lazy>
        <special-list
          :handleDealTask="dealTask"
          :handleViewInfo="viewInfo"
          title="申请遗留"
        ></special-list>
      </el-tab-pane>
      <el-tab-pane label="安装质量反馈" name="1" lazy>
        <install-list
          :handleDealTask="dealTask"
          :handleViewInfo="viewInfo"
          title="安装质量反馈"
        ></install-list>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { defineComponent, watch, ref } from "vue-demi";
import installList from "./installList.vue";
import specialList from "./specialList.vue";
import changeSizeList from "./changeSizeList.vue";
import { useRoute } from "@/hooks/useVueApi";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";
import { FLOW_CATEGORY } from "@/router/routes/flowCenter";
import { Message } from "element-ui";

export default defineComponent({
  name: "qualityFeedbackList",
  components: {
    installList,
    specialList,
    changeSizeList
  },
  setup() {
    const route = useRoute();
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER,
      route.query.forceVueRouter === "force"
    );
    let no = ref(route.query.no ? route.query.no : "");
    console.log(route.query);
    let curActiveName = route.query.activeName
      ? route.query.activeName
      : sessionStorage.getItem("qualityFeedback") || "3";
    const activeName = ref(curActiveName);
    watch([activeName], (newValue, old) => {
      console.log(newValue, newValue[0], old);
      sessionStorage.setItem("qualityFeedback", newValue[0]);
    });
    function dealTask(row, title) {
      const ids = row.groupTaskId.split(";");
      if (ids.length > 1) {
        Message.warning("该明细同时存在多个任务，请到代办任务处理");
      } else {
        routeToWithIframe(
          {
            name: "flowTask",
            query: {
              taskId: row.groupTaskId,
              instId: row.id
            },
            params: {
              category: FLOW_CATEGORY.AZFK
            }
          },
          { path: "/flowCenter/task/:category", title: "处理" + title }
        );
      }
    }
    function viewInfo(row, title) {
      routeToWithIframe(
        {
          name: "applyDetail",
          query: {
            instId: row.id
          },
          params: {
            category: FLOW_CATEGORY.AZFK
          }
        },
        { path: "/flowCenter/applyDetail/:category", title: title + "详情" }
      );
    }
    return {
      activeName,
      dealTask,
      viewInfo,
      no
    };
  }
});
</script>

<style lang="scss" scoped></style>
