<template>
  <div>
    <el-dialog
      title="集团升级通道"
      :visible.sync="visiable"
      @close="cloeseDialog"
      v-loading="loading"
    >
      <el-form :model="form" ref="applySupportGroupForm" :rules="rules">
        <h3>投诉将提交至对应部门领导！</h3>
        <el-form-item label="产品类型" prop="productType">
          <el-select
            v-model="form.productType"
            style="width:100%;"
            placeholder="产品类型"
            clearable
          >
            <el-option label="集成家居" value="YIGUI"></el-option>
            <el-option label="橱柜" value="CHUGUI"></el-option>
            <el-option label="木门" value="MUMEN"></el-option>
            <el-option label="卫浴" value="WEIYU"></el-option>
            <el-option label="门板" value="MENBAN"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="说明原因或希望如何解决" prop="msgContent">
          <el-input
            type="textarea"
            maxlength="300"
            :rows="3"
            show-word-limit
            v-model="form.msgContent"
          >
          </el-input>
        </el-form-item>
        <el-form-item class="contentWrap" label="申请附件：">
          <span>(最多10个附件)</span>
          <op-file-upload
            v-model="form.attachmentJson"
            size="mini"
            business-type="Public"
            sysPlatForm="ASSP"
            businessType="Public"
          ></op-file-upload>
        </el-form-item>
      </el-form>
      <div>
        您可在【关联流程】tab中查询处理进度~
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="upgradeChannel">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";

export default defineComponent({
  props: {
    upgradeChannelGroupDialogVisible: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
    },
    correlationFlowGetData: {
      type: Function,
      default: null
    },
    serveDetalisGetData: {
      type: Function,
      default: null
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.upgradeChannelGroupDialogVisible,
      (newVal, oldVal) => {
        visiable.value = newVal;
      }
    );
    const cloeseDialog = () => {
      emit("update:upgradeChannelGroupDialogVisible", false);
    };
    let form = ref({ attachmentJson: [], msgContent: "", productType: "" });
    const applySupportGroupForm = ref(null);
    let visiable = ref(false);
    const rules = {
      msgContent: [
        { required: true, message: "请输入希望如何解决", trigger: "blur" },
        {
          type: "string",
          min: 30,
          message: "最少输入30个字"
        }
      ],
      productType: [
        { required: true, message: "请选择产品类型", trigger: "blur" }
      ]
    };
    let loading = ref(false);
    const upgradeChannel = () => {
      applySupportGroupForm.value.validate(valid => {
        if (valid) {
          loading.value = true;
          let params = {
            orderId: props.orderId,
            msgContent: form.value.msgContent,
            attachmentJson: JSON.stringify(form.value.attachmentJson),
            productType: form.value.productType
          };
          consumerSalesService
            .upgradeChannel(params)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                setTimeout(() => {
                  Message.success("操作成功");
                  props.serveDetalisGetData();
                  props.correlationFlowGetData();
                  loading.value = false;
                  cloeseDialog();
                }, 2000);
              }
            })
            .finally(() => {});
        }
      });
    };
    onMounted(val => {
      let userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
      let moment = require("moment");
      let noewTime = moment().format("YYYY-MM-DD HH:mm:ss");
      form.value.msgContent = noewTime + "   " + userInfo.fullname + ":";
    });
    return {
      cloeseDialog,
      form,
      upgradeChannel,
      applySupportGroupForm,
      rules,
      visiable,
      loading
    };
  }
});
</script>

<style lang="scss" scoped></style>
