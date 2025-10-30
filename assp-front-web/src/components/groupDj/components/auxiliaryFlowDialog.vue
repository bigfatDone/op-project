<template>
  <el-dialog
    title="请选择辅助流程"
    :visible.sync="dialogVisible"
    width="30%"
    :center="true"
    top="30vh"
  >
    <div style="text-align: center">
      <el-button
        v-for="(item, index) in auxiliaryFlowList"
        :key="index"
        :type="activeBtn === index ? 'primary' : ''"
        @click="activeBtn = index"
        >{{ item.flowName }}</el-button
      >
    </div>
    <span slot="footer" class="dialog-footer">
      <el-button @click="handleStart">确认发起</el-button>
      <el-button type="primary" @click="handDjFlow">不发起提交点将单</el-button>
    </span>
  </el-dialog>
</template>

<script>
export default {
  name: "auxiliaryFlowDialog",
  data() {
    return {
      dialogVisible: false,
      auxiliaryFlowList: [],
      activeBtn: 0
    };
  },
  methods: {
    openDialog(data) {
      this.dialogVisible = true;
      this.auxiliaryFlowList = data;
    },
    handleStart() {
      const item = this.auxiliaryFlowList[this.activeBtn];
      this.$http
        .post(
          `${window.apiageway}/workflow/process/processDefinition/pageFindByCriteria`,
          { keyword: item.flowCode }
        )
        .then(result => {
          const res = result.data;
          if (res.status) {
            let queryOb = {};
            let user = JSON.parse(sessionStorage.getItem("currentUser"));
            queryOb["user"] = user;
            sessionStorage.setItem(
              "flowQueryOb",
              Base64.encode(JSON.stringify(queryOb))
            );
            window.open(
              `${window.location.origin}/flowStart/${item.flowCode}?flowKey=${item.flowCode}&instId=${res.data.records[0].id}`
            );
          }
        });
    },
    handDjFlow() {
      this.dialogVisible = false;
      this.$emit("handDjFlow");
    }
  }
};
</script>

<style scoped></style>
