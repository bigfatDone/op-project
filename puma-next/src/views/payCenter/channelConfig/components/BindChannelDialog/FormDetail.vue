<script lang="ts" setup>
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { useBindConfigForm, useBindConfigPermission } from '../../composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

// 表单字段
const { formRef, formData, merchantOptions, handleBind, setDetailData } = useBindConfigForm()
const { permission, rules } = useBindConfigPermission(formData)

async function handleSubmit() {
  let valid = false
  valid = await handleBind()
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
        <op-form-item-wrap label="商户配置" :lg="12" :md="24" :permission="permission.merchantId" prop="merchantId" :xl="12">
          <el-select v-model="formData.merchantId" clearable placeholder="请选择商户配置" style="width: 100%">
            <el-option v-for="item of merchantOptions" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="经销商ID" :lg="12" :md="24" :permission="permission.orgId" prop="orgId" :xl="12">
          <el-input v-model="formData.orgId" clearable placeholder="请输入经销商ID" />
        </op-form-item-wrap>
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
