<template>
  <el-dialog
    width="30%"
    title="添加跟进计划"
    :visible.sync="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="() => handleClose(false)"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="130px"
      ref="form"
      style="padding-right: 50px;"
    >
      <el-form-item
        label="跟进日期"
        style="padding-bottom: 10px;"
        prop="followDt"
        v-if="isGetField('followDt', 'visible')"
        :rules="{
          required: isGetField('followDt', 'required'),
          message: '请选择',
          trigger: ['blur', 'change']
        }"
      >
        <el-date-picker
          v-model="form.followDt"
          type="date"
          format="yyyy-MM-dd"
          value-format="yyyy-MM-dd HH:mm:ss"
        ></el-date-picker>
      </el-form-item>
      <el-form-item
        label="跟进形式"
        style="padding-bottom: 10px;"
        prop="type"
        v-if="isGetField('type', 'visible')"
        :rules="{
          required: isGetField('type', 'required'),
          message: '请选择',
          trigger: ['blur', 'change']
        }"
      >
        <el-select
          v-model="form.type"
          placeholder="请选择"
          clearable
          filterable
        >
          <el-option
            v-for="item in followType"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>
      </el-form-item>
      <el-form-item
        label="跟进情况描述"
        style="padding-bottom: 10px;"
        prop="situationDesc"
        v-if="isGetField('situationDesc', 'visible')"
        :rules="{
          required: isGetField('situationDesc', 'required'),
          message: '请输入',
          trigger: ['blur', 'change']
        }"
      >
        <el-input v-model="form.situationDesc" type="textarea" maxlength="1000">
        </el-input>
      </el-form-item>
      <el-form-item
        label="下一步计划"
        style="padding-bottom: 10px;"
        prop="nextStep"
        v-if="isGetField('nextStep', 'visible')"
        :rules="{
          required: isGetField('nextStep', 'required'),
          message: '请输入',
          trigger: ['blur', 'change']
        }"
      >
        <el-input v-model="form.nextStep" type="textarea" maxlength="1000">
        </el-input>
      </el-form-item>
      <el-form-item
        label="下一步跟进计划提醒"
        style="padding-bottom: 10px;"
        prop="nextStepRemindDt"
        v-if="isGetField('nextStepRemindDt', 'visible')"
        :rules="{
          required: isGetField('nextStepRemindDt', 'required'),
          message: '请选择',
          trigger: ['blur', 'change']
        }"
      >
        <el-date-picker
          v-model="form.nextStepRemindDt"
          type="datetime"
          format="yyyy-MM-dd"
          value-format="yyyy-MM-dd HH:mm:ss"
        ></el-date-picker>
      </el-form-item>
      <el-form-item
        label="跟进人姓名"
        style="padding-bottom: 10px;"
        prop="followPersonName"
      >
        <el-input v-model="form.followPersonName" disabled> </el-input>
      </el-form-item>
      <el-form-item
        label="跟进人工号"
        style="padding-bottom: 10px;"
        prop="followPersonNo"
      >
        <el-input v-model="form.followPersonNo" disabled> </el-input>
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button type="primary" size="mini" @click="handleSubmit(false)"
        >确定</el-button
      >
      <el-button type="primary" @click="handleSubmit(true)" size="mini"
        >继续添加</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import moment from "moment"; //日期格式化插件
import { followType } from "../../constract/dic";
export default {
  data() {
    return {
      dialogVisible: false,
      permissionMap: {},
      form: {
        followDt: null,
        type: "",
        situationDesc: "",
        nextStep: "",
        nextStepRemindDt: null,
        followPersonName: "",
        followPersonNo: ""
      },
      followType
    };
  },
  methods: {
    showDialog(params) {
      this.permissionMap = params.permissionMap;
      this.dialogVisible = true;
      this.form.followPersonName = this.$currentUser.currentUser().fullname;
      this.form.followPersonNo = this.$currentUser.currentUser().account;
    },
    isGetField(fieldKey, type = "visible") {
      const config = this.permissionMap[`followRecordInfoList.${fieldKey}`];
      if (type === "required") {
        return config.required === true;
      }
      return config && config.permission && config.permission.FORM === "w";
    },
    handleClose(isReset = false) {
      Object.keys(this.form).forEach(key => {
        if (!["followPersonName", "followPersonNo"].includes(key))
          this.form[key] = "";
        if (key == "nextStepRemindDt") this.form[key] = null;
      });
      if (!isReset) {
        this.dialogVisible = false;
      }
    },
    handleSubmit(isContinue = false) {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.form.addTime = moment().format("YYYY-MM-DD HH:mm:ss");
          console.log(this.form);
          this.$emit("handleRecordEmit", this.form);
          this.$message.success("跟进记录添加成功");
          this.handleClose(isContinue);
        }
      });
    }
  }
};
</script>

<style lang="scss" scoped></style>
