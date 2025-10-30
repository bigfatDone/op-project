<script lang="ts" setup>
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { useRecordInfoForm, useRecordInfoPermission } from '../../composables'
import { followType } from '../../constract/dic'
const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')
const disabledDate = (time: Date) => {
  return time.getTime() > Date.now()
}
// 表单字段
const { formRef, recordInfoFormData, handleCreate, setDetailData } = useRecordInfoForm()
const { permission, rules } = useRecordInfoPermission(recordInfoFormData)

async function handleSubmit() {
  let valid = false
  valid = await handleCreate()
  return valid
}

defineExpose({
  handleSubmit,
  setDetailData,
  recordInfoFormData,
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
      :model="recordInfoFormData"
      :rules="rules"
      status-icon
    >
      <el-row :gutter="20">
        <op-form-item-wrap label="跟进日期" :lg="8" :permission="permission.followDt" prop="followDt" :xl="8">
          <el-date-picker
            v-model="recordInfoFormData.followDt"
            :disabled-date="disabledDate"
            format="YYYY-MM-DD"
            placeholder="选择日期"
            type="date"
            value-format="YYYY-MM-DD HH:m:s"
          />
        </op-form-item-wrap>
        <op-form-item-wrap label="跟进形式" :lg="8" :permission="permission.type" prop="type" :xl="8">
          <el-select v-model="recordInfoFormData.type" clearable filterable placeholder="请选择">
            <el-option v-for="item in followType" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </op-form-item-wrap>
        <op-form-item-wrap label="跟进情况描述" :lg="8" :permission="permission.situationDesc" prop="situationDesc" :xl="8">
          <el-input v-model="recordInfoFormData.situationDesc" maxlength="1000" type="textarea" />
        </op-form-item-wrap>
        <op-form-item-wrap label="下一步计划" :lg="8" :permission="permission.nextStep" prop="nextStep" :xl="8">
          <el-input v-model="recordInfoFormData.nextStep" maxlength="1000" type="textarea" />
        </op-form-item-wrap>
        <op-form-item-wrap label="下一步跟进计划提醒" :lg="8" :permission="permission.nextStepRemindDt" prop="nextStepRemindDt" :xl="8">
          <el-date-picker
            v-model="recordInfoFormData.nextStepRemindDt"
            :disabled-date="disabledDate"
            format="YYYY-MM-DD"
            placeholder="选择日期"
            type="date"
            value-format="YYYY-MM-DD HH:m:s"
          />
        </op-form-item-wrap>
        <op-form-item-wrap label="跟进人姓名" :lg="8" :permission="permission.followPersonName" prop="followPersonName" :xl="8">
          <el-input v-model="recordInfoFormData.followPersonName" disabled />
        </op-form-item-wrap>
        <op-form-item-wrap label="跟进人工号" :lg="8" :permission="permission.followPersonNo" prop="followPersonNo" :xl="8">
          <el-input v-model="recordInfoFormData.followPersonNo" disabled />
        </op-form-item-wrap>
      </el-row>
    </el-form>
  </el-scrollbar>
</template>
<style lang="scss" scoped>
:deep() {
  .el-form-item {
    margin-bottom: 18px !important;
  }
}
</style>
