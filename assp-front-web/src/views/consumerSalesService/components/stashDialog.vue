<template>
  <div>
    <el-dialog
      title="暂存记录"
      :visible.sync="dialogVisible"
      @close="cloeseDialog"
      destroy-on-close
      width="1200px"
    >
      <el-table :data="tableData" border>
        <el-table-column type="index" width="50" label="序号" align="center">
        </el-table-column>
        <el-table-column
          property="reason"
          label="暂存原因"
          align="center"
        ></el-table-column>
        <el-table-column label="暂存时间" width="200" align="center">
          <template slot-scope="scope">
            <span>{{ formatDate(scope.row.createDt) }}</span>
          </template>
        </el-table-column>
        <el-table-column
          property="creator"
          label="操作人"
          width="150"
          align="center"
        ></el-table-column>
      </el-table>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog" type="primary">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import utils from "@/utils.js";
export default defineComponent({
  props: {
    stashDialogVisible: {
      type: Boolean,
      default: false
    },
    installOrderId: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.stashDialogVisible,
      (newVal, oldVal) => {
        dialogVisible.value = newVal;
        if (newVal) {
          getData();
        }
      },
      {
        deep: true
      }
    );

    let replyParams = ref({
      installOrderId: ""
    });
    const replyForm = ref(null);
    let dialogVisible = ref(false);
    let tableData = ref([]);
    const cloeseDialog = () => {
      emit("update:stashDialogVisible", false);
    };
    const getData = () => {
      consumerSalesService
        .tempSaveRecord({ id: props.installOrderId })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            tableData.value = res.data.data;
          }
        })
        .finally(() => {});
    };
    const formatDate = value => {
      return utils.formatDate(value);
    };
    return {
      cloeseDialog,
      replyParams,
      getData,
      replyForm,
      dialogVisible,
      tableData,
      formatDate
    };
  }
});
</script>

<style lang="scss" scoped>
.hint {
  color: red;
  text-indent: 3em;
}
</style>
