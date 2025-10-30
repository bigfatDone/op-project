<template>
  <el-dialog
    :visible.sync="visible"
    title="申请免费席位"
    width="500px"
    @close="handleClose"
  >
    <div class="tip-list">
      <p>• 欧派集团限时发放全额补贴免费账号，数量有限，先到先得！</p>
      <p>• 只需三步，邀你一起踏上高效愉悦的在线办公之旅。</p>
      <p>• 针对未使用或活跃度低的账号，欧派集团有权对其进行席位回收。</p>
    </div>

    <div class="step-container">
      <div class="step-item">
        <div class="step-title">申请免费席位</div>
        <div class="step-arrow">
          <span class="step-arrow-icon step-arrow-icon-color">></span>
          <span class="step-arrow-line step-arrow-line-color"></span>
        </div>
      </div>
      <div class="step-item">
        <div class="step-title">批量分配席位</div>
        <div class="step-arrow">
          <span class="step-arrow-icon">></span>
          <span class="step-arrow-line"></span>
        </div>
      </div>
      <div class="step-item">
        <div class="step-title">下载飞书开启高效协作</div>
        <div class="step-arrow">
          <span class="step-arrow-icon ">></span>
          <span class="step-arrow-line"></span>
        </div>
      </div>
    </div>

    <div class="agreement-container">
      <div class="agreement-checkbox">
        <el-checkbox v-model="form.agreement"></el-checkbox>
        <div class="agreement-text">
          我代表商场承诺：获得飞书平台使用资格后，将积极参与平台培训，推动团队使用，并在三个月内提供使用反馈报告。
        </div>
      </div>
      <div class="agreement-required" v-if="!form.agreement">请勾选</div>
    </div>

    <div slot="footer" class="dialog-footer">
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" @click="handleConfirm">确定</el-button>
    </div>
  </el-dialog>
</template>

<script>
import { defineComponent, ref } from "vue-demi";
import { Message } from "element-ui";
import fsSeat from "@/api/fsSeat";

export default defineComponent({
  props: {
    visible: Boolean,
    orgNo: String
  },
  emits: ["update:visible", "confirm"],
  setup(props, { emit }) {
    const form = ref({
      agreement: false
    });

    function handleClose() {
      form.value.agreement = false;
      emit("update:visible", false);
    }

    function handleConfirm() {
      if (!form.value.agreement) {
        Message.warning("请先勾选承诺内容");
        return;
      }

      fsSeat
        .initSeatApply({
          orgNo: props.orgNo
        })
        .then(res => {
          Message.success("申请免费席位成功");
          handleClose();
          emit("confirm", form.value);
        })
        .catch(err => {
          console.log(err);
        });
    }

    return {
      form,
      handleClose,
      handleConfirm
    };
  }
});
</script>

<style scoped lang="scss">
.tip-list {
  margin-bottom: 24px;

  p {
    margin: 8px 0;
    font-size: 14px;
    line-height: 1.5;
    color: #333;
  }
}

.step-container {
  display: flex;
  align-items: center;
  margin: 32px 0;
  padding: 0 20px;
}

.step-item {
  width: 150px;
  .step-title {
    color: #333;
    font-size: 14px;
  }

  .step-arrow {
    color: #999;
    margin-top: 5px;

    .step-arrow-icon {
      font-size: 14px;
      color: #999;
      padding-right: 5px;
    }
    .step-arrow-icon-color {
      color: #f08519;
    }
    .step-arrow-line {
      width: 80%;
      height: 1px;
      background-color: #999;
      display: inline-block;
      vertical-align: middle;
    }
    .step-arrow-line-color {
      background-color: #f08519;
    }
  }
}

.agreement-container {
  margin: 32px 0;
  position: relative;
}

.agreement-checkbox {
  display: flex;

  :deep(.el-checkbox__label) {
    white-space: normal;
  }
}

.agreement-text {
  font-size: 14px;
  line-height: 1.5;
  color: #333;
  padding-left: 9px;
  margin-top: -5px;
}

.agreement-required {
  position: absolute;
  left: 0;
  bottom: -20px;
  color: red;
  font-size: 12px;
}

.dialog-footer {
  text-align: center;
  margin-top: 15px;
}
</style>

