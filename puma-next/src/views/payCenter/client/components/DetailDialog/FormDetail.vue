<script lang="ts" setup>
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { usePayCenterClientForm, usePayCenterClientPermission } from '../../composables/index'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

// 表单字段
const { formRef, formData, notifyWayOptions, handleSave, handleCreate, setDetailData } = usePayCenterClientForm()
const { permission, rules } = usePayCenterClientPermission(formData)

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  return valid
}

defineExpose({
  handleSubmit,
  setDetailData,
})
// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-scrollbar>
    <el-form ref="formRef" class="overflow-x-hidden" :disabled="!editable" label-width="auto" :model="formData" :rules="rules" status-icon>
      <el-row :gutter="20">
        <op-form-item-wrap label="应用名称" :lg="24" :md="24" :permission="permission.serviceName" prop="serviceName" :xl="12">
          <el-input v-model="formData.serviceName" clearable placeholder="请输入应用名称" />
        </op-form-item-wrap>
        <op-form-item-wrap label="通信加密秘钥" :lg="24" :md="24" :permission="permission.secret" prop="secret" :xl="12">
          <el-input v-model="formData.secret" clearable placeholder="请输入通信加密秘钥" />
        </op-form-item-wrap>
        <op-form-item-wrap label="通知方式" :lg="24" :md="24" :permission="permission.notifyWay" prop="notifyWay" :xl="12">
          <el-select v-model="formData.notifyWay" clearable placeholder="请选择通知方式" style="width: 100%">
            <el-option v-for="item of notifyWayOptions" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="默认支付回调地址" :lg="24" :md="24" :permission="permission.payNotifyUrl" prop="payNotifyUrl" :xl="12">
          <el-input v-model="formData.payNotifyUrl" clearable placeholder="请输入默认支付回调地址" />
        </op-form-item-wrap>
        <op-form-item-wrap
          label="默认退款回调地址"
          :lg="24"
          :md="24"
          :permission="permission.refundNotifyUrl"
          prop="refundNotifyUrl"
          :xl="12"
        >
          <el-input v-model="formData.refundNotifyUrl" clearable placeholder="请输入默认退款回调地址" />
        </op-form-item-wrap>
        <op-form-item-wrap
          label="商户支付回调地址"
          :lg="24"
          :md="24"
          :permission="permission.spPayNotifyUrl"
          prop="spPayNotifyUrl"
          :xl="12"
        >
          <el-input v-model="formData.spPayNotifyUrl" clearable placeholder="请输入商户支付回调地址" />
        </op-form-item-wrap>
        <op-form-item-wrap
          label="商户退款回调地址"
          :lg="24"
          :md="24"
          :permission="permission.spRefundNotifyUrl"
          prop="spRefundNotifyUrl"
          :xl="12"
        >
          <el-input v-model="formData.spRefundNotifyUrl" clearable placeholder="请输入商户退款回调地址" />
        </op-form-item-wrap>
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
