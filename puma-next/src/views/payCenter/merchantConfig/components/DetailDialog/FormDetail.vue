<script lang="ts" setup>
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { usePayCenterMerchantConfigForm, usePayCenterMerchantConfigPermission } from '../../composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

// 表单字段
const { formRef, formData, merchantTypeOptions, handleSave, handleCreate, setDetailData } = usePayCenterMerchantConfigForm()
const { permission, rules } = usePayCenterMerchantConfigPermission(formData)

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
    <el-form
      ref="formRef"
      class="overflow-x-hidden"
      :disabled="!editable"
      label-width="auto"
      :lg="8"
      :md="12"
      :model="formData"
      :rules="rules"
      status-icon
      :xl="8"
    >
      <el-row :gutter="20">
        <op-form-item-wrap label="渠道商分配的商户ID" :lg="8" :md="12" :permission="permission.merchantNo" prop="merchantNo" :xl="8">
          <el-input v-model="formData.merchantNo" clearable placeholder="请输入渠道商分配的商户ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="商户类型" :lg="8" :md="12" :permission="permission.merchantType" prop="merchantType" :xl="8">
          <el-select v-model="formData.merchantType" clearable placeholder="请选择商户类型" style="width: 100%">
            <el-option v-for="item of merchantTypeOptions" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="商户名称" :lg="8" :md="12" :permission="permission.name" prop="name" :xl="8">
          <el-input v-model="formData.name" clearable placeholder="请输入商户名称" />
        </op-form-item-wrap>

        <op-form-item-wrap label="银行卡号" :lg="8" :md="12" :permission="permission.bankNo" prop="bankNo" :xl="8">
          <el-input v-model="formData.bankNo" clearable placeholder="请输入银行卡号" />
        </op-form-item-wrap>
        <op-form-item-wrap label="所属银行" :lg="8" :md="12" :permission="permission.bankName" prop="bankName" :xl="8">
          <el-input v-model="formData.bankName" clearable placeholder="请输入所属银行" />
        </op-form-item-wrap>
        <op-form-item-wrap label="所属支行" :lg="8" :md="12" :permission="permission.bankBranchName" prop="bankBranchName" :xl="8">
          <el-input v-model="formData.bankBranchName" clearable placeholder="请输入所属支行" />
        </op-form-item-wrap>
        <op-form-item-wrap label="经销商组织id" :lg="8" :md="12" :permission="permission.orgId" prop="orgId" :xl="8">
          <el-input v-model="formData.orgId" clearable placeholder="请输入经销商组织id" />
        </op-form-item-wrap>
        <op-form-item-wrap label="参数" :lg="24" :md="24" :permission="permission.configParams" prop="configParams" :xl="24">
          <el-input v-model="formData.configParams" clearable placeholder="请输入参数" type="textarea" />
        </op-form-item-wrap>
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
