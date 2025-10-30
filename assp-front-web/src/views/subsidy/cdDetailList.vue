<template>
  <el-tabs v-model="activeName" @tab-click="handleTab">
    <el-tab-pane label="可报活动" name="activity" v-if="isEmbed">
      <cdActivityList @operate="operate" />
    </el-tab-pane>
    <el-tab-pane label="分销号码管理" name="first">
      <distributorsList
        :activityId="activityId"
        :activityName="activityName"
        :isEmbed="isEmbed"
        v-if="activeName == 'first'"
      />
    </el-tab-pane>
    <el-tab-pane label="客户填报明细" name="second">
      <distributorsDetail
        :activityId="activityId"
        :isEmbed="isEmbed"
        v-if="activeName == 'second'"
      />
    </el-tab-pane>
  </el-tabs>
</template>
<script>
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import distributorsList from "./components/distributorsList.vue";
import distributorsDetail from "./components/distributorsDetail.vue";
import cdActivityList from "./components/cdActivityList.vue";
export default defineComponent({
  components: {
    distributorsList,
    distributorsDetail,
    cdActivityList
  },
  setup(props) {
    const route = useRoute();
    const activeName = ref(null);
    const activityId = ref(null);
    const activityName = ref(null);
    const isEmbed = ref(false);

    const handleTab = () => {
      if (route.query.tab) activityId.value = null;
    };
    function operate(data) {
      activeName.value = data.activeName;
      activityId.value = data.activityId;
      activityName.value = data.activityName;
    }
    onMounted(() => {
      activityId.value = route.query.id;
      activityName.value = route.query.activityName;
      isEmbed.value = !!route.query.tab;
      activeName.value = route.query.tab || "first";
    });
    return {
      activeName,
      activityName,
      activityId,
      isEmbed,
      route,
      handleTab,
      operate
    };
  }
});
</script>
