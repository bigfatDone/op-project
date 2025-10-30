<template>
  <wd-message-box selector="wd-message-box-slot" use-slot>
    <wd-textarea
      v-model="customerDemands"
      maxlength="240"
      show-word-limit
      placeholder="请输入投诉原因或者希望如何解决..."
    />
    <view class="warning-message">
      投诉后，欧派集团总部人员将介入处理，是否确认继续投诉？
    </view>
  </wd-message-box>
  <show-work-time-dialog
    v-model:show="showWorkTimeDialog"
    :show-cancel-button="true"
    cancel-text="继续投诉"
    confirm-text="取消"
    @cancel="complaint"
    @confirm="oncancelWorkTime"
  />
  <wd-toast />
</template>

<script setup>
import {ref} from "vue";
import {__POST} from "../service/request";
import ShowWorkTimeDialog from "./ShowWorkTimeDialog.vue";
import {checkWorkTime} from "../utils/tool";
import {useMessage, useToast} from "wot-design-uni";

const message = useMessage('wd-message-box-slot')
const toast = useToast()
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  orderId: {
    type: String,
    default: ''
  },

})
const customerDemands = ref('')
const emits = defineEmits(['update:show', 'confirm', 'refresh'])

function prompt() {
  message
    .confirm({
      title: props.title,
      cancelButtonText: "确定",
      confirmButtonText: "取消"
    })
    .then(() => oncancel())
    .catch(() => onconfirm())
}
const onopen = () => {
  customerDemands.value = ''
}
const onclose = () => {
  emits('update:show', false)
}
const oncancel = () => {
  emits('update:show', false)
  onopen()
}
const onconfirm = async () => {
  if (!props.orderId) return toast.show("订单信息异常！")
  if (!customerDemands.value) return toast.show("请输入您要反馈的内容！")
  emits('update:show', false)
  if(!await checkWorkTime()) {
    showWorkTimeDialog.value = true
  } else {
    await complaint()
  }
}

// 升级投诉
async function complaint() {
  toast.show('正在提交！')
  const {status, message} = await __POST('/consumerservice/order/workOrder/complaint', {
    orderId: props.orderId,
    customerDemands: customerDemands.value,
    complaintType: 'C_UPGRADE',
  }).finally(() => {
    uni.hideLoading()
    onopen()
  });
  if (!status) {
    emits('update:show', false)
    return toast.show(message || "订单信息异常~")
  }
  toast.show("我们已收到您的投诉，请耐心等候处理~")
  emits('refresh', true)
}

const showWorkTimeDialog = ref(false)
function oncancelWorkTime() {
  showWorkTimeDialog.value = false
}

defineExpose({
  prompt
})
</script>

<style scoped>
.slot-content{
  width: 100%;
}
.warning-message{
  padding-top: 14px;
  font-size: 12px;
  color: #666666;
  line-height: 18px;
  margin-top: 10px;
}
:deep(.wd-textarea) {
  border: solid 1px #ededed;
  border-radius: 8px;
  overflow: hidden;
}
:deep(.wd-textarea__suffix){
  width: 70px;
}
:deep(.wd-textarea) {
  height: 140px;
}
:deep(.wd-textarea__suffix) {
  height: 140px;
}
:deep(.wd-message-box__container) {
  width: 320px;
}
</style>
