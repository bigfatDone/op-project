<template>
  <el-dialog
    width="30%"
    title="添加历年工作/经商信息"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      label-position="right"
      label-width="130px"
      ref="form"
      style="padding-right: 50px;"
    >
      <el-form-item
        label="公司所在城市"
        prop="city"
        v-if="isGetField('city', 'visible')"
        :rules="{
          required: isGetField('city', 'required'),
          message: '请输入',
          trigger: ['blur', 'change']
        }"
      >
        <el-input v-model="form.city" maxlength="100"> </el-input>
      </el-form-item>
      <el-form-item
        label="公司经营规模"
        prop="scale"
        v-if="isGetField('scale', 'visible')"
        :rules="{
          required: isGetField('scale', 'required'),
          message: '请输入',
          trigger: ['blur', 'change']
        }"
      >
        <el-input v-model="form.scale" maxlength="100"> </el-input>
      </el-form-item>
      <el-form-item
        label="开始时间"
        prop="startDate"
        v-if="isGetField('startDate', 'visible')"
        :rules="{
          required: isGetField('startDate', 'required'),
          validator: this.startDate,
          trigger: ['blur', 'change']
        }"
      >
        <el-date-picker
          v-model="form.startDate"
          type="date"
          placeholder="选择日期"
          format="yyyy-MM-dd"
          :picker-options="pickerOptions"
          value-format="yyyy-MM-dd HH:mm:ss"
        ></el-date-picker>
      </el-form-item>
      <el-form-item
        label="结束时间"
        prop="endDate"
        v-if="isGetField('endDate', 'visible')"
        :rules="{
          required: isGetField('endDate', 'required'),
          validator: this.endDate,
          trigger: ['blur', 'change']
        }"
      >
        <el-date-picker
          v-model="form.endDate"
          type="date"
          placeholder="选择日期"
          format="yyyy-MM-dd"
          :picker-options="pickerOptions"
          value-format="yyyy-MM-dd HH:mm:ss"
        ></el-date-picker>
      </el-form-item>
      <el-form-item
        label="任职岗位"
        prop="position"
        v-if="isGetField('position', 'visible')"
        :rules="{
          required: isGetField('position', 'required'),
          message: '请输入',
          trigger: ['blur', 'change']
        }"
      >
        <el-input v-model="form.position" maxlength="50"> </el-input>
      </el-form-item>
      <el-form-item
        label="管理人数"
        prop="numberOfPeopleManaged"
        v-if="isGetField('numberOfPeopleManaged', 'visible')"
        :rules="{
          required: isGetField('numberOfPeopleManaged', 'required'),
          message: '请输入',
          trigger: ['blur', 'change']
        }"
      >
        <el-input-number
          v-model.number="form.numberOfPeopleManaged"
          :max="999999999"
          :min="1"
          :precision="0"
        ></el-input-number>
      </el-form-item>
      <el-form-item
        label="工作内容"
        prop="jobDescription"
        v-if="isGetField('jobDescription', 'visible')"
        :rules="{
          required: isGetField('jobDescription', 'required'),
          message: '请输入',
          trigger: ['blur', 'change']
        }"
      >
        <el-input v-model="form.jobDescription" maxlength="300"> </el-input>
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button @click="handleClose" size="mini">取消</el-button>
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确认</el-button
      >
    </div>
  </el-dialog>
</template>
<script>
import moment from "moment"; //日期格式化插件
export default {
  props: {
    row: {
      type: Object,
      default: () => {}
    },
    permissionMap: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        city: "",
        scale: "",
        startDate: "",
        endDate: "",
        yearsOfService: 0,
        position: "",
        numberOfPeopleManaged: "",
        jobDescription: ""
      },
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        }
      },
      rules: {
        city: [
          { required: true, message: "请输入公司所在城市", trigger: "blur" }
        ],
        scale: [
          { required: true, message: "请输入公司经营规模", trigger: "blur" }
        ],
        position: [
          { required: true, message: "请输入任职岗位", trigger: "blur" }
        ],
        startDate: [
          {
            required: true,
            validator: this.startDate,
            trigger: ["blur", "change"]
          }
        ],
        endDate: [
          {
            required: true,
            validator: this.endDate,
            trigger: ["blur", "change"]
          }
        ]
      }
    };
  },
  methods: {
    isGetField(fieldKey, type = "visible") {
      const config = this.permissionMap[`workBusinessHis.${fieldKey}`];
      if (type === "required") {
        return config.required === true;
      }
      return config && config.permission && config.permission.FORM === "w";
    },
    startDate(rule, value, callback) {
      if (!value) {
        callback(new Error("起始日期不能为空！"));
      } else {
        // 如果结束日期没选，cb
        if (!this.form.endDate) {
          callback();
        } else {
          // 结束日期有，进行判断
          if (this.compareDate(value, this.form.endDate)) {
            // 如果起始在结束之前
            callback();
          } else {
            callback(new Error("起始日期不能在结束日期之后，请重新选择"));
          }
        }
      }
    },
    endDate(rule, value, callback) {
      if (!value) {
        callback(new Error("结束日期不能为空！"));
      } else {
        if (!this.form.startDate) {
          callback();
        } else {
          // 起始日期有
          if (this.compareDate(this.form.startDate, value)) {
            callback();
          } else {
            callback(new Error("结束日期不能在起始日期之前，请重新选择"));
          }
        }
      }
    },
    compareDate(start, end) {
      return new Date(end).getTime() > new Date(start).getTime();
    },
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.form.yearsOfService = this.getYears(
            this.form.startDate,
            this.form.endDate
          );
          console.log(this.form);
          this.$emit("returnValue", this.form);
          this.handleClose();
        }
      });
    },
    getYears(startDate, endDate) {
      const duration = moment(endDate).diff(startDate, "days");
      return (duration / 365).toFixed(1);
    }
  },
  created() {
    this.form = { ...this.row };
  }
};
</script>

<style lang="scss" scoped>
.tips {
  padding: 0px 10px 10px 5px;
}
::v-deep .el-form-item--small.el-form-item {
  margin-bottom: 18px;
}
</style>
