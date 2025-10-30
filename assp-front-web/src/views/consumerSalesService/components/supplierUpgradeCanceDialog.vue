<!-- 取消派单弹窗 -->
<template>
  <div>
    <el-dialog
      title="取消派单"
      :visible.sync="visiable"
      @close="cloeseDialog"
      destroy-on-close
    >
      <el-form :model="params" ref="applySupportForm" :rules="rules">
        <el-form-item
          v-if="props.scCode === 'JDD'"
          label="取消原因"
          prop="reasonId"
        >
          <el-select
            clearable
            v-model="params.reasonId"
            placeholder="请选择取消原因"
          >
            <el-option label="订单信息有误" :value="41"></el-option>
            <el-option label="无师傅接单" :value="42"></el-option>
            <el-option label="联系不上师傅" :value="43"></el-option>
            <el-option label="客户已退货" :value="68"></el-option>
            <el-option label="客户自行安装" :value="69"></el-option>
            <el-option label="师傅原因退款" :value="70"></el-option>
            <el-option label="产品问题无法安装" :value="76"></el-option>
            <el-option label="环境原因无法安装" :value="77"></el-option>
            <el-option label="商家通知无需服务" :value="78"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item prop="msgContent">
          <el-input
            placeholder="请输入取消派单备注···"
            type="textarea"
            v-model="params.msgContent"
            maxlength="500"
            :rows="3"
            show-word-limit
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div>
        请线下与服务商沟通确认取消派单，避免后续对账有差异。<br />
        确认取消 {{ props.scName }} {{ props.scCode }} 的售后任务吗？<br />
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <el-button type="primary" @click="affirm">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import { useRouter } from "@/hooks/useVueApi";

export default defineComponent({
  props: {
    supplierUpgradeCanceDialogVisible: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
    },
    scName: {
      type: String,
      default: ""
    },
    scCode: {
      type: String,
      default: ""
    },
    serveDetalisGetData: {
      type: Function,
      default: null
    },
    processingRecordGetData: {
      type: Function,
      default: null
    }
  },
  setup(props, { emit }) {
    watch(
      () => props.supplierUpgradeCanceDialogVisible,
      (newVal, oldVal) => {
        visiable.value = newVal;
      }
    );
    const router = useRouter();
    let params = ref({
      id: props.orderId,
      msgContent: "",
      reasonId: ""
    });
    let count = ref(0);
    const cloeseDialog = () => {
      emit("update:supplierUpgradeCanceDialogVisible", false);
    };
    let applySupportForm = ref(null);
    let visiable = ref(false);
    const rules = {
      msgContent: [
        { required: true, message: "请输入取消派单备注", trigger: "blur" }
      ],
      reasonId: [
        { required: true, message: "请选择取消原因", trigger: "change" }
      ]
    };

    const affirm = () => {
      applySupportForm.value.validate(valid => {
        if (valid) {
          consumerSalesService
            .supplierUpgradeCancel(params.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                setTimeout(() => {
                  props.serveDetalisGetData();
                  props.processingRecordGetData();
                  Message.success("操作成功");
                }, 2000);
              } else {
                Message(res.data.message)
              }
            })
            .finally(() => {
              cloeseDialog();
            });
        }
      });
    };

    return {
      cloeseDialog,
      count,
      affirm,
      params,
      applySupportForm,
      rules,
      visiable,
      props
    };
  }
});
</script>

<style lang="scss" scoped></style>
