<template>
  <div>
    <el-tabs v-model="activeName" @tab-click="handleClick">
      <el-tab-pane label="资料收集申请通知" name="first">
        <template v-if="activeName === 'first'">
          <signFilesDeliverList
            @handleViewApplyDetail="handleViewApplyDetail"
          ></signFilesDeliverList>
        </template>
      </el-tab-pane>
      <el-tab-pane label="我的申请记录" name="second">
        <template v-if="activeName === 'second'">
          <signFilesApplyDetailList
            ref="signFilesApplyDetailList"
            :detailId="detailId"
          ></signFilesApplyDetailList>
        </template>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script>
import { defineComponent, ref, nextTick, onMounted } from "vue-demi";
import signFilesDeliverList from "@/views/electronicSignature/eleSignFilesManage/signFilesDeliverList";
import signFilesApplyDetailList from "@/views/electronicSignature/eleSignFilesManage/signFilesApplyDetailList";
import { useRouter } from "@/hooks/useVueApi";

export default defineComponent({
  name: "marketSignFilesDeliverList",
  components: {
    signFilesDeliverList,
    signFilesApplyDetailList
  },
  setup(prop) {
    const router = useRouter();
    const activeName = ref("first");
    const signFilesApplyDetailList = ref("");
    const detailId = ref("");
    const handleClick = () => {
      localStorage.removeItem("signFilesApplyDetailListParams");
      localStorage.setItem("activeName", activeName.value);
      detailId.value = "";
    };
    const handleViewApplyDetail = data => {
      localStorage.removeItem("signFilesApplyDetailListParams");
      activeName.value = "second";
      detailId.value = data.id;
      localStorage.setItem("activeName", activeName.value);
    };
    onMounted(() => {
      if (localStorage.getItem("activeName")) {
        activeName.value = localStorage.getItem("activeName");
      }
    });
    return {
      activeName,
      signFilesApplyDetailList,
      detailId,
      handleClick,
      handleViewApplyDetail
    };
  }
});
</script>

<style scoped></style>
