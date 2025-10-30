<template>
  <el-dialog
    :title="dialogTitle"
    :visible.sync="dialogVisible"
    :close-on-click-modal="false"
    width="600px"
    destroy-on-close
    @close="handleClose"
  >
    <div class="dialog-content">
      <p class="tip-text">{{ dialogTip }}</p>
      <p class="data-list">{{ formattedDataList }}</p>
      <el-input
        type="textarea"
        :placeholder="textareaPlaceholder"
        v-model="remark"
        :maxlength="200"
        show-word-limit
        :rows="4"
      />
    </div>

    <span slot="footer" class="dialog-footer">
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </span>
  </el-dialog>
</template>

<script>
import { ref, computed } from "vue-demi";
import { Message } from "element-ui";
import customerData from "@/api/customerData";
export default {
  setup(props, { emit }) {
    const dialogVisible = ref(false);
    const remark = ref("");
    const pageType = ref(0);
    const dataList = ref([]);

    const dialogTitle = computed(() => {
      if (dataList.value.length > 1)
        return pageType.value === 1 ? "批量开通" : "批量关闭";
      else return pageType.value === 1 ? "开通权限" : "关闭权限";
    });

    const dialogTip = computed(() => {
      return pageType.value === 1
        ? "是否将以下名单，都开通权限"
        : "是否将以下名单，都关闭权限";
    });

    const textareaPlaceholder = computed(() => {
      return pageType.value === 1 ? "请输入备注" : "请输入关闭原因";
    });

    const formattedDataList = computed(() => {
      console.log(dataList.value);
      return dataList.value
        .map(item => `${item.orgName}/${item.account}`)
        .join("，");
    });

    const handleConfirm = () => {
      if (pageType.value === 0 && !remark.value.trim()) {
        Message.warning("请输入关闭原因");
        return;
      }
      const params = {
        ids: dataList.value.map(item => item.id),
        remark: remark.value
      };
      const functionName =
        pageType.value === 1 ? "surveyDataRightsOpen" : "surveyDataRightsClose";
      customerData[functionName](params).then(res => {
        if (res.status == 200 && res.data.status) {
          Message.success("操作成功");
          emit("onRefresh", 1);
          dialogVisible.value = false;
        }
      });
    };

    const handleClose = () => {
      remark.value = "";
    };

    const open = (type, value) => {
      pageType.value = type;
      dataList.value = value;
      dialogVisible.value = true;
    };

    return {
      dialogVisible,
      dialogTitle,
      dialogTip,
      textareaPlaceholder,
      formattedDataList,
      remark,
      handleConfirm,
      handleClose,
      open
    };
  }
};
</script>

<style scoped>
.tip-text {
  margin-bottom: 16px;
  color: #606266;
}

.data-list {
  margin-bottom: 16px;
  color: #409eff;
  word-break: break-all;
}
</style>
