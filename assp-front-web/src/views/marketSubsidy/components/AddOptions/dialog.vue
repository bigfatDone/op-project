<template>
  <el-dialog
    width="60%"
    title="添加选项"
    :visible="dialogVisible"
    destroy-on-close
    :close-on-click-modal="false"
    :before-close="handleClose"
  >
    <el-form
      :model="form"
      label-position="left"
      label-width="100px"
      ref="optionForm"
      @submit.native.prevent
    >
      <el-form-item
        :key="option.key"
        v-for="(option, index) in form.optionsList"
        :label="'选项值' + index"
        :prop="'optionsList.' + index + '.val'"
        :rules="optionRule"
      >
        <el-row :gutter="10">
          <el-col :span="18"
            ><el-input
              ref="optionInput"
              v-model="option.val"
              size="mini"
              @keydown.enter.native="addOption"
            ></el-input
          ></el-col>
          <el-col :span="4">
            <el-button size="mini" @click.prevent="removeOption(option, index)"
              >删除</el-button
            ></el-col
          >
        </el-row>
      </el-form-item>
    </el-form>
    <div style="text-align: center;">
      <el-button type="primary" @click="handleSubmit" size="mini"
        >确定</el-button
      >
      <el-button @click="addOption" size="mini">新增选项</el-button>
      <el-button @click="handleClose" type="danger" size="mini">取消</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  data() {
    return {
      dialogVisible: true,
      form: {
        optionsList: [
          {
            val: "",
            key: Date.now()
          }
        ]
      },
      optionRule: [
        {
          required: true,
          message: "选项不能为空",
          trigger: "blur"
        },
        {
          validator: (rule, value, callback) => {
            const valList = this.form.optionsList.filter(x => x.val === value);
            if (valList.length > 1) {
              callback(new Error("不可以输入重复的选项值"));
            } else {
              callback();
            }
          },
          trigger: "blur"
        }
      ]
    };
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    handleSubmit() {
      this.$refs.optionForm.validate(vaild => {
        if (vaild) {
          this.$emit("returnValue", this.form.optionsList);
          this.handleClose();
        }
      });
    },
    addOption() {
      this.form.optionsList.push({
        val: "",
        key: Date.now()
      });
      this.$nextTick(() => {
        const _length = this.$refs.optionInput.length;
        const lastInputDom = this.$refs.optionInput[_length - 1];
        lastInputDom.focus();
      });
    },
    removeOption(item, index) {
      this.form.optionsList.splice(index, 1);
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.optionInput[0].focus();
    });
  }
};
</script>
