<script lang="ts" setup>
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { usePaymentChannelConfigForm, usePaymentChannelConfigPermission } from '../../composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

// 表单字段
const { formRef, formData, statusOptions, channelTypeOptions, handleSave, handleCreate, setDetailData } = usePaymentChannelConfigForm()
const { permission, rules } = usePaymentChannelConfigPermission(formData)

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
        <op-form-item-wrap label="渠道类型" :lg="12" :md="24" :permission="permission.channelType" prop="channelType" :xl="12">
          <el-select v-model="formData.channelType" clearable placeholder="请选择渠道类型" style="width: 100%">
            <el-option v-for="item of channelTypeOptions" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="渠道状态" :lg="12" :md="24" :permission="permission.status" prop="status" :xl="12">
          <el-select v-model="formData.status" clearable placeholder="请选择渠道状态" style="width: 100%">
            <el-option v-for="item of statusOptions" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="应用编码" :lg="12" :md="24" :permission="permission.appCode" prop="appCode" :xl="12">
          <el-input v-model="formData.appCode" clearable placeholder="请输入应用编码" />
        </op-form-item-wrap>
        <op-form-item-wrap label="子应用编码" :lg="12" :md="24" :permission="permission.subAppCode" prop="subAppCode" :xl="12">
          <el-input v-model="formData.subAppCode" clearable placeholder="请输入子应用编码" />
        </op-form-item-wrap>
        <op-form-item-wrap label="商场id" :lg="12" :md="24" :permission="permission.orgId" prop="orgId" :xl="12">
          <el-input v-model="formData.orgId" clearable placeholder="请输入商场Id" />
        </op-form-item-wrap>
        <op-form-item-wrap label="商户配置id" :lg="12" :md="24" :permission="permission.merchantId" prop="merchantId" :xl="12">
          <el-input v-model="formData.merchantId" clearable placeholder="请输入支付渠道默认商户配置id" />
        </op-form-item-wrap>
        <op-form-item-wrap label="订单有效时长(秒)" :lg="12" :md="24" :permission="permission.validTimes" prop="orgId" :xl="12">
          <el-input-number v-model="formData.validTimes" clearable placeholder="请输入订单有效时长" />
        </op-form-item-wrap>
        <op-form-item-wrap label="配置参数" :lg="24" :md="24" :permission="permission.extendParams" prop="extendParams" :xl="24">
          <el-input v-model="formData.extendParams" clearable placeholder="请输入渠道额外配置参数" type="textarea" />
        </op-form-item-wrap>
        <op-form-item-wrap label="备注" :lg="24" :md="24" :permission="permission.remark" prop="remark" :xl="24">
          <el-input v-model="formData.remark" clearable placeholder="请输入备注" type="textarea" />
        </op-form-item-wrap>
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
