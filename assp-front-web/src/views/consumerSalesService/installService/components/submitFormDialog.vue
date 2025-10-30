<template>
  <el-dialog
    :title="title"
    :visible.sync="visiable"
    @close="cloeseDialog"
    width="600px"
    append-to-body
  >
    <el-form>
      <ht-form-item label="取消原因" v-if="msgType === 4">
        <eip-select
          v-model="reasonVal"
          placeholder="请选择取消原因"
          :multiple="false"
          :filterable="false"
          :allowCreate="false"
          permission="b"
          :selectlist="reasonOptions"
        >
          <span slot="labeldesc">取消原因</span>
        </eip-select>
      </ht-form-item>
      <el-input
        type="textarea"
        :rows="4"
        :placeholder="placeholder"
        v-model="textVal"
        maxlength="200"
        show-word-limit
      />
      <div class="submitMsg" v-if="msgType === 1">
        若派单给外部服务商<span class="orangeText">匠多多JDD</span
        >，待师傅跟客户预约上门时间后，系统将自动从经销商K3账户扣款
        <span class="orangeText">{{ distributorOrderFee }}</span
        >元。
        <div style="margin-top: 20px;">是否继续进入扣款信息确认？</div>
      </div>
      <div class="submitMsg" v-if="msgType === 2">
        当前单据的所属商场状态=淘汰、拟淘汰，系统无法与其结算。请您线下结算。
      </div>
      <div class="submitMsg" v-if="msgType === 3">
        <div>
          <span style="color: #888">经销商需付金额(元)</span
          >{{
            distributorOrderFee == 0
              ? "为0，不涉及跟经销商结算。"
              : "小于0，系统不做付款给经销商。若您需要付款给经销商，请您另外走财务单付款。"
          }}
        </div>
        <div>
          确认指派给<span class="orangeText">匠多多JDD</span>进行服务吗？
        </div>
      </div>
      <div class="submitMsg" v-if="msgType === 4">
        <div>请线下与服务商沟通确认取消派单，避免后续对账有差异。</div>
        <div>
          确认取消
          <span class="orangeText">{{ supplierName }}</span>
          的售后任务吗？
        </div>
      </div>
      <div style="text-align: center">
        <el-button @click="cloeseDialog">取消</el-button>
        <el-button type="primary" @click="submit">
          确定
        </el-button>
      </div>
    </el-form>
  </el-dialog>
</template>
<script>
import { defineComponent, ref, onMounted, watch } from "@vue/composition-api";
import { Message, MessageBox, Notification } from "element-ui";
import UC from "@/api/uc";
import EipSelect from "@/components/eipControl/EipSelect.vue";
export default defineComponent({
  components: {
    EipSelect
  },
  props: {
    submitDialogVisible: {
      type: Boolean,
      default: false
    },
    handleType: {
      type: String,
      default: ""
    },
    distributorOrderFee: {
      type: String,
      default: ""
    },
    orgId: {
      type: String,
      default: ""
    },
    supplierName: {
      type: String,
      default: ""
    }
  },
  setup(props, { emit }) {
    let visiable = ref(false);
    let title = ref("");
    let placeholder = ref("");
    let msgType = ref(-1);
    let textVal = ref("");
    let reasonVal = ref("");
    const reasonOptions = ref([
      { key: "订单信息有误", value: "订单信息有误" },
      { key: "无师傅接单", value: "无师傅接单" },
      { key: "联系不上师傅", value: "联系不上师傅" },
      { key: "客户已退货", value: "客户已退货" },
      { key: "客户自行安装", value: "客户自行安装" },
      { key: "师傅原因退款", value: "师傅原因退款" },
      { key: "产品问题无法安装", value: "产品问题无法安装" },
      { key: "环境原因无法安装", value: "环境原因无法安装" },
      { key: "商家通知无需服务", value: "商家通知无需服务" }
    ]);
    const initData = () => {
      console.log(props);
      textVal.value = "";
      msgType.value = -1;
      if (props.handleType == "DISPATCH_ORDER") {
        title.value = "派单给外部服务商";
        placeholder.value = "请输入给外部服务商师傅的备注····";
        if (props.distributorOrderFee && props.distributorOrderFee > 0) {
          UC.getMarketRightInfo({
            id: props.orgId,
            belongMarketClassify: "",
            pageNo: 1,
            pageSize: 20
          }).then(res => {
            if (res.status && res.data.length) {
              const findData = res.data.find(item => {
                return item.forbiddenStatus == 0;
              });
              msgType.value = findData ? 1 : 2;
            } else {
              msgType.value = 2;
            }
          });
        } else {
          msgType.value = 3;
        }
      } else if (props.handleType == "CANCEL_ORDER") {
        title.value = "取消派单";
        placeholder.value = "请输入取消派单备注···";
        reasonVal.value = "";
        msgType.value = 4;
      }
    };
    watch(
      () => props.submitDialogVisible,
      (newVal, oldVal) => {
        if (newVal) {
          initData();
        }
        visiable.value = newVal;
      },
      {
        deep: true
      }
    );
    const cloeseDialog = () => {
      emit("update:submitDialogVisible", false);
    };
    const submit = () => {
      if (msgType.value === 4 && !reasonVal.value) {
        Message.warning("请选择取消原因!");
        return;
      }
      emit("submitForm", {
        handleType: props.handleType,
        reasonVal: reasonVal.value,
        textVal: textVal.value,
        msgType: msgType.value,
        scCode: 'JDD'
      });
      cloeseDialog();
    };
    return {
      cloeseDialog,
      submit,
      visiable,
      title,
      placeholder,
      msgType,
      textVal,
      reasonVal,
      reasonOptions
    };
  }
});
</script>
<style lang="scss" scoped>
.submitMsg {
  padding: 10px 20px 20px 20px;
  color: #333;
  .orangeText {
    color: rgba(245, 154, 35, 1);
  }
}
</style>
