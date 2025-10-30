<template>
  <el-dialog
    width="60%"
    title="最终确认bpm费用信息"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <div class="bpm-msg-confirm-tips">用于经销商K3结算，请认真核对！</div>
    <el-form label-position="right" label-width="180px" ref="optionForm">
      <el-row
        v-for="(form, index) in bpmList"
        :key="index"
        class="bpm-msg-confirm-row"
        v-show="showBpm(form)"
      >
        <el-row class="bpm-msg-confirm-row-index">
          <el-col :span="24"> 序号：{{ index + 1 }}</el-col>
        </el-row>
        <template v-if="businessTypeCode == '11'">
          <el-col :span="24">
            <div class="bpm-msg-confirm-tyjt">
              提示:
              通用补贴(集团)K3客户，承担部门组织、收益承担部门有多个，请返回表单再次确认!
            </div>
          </el-col>
        </template>
        <template v-else-if="businessTypeCode == '12'">
          <el-col :span="24">
            <div class="bpm-msg-confirm-tyjt">
              提示:
              通用补贴(经销商)承担部门组织、收益承担部门有多个，请返回表单再次确认!
            </div>
          </el-col>
          <el-col :span="12">
            <el-form-item label="K3客户编码:">
              <span>{{ form.k3Code }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="k3客户名称:">
              <span>{{ form.k3Name }}</span>
            </el-form-item>
          </el-col>
        </template>
        <template v-else>
          <el-col :span="12">
            <el-form-item label="K3客户编码:">
              <span>{{ form.k3Code }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="k3客户名称:">
              <span>{{ form.k3Name }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="承担部门组织编码:">
              <span>{{ form.profitOrgCode }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="承担部门组织名称:">
              <span>{{ form.profitOrgName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收益承担部门编码:">
              <span>{{ form.profitDepartCode }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="收益承担部门名称:">
              <span>{{ form.profitDepartName }}</span>
            </el-form-item>
          </el-col>
        </template>
        <el-col :span="12">
          <el-form-item label="经办人（工号）:">
            <span>{{ form.applyPersonNo }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办人（姓名）:">
            <span>{{ form.applyPersonName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办部门名称:">
            <span>{{ form.applyDeptName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办部门编码:">
            <span>{{ form.applyDeptCode }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否当年承担:">
            <span>{{ form.specialBear == "1" ? "是" : "否" }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="费用物料编码:">
            <span>{{ form.materielCode }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="费用物料名称:">
            <span>{{ form.materielName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="实际补贴金额:">
            <template #label>
              <div>
                实际补贴金额:
              </div>
            </template>
            <span style="color: red;">{{ form.amountMoney }}</span>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">返回</el-button>
      <el-button
        type="primary"
        @click="handleSubmit"
        size="mini"
        :disabled="isDisabled"
        >无误，提交</el-button
      >
      <span class="bpm-msg-tips" v-if="isDisabled">
        补贴金额为0或为空，不可提交！
      </span>
    </div>
  </el-dialog>
</template>
<script>
export default {
  props: ["bpmList", "businessTypeCode"],
  data() {
    return {
      dialogVisible: true,
      isDisabled: false
    };
  },
  created() {
    this.isDisabled =
      this.businessTypeCode === "9" &&
      this.bpmList.every(item => {
        return Number(item.amountMoney) == 0;
      });
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close", false);
    },
    handleSubmit() {
      this.$emit("returnValue", true);
      this.handleClose();
    },
    showBpm(form) {
      let status = true;
      if (this.businessTypeCode === "9") {
        // 装修/样品补贴 补贴金额为0隐藏
        status = Number(form.amountMoney) != 0;
      }
      return status;
    }
  }
};
</script>
<style lang="postcss">
.bpm-msg-confirm-tips {
  color: black;
  font-size: 16px;
  font-weight: 600;
}
.bpm-msg-confirm-row {
  border: 1px solid #ccc;
  border-radius: 10px;
  margin: 10px;
}
.bpm-msg-confirm-row-index {
  margin: 5px;
  padding: 6px 8px;
  background-color: rgb(239, 239, 239);
  margin-bottom: 8px;
  font-weight: bold;
}
.bpm-msg-confirm-tyjt {
  padding: 10px 25px;
  color: black;
}
.bpm-msg-tips {
  padding-left: 5px;
  color: red;
}
</style>
