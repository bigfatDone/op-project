<template>
  <van-popup
    v-model="dialogVisible"
    position="bottom"
    :style="{ height: '300px' }"
    class="chexiaoPopup"
  >
    <van-form>
      <van-field name="projectName" label="点将单">
        <template #input>
          {{ projectName }}
        </template>
      </van-field>
      <van-field
        readonly
        clickable
        name="picker"
        :value="endReason"
        label="撤销原因"
        placeholder="点击撤销原因"
        @click="showPicker = true"
      />
      <van-popup v-model="showPicker" position="bottom">
        <van-picker
          show-toolbar
          :columns="reasonList"
          @confirm="onConfirm"
          @cancel="showPicker = false"
        />
      </van-popup>
      <van-field
        v-model="form.endReason"
        v-if="endReason == '其他'"
        rows="2"
        autosize
        label="其他"
        type="textarea"
        maxlength="200"
        placeholder="请输入撤销审批说明"
        show-word-limit
      />
    </van-form>
    <div class="tips">
      温馨提示：撤销操作次数过多，将影响后续点将安排！
    </div>
    <div class="dialog-footer" style="text-align: center">
      <van-button class="chexiaoBtn" @click="submitForm">继续撤销</van-button>
    </div>
  </van-popup>
</template>
<script>
import Vue from "vue";
import req from "@/request.js";
import { Field, Picker } from "vant";
Vue.use(Field);
Vue.use(Picker);

export default {
  data() {
    return {
      showPicker: false,
      dialogVisible: false,
      projectName: "",
      endReason: "",
      form: {
        taskId: "",
        endReason: "",
        endType: "revoker",
        messageType: "inner"
      },
      reasonList: [
        "点将人员个人身体状况无法点将",
        "点将人员个人请假休息无法点将",
        "点将人员已被安排区域联动或公司项目临时抽调无法点将",
        "点将人员无理由无故拒单",
        "营销中心干预无法点将该老师",
        "经销商点将日期或点将类型有误",
        "其他"
      ]
    };
  },
  methods: {
    openPage(data) {
      this.projectName = data.SUBJECT_;
      this.endReason = "";
      this.form.taskId = data.bpmTaskId;
      this.form.endReason = "";
      this.dialogVisible = true;
    },
    dialogCancel() {
      this.dialogVisible = false;
    },
    onConfirm(value) {
      this.endReason = value;
      this.showPicker = false;
    },
    submitForm() {
      let warningText = "请填写撤销原因!";
      if (this.endReason && this.endReason != "其他") {
        warningText = "请选择撤销原因!";
        this.form.endReason = this.endReason;
      }
      if (!this.form.endReason.replace(/\s*/g, "")) {
        this.$message.warning(warningText);
        return;
      }
      this.$loading({ fullscreen: true });
      req
        .post(
          req.getContext().bpmRunTime + "/runtime/instance/v1/doEndProcess",
          this.form
        )
        .then(res => {
          if (res && res.data && res.data.state) {
            this.$toast("撤销点将单成功！");
            this.$emit("onRefresh");
            this.dialogCancel();
          }
        })
        .finally(() => {
          this.$loading().close();
        });
    }
  }
};
</script>
<style lang="scss" scoped>
.tips {
  color: gray;
  margin: 15px 0 10px;
  text-align: center;
}
.chexiaoPopup {
  padding: 25px 0;
  .chexiaoBtn {
    height: 34px;
    background-color: #ff7f26;
    color: #fff;
    border-radius: 4px;
    margin-top: 10px;
  }
  ::v-deep .van-picker__columns .van-picker-column__item {
    font-size: 14px;
  }
}
</style>
