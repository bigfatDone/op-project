<template>
  <el-dialog
    width="60%"
    title="添加字段"
    :visible="dialogVisible"
    destroy-on-close
    :before-close="handleClose"
  >
    <p class="tips">温馨提示：自定义字段最多可添加{{ limit }}个</p>
    <el-form
      :model="formFiled"
      :rules="rules"
      ref="formFiled"
      label-width="120px"
      class="demo-formFiled"
    >
      <el-form-item label="字段名称" prop="desc">
        <el-input
          v-model="formFiled.desc"
          @change="onDescChange"
          maxlength="10"
          show-word-limit
        ></el-input>
      </el-form-item>
      <el-form-item label="字段编码" prop="name">
        <el-input v-model="formFiled.name" disabled></el-input>
      </el-form-item>
      <el-row>
        <el-col :span="12">
          <el-form-item label="控件类型" prop="ctrlType" required>
            <el-select
              v-model="formFiled.ctrlType"
              placeholder="请选择控件类型"
            >
              <el-option
                v-for="(item, itemIndex) in controlType"
                :key="itemIndex"
                :label="item.desc"
                :value="item.ctrlType"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
        <!-- <el-col :span="12">
          <el-form-item label="是否必填" prop="isRequired" required>
            <el-select
              v-model="formFiled.isRequired"
              placeholder="请选择是否必填"
            >
              <el-option label="是" :value="1"></el-option>
              <el-option label="否" :value="0"></el-option>
            </el-select>
          </el-form-item>
        </el-col> -->
      </el-row>

      <el-form-item label="填写说明" prop="placeholder">
        <el-input
          v-model="formFiled.placeholder"
          maxlength="50"
          show-word-limit
          placeholder="请输入内容"
        ></el-input>
      </el-form-item>
      <el-form-item label="提示信息" prop="tip">
        <el-input
          v-model="formFiled.tip"
          maxlength="50"
          type="textarea"
          :rows="3"
          show-word-limit
          placeholder="请输入内容"
        ></el-input>
      </el-form-item>
      <el-form-item
        label="输入字数"
        prop="maxLength"
        v-if="formFiled.maxLength"
      >
        <!-- <el-input v-model.number="formFiled.maxLength"></el-input> -->
        {{ formFiled.maxLength }}
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="submitForm('formFiled')"
          >确定</el-button
        >
        <el-button @click="handleClose">取消</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>
<script>
import utils from "@/utils.js";
import { LIMIT_LENGTH } from "./constact";
import { basicComponents } from "@/components/form/controlsConfig";
import pyfl from "pyfl";

export default {
  name: "AddFormField",
  props: ["data", "formBizTableName"],
  data() {
    return {
      dialogVisible: true,
      basicComponents: basicComponents,
      formFiled: {
        desc: "",
        name: "",
        group: "",
        ctrlType: "",
        isRequired: "",
        placeholder: "",
        maxLength: "",
        tip: ""
      },
      rules: {
        desc: [{ required: true, message: "请填写字段名称", trigger: "blur" }],
        group: [{ required: true, message: "请选择默认分组", trigger: "blur" }],
        ctrlType: [
          { required: true, message: "请选择控件类型", trigger: "change" }
        ],
        // isRequired: [
        //   { required: true, message: "请选择是否必填", trigger: "change" }
        // ],
        maxLength: [{ type: "number", message: "字数限制必须为数字值" }]
      }
    };
  },
  watch: {
    "formFiled.ctrlType"(val) {
      const maxObj = {
        textarea: 500,
        input: 20
      };
      this.formFiled.maxLength = maxObj[val] ? maxObj[val] : null;
    }
  },
  computed: {
    controlType() {
      const selectList = basicComponents.filter(_ => {
        return [
          "textarea",
          "input"
          // "number",
          // "select",
          // "date",
          // "attachment"
        ].includes(_.ctrlType);
      });
      return selectList;
    },
    limit() {
      return LIMIT_LENGTH;
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false;
      this.$emit("close");
    },
    onDescChange(val) {
      // this.formFiled.name = pyfl(val);
      if (
        this.data.entityField &&
        this.data.entityField.length >= LIMIT_LENGTH
      ) {
        return;
      }
      const name = pyfl(val);
      const index =
        (this.data.entityField && this.data.entityField.length + 1) || 1;
      this.formFiled.name = "X" + name + index;
    },
    submitForm(formName) {
      this.$refs[formName].validate(valid => {
        if (valid) {
          let fieldData = utils.deepClone(
            this.basicComponents.filter(_ => {
              return _.ctrlType === this.formFiled.ctrlType;
            })[0]
          );
          fieldData.desc = this.formFiled.desc;
          fieldData.name = this.formFiled.name;
          fieldData.placeholder = this.formFiled.placeholder;
          fieldData.options.placeholder = this.formFiled.placeholder;
          fieldData.options.tip = this.formFiled.tip;
          fieldData.permissionPath = fieldData.target = fieldData.fieldPath = `${this.formBizTableName}.${this.formFiled.name}`;
          fieldData.boDefAlias = fieldData.tableName = this.formBizTableName;
          fieldData.title = this.formFiled.desc;
          // FIXME: 由于是先新建表单，这里一开始是没有boAttrId的
          // fieldData.boAttrId = "";
          fieldData.key =
            Date.parse(new Date()) + "_" + Math.ceil(Math.random() * 99999);

          // if (this.formFiled.isRequired) {
          //   fieldData.options.validateList.push({
          //     key: "required",
          //     name: "必填 "
          //   });
          // }
          if (this.formFiled.maxLength) {
            fieldData.options.validate =
              "'max:" + this.formFiled.maxLength + "'";
            fieldData.options.validateList.push({
              key: "max",
              name: "最大文本长度 ",
              inputType: "input",
              isInput: true,
              value: this.formFiled.maxLength + ""
            });
          }
          let entityFieldData = {
            name: this.formFiled.name,
            description: this.formFiled.desc,
            dataType:
              this.formFiled.ctrlType === "attachment" ? "TEXT" : "VARCHAR",
            length: this.formFiled.maxLength || 255,
            // group: this.formFiled.group,
            dataNotNull: this.formFiled.isRequired ? "Y" : "N"
          };
          this.$emit("returnValue", {
            fieldData,
            entityFieldData
          });
          this.handleClose();
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    }
  }
};
</script>

<style lang="stylus" scoped>
.tips {
  text-align: center;
  color: grey;
}
</style>
