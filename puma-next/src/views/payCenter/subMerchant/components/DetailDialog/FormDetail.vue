<script lang="ts" setup>
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { usePayCenterSubMerchantForm, usePayCenterSubMerchantPermission } from '../../composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

// 表单字段
const { formRef, formData, merchantTypeOptions, statusOptions, handleSave, handleCreate, setDetailData } = usePayCenterSubMerchantForm()
const { permission, rules } = usePayCenterSubMerchantPermission(formData)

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
        <op-form-item-wrap label="主键ID" :permission="permission.id" prop="id">
          <el-input v-model="formData.id" clearable placeholder="请输入主键ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="归属经销商ID" :permission="permission.orgId" prop="orgId">
          <el-input v-model="formData.orgId" clearable placeholder="请输入归属经销商ID" />
        </op-form-item-wrap>
        <op-form-item-wrap label="商户类型" :permission="permission.merchantType" prop="merchantType">
          <el-select v-model="formData.merchantType" clearable placeholder="请选择商户类型" style="width: 100%">
            <el-option v-for="item of merchantTypeOptions" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="服务商商户号" :permission="permission.spMerchantNo" prop="spMerchantNo">
          <el-input v-model="formData.spMerchantNo" clearable placeholder="请输入服务商商户号" />
        </op-form-item-wrap>
        <op-form-item-wrap label="子商户商户号" :permission="permission.subMerchantNo" prop="subMerchantNo">
          <el-input v-model="formData.subMerchantNo" clearable placeholder="请输入子商户商户号" />
        </op-form-item-wrap>
        <op-form-item-wrap label="子商户公司名称" :permission="permission.companyName" prop="companyName">
          <el-input v-model="formData.companyName" clearable placeholder="请输入子商户公司名称" />
        </op-form-item-wrap>
        <op-form-item-wrap label="子商户名称" :permission="permission.merchantName" prop="merchantName">
          <el-input v-model="formData.merchantName" clearable placeholder="请输入子商户名称" />
        </op-form-item-wrap>
        <op-form-item-wrap label="子商户LOGO" :permission="permission.merchantLogoUrl" prop="merchantLogoUrl">
          <el-input v-model="formData.merchantLogoUrl" clearable placeholder="请输入子商户LOGO" />
        </op-form-item-wrap>
        <op-form-item-wrap label="子商户状态" :permission="permission.status" prop="status">
          <el-select v-model="formData.status" clearable placeholder="请选择子商户状态" style="width: 100%">
            <el-option v-for="item of statusOptions" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="备注" :permission="permission.remark" prop="remark">
          <el-input v-model="formData.remark" clearable placeholder="请输入备注" />
        </op-form-item-wrap>
        <op-form-item-wrap label="银行卡号" :permission="permission.bankNo" prop="bankNo">
          <el-input v-model="formData.bankNo" clearable placeholder="请输入银行卡号" />
        </op-form-item-wrap>
        <op-form-item-wrap label="拓展参数" :permission="permission.extendParams" prop="extendParams">
          <el-input v-model="formData.extendParams" clearable placeholder="请输入拓展参数" />
        </op-form-item-wrap>
        <op-form-item-wrap label="所属银行" :permission="permission.bankName" prop="bankName">
          <el-input v-model="formData.bankName" clearable placeholder="请输入所属银行" />
        </op-form-item-wrap>
        <op-form-item-wrap label="所属支行" :permission="permission.bankBranchName" prop="bankBranchName">
          <el-input v-model="formData.bankBranchName" clearable placeholder="请输入所属支行" />
        </op-form-item-wrap>
        <op-form-item-wrap label="银联签约id" :permission="permission.signingId" prop="signingId">
          <el-input v-model="formData.signingId" clearable placeholder="请输入银联签约id" />
        </op-form-item-wrap>
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
