<script lang="ts" setup>
import { useFormValidate } from '@oppein-component-plus/hooks'
import { OpFormItemWrap } from '@oppein/vue-component-plus'
import { computed } from 'vue'
import { useEleParameterLibraryManageForm } from '../../composables'
const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')
const formRef = ref<any>(null)
const { validate } = useFormValidate(formRef)
// 表单字段
const { setDetailData, paramsTypeList, forbidList } = useEleParameterLibraryManageForm()

const addFormData = ref({
  paramsName: '',
  paramsType: '',
  forbid: 0,
})
const addFormRules = ref({
  paramsName: [{ required: true, message: '请输入参数名', trigger: 'blur' }],
  paramsType: [{ required: true, message: '请选择参数字段类型', trigger: 'blur' }],
  forbid: [{ required: true, message: '请选择是否禁用', trigger: 'blur' }],
})
const permission = ref({
  paramsName: 'b' as 'b' | 'r' | 'w' | 'n',
  paramsType: 'b' as 'b' | 'r' | 'w' | 'n',
  forbid: 'b' as 'b' | 'r' | 'w' | 'n',
})

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await validate()
  }
  return valid
}

defineExpose({
  handleSubmit,
  setDetailData,
  addFormData,
})
// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-form
    ref="formRef"
    class="overflow-x-hidden"
    :disabled="!editable"
    label-width="auto"
    :model="addFormData"
    :rules="addFormRules"
    status-icon
    :validate-on-rule-change="editable"
  >
    <el-row :gutter="20">
      <op-form-item-wrap label="参数名" :lg="24" :md="24" :permission="permission.paramsName" prop="paramsName" :sm="24" :xl="24" :xs="24">
        <el-input v-model="addFormData.paramsName" clearable placeholder="请输入参数名" />
      </op-form-item-wrap>
      <op-form-item-wrap
        label="参数字段类型"
        :lg="24"
        :md="24"
        :permission="permission.paramsType"
        prop="paramsType"
        :sm="24"
        :xl="24"
        :xs="24"
      >
        <el-select v-model="addFormData.paramsType" clearable :disabled="true" placeholder="请选择参数字段类型" style="width: 100%">
          <el-option v-for="item of paramsTypeList" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </op-form-item-wrap>
      <op-form-item-wrap label="是否禁用" :lg="24" :md="24" :permission="permission.forbid" prop="forbid" :sm="24" :xl="24" :xs="24">
        <el-select v-model="addFormData.forbid" clearable placeholder="请选择是否禁用" style="width: 100%">
          <el-option v-for="item of forbidList" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </op-form-item-wrap>
    </el-row>
  </el-form>
</template>
