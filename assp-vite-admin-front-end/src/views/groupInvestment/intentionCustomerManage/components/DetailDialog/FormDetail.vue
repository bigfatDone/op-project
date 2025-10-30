<script lang="ts" setup>
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { useWorkInfoForm, useWorkInfoPermission } from '../../composables'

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
const { formRef, workInfoFormData, handleCreate, setDetailData } = useWorkInfoForm()
const { permission, rules } = useWorkInfoPermission(workInfoFormData)

async function handleSubmit() {
  let valid = false
  valid = await handleCreate()
  return valid
}

defineExpose({
  handleSubmit,
  setDetailData,
  workInfoFormData,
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
      :model="workInfoFormData"
      :rules="rules"
      status-icon
    >
      <el-row :gutter="20">
        <op-form-item-wrap label="公司所在城市" :lg="8" :permission="permission.city" prop="city" :xl="8">
          <el-input v-model="workInfoFormData.city" maxlength="100" />
        </op-form-item-wrap>
        <op-form-item-wrap label="公司经营规模" :lg="8" :permission="permission.scale" prop="scale" :xl="8">
          <el-input v-model="workInfoFormData.scale" maxlength="100" />
        </op-form-item-wrap>
        <op-form-item-wrap label="开始时间" :lg="8" :permission="permission.startDate" prop="startDate" :xl="8">
          <el-date-picker
            v-model="workInfoFormData.startDate"
            :disabled-date="disabledDate"
            format="YYYY-MM-DD"
            placeholder="选择日期"
            type="date"
            value-format="YYYY-MM-DD HH:m:s"
          />
        </op-form-item-wrap>
        <op-form-item-wrap label="结束时间" :lg="8" :permission="permission.startDate" prop="endDate" :xl="8">
          <el-date-picker
            v-model="workInfoFormData.endDate"
            :disabled-date="disabledDate"
            format="YYYY-MM-DD"
            placeholder="选择日期"
            type="date"
            value-format="YYYY-MM-DD HH:m:ss"
          />
        </op-form-item-wrap>
        <op-form-item-wrap label="任职岗位" :lg="8" :permission="permission.position" prop="position" :xl="8">
          <el-input v-model="workInfoFormData.position" maxlength="50" />
        </op-form-item-wrap>
        <op-form-item-wrap label="管理人数" :lg="8" :permission="permission.numberOfPeopleManaged" prop="numberOfPeopleManaged" :xl="8">
          <el-input v-model="workInfoFormData.numberOfPeopleManaged" maxlength="50" />
        </op-form-item-wrap>
        <op-form-item-wrap label="工作内容" :lg="8" :permission="permission.jobDescription" prop="jobDescription" :xl="8">
          <el-input v-model="workInfoFormData.jobDescription" maxlength="300" />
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
