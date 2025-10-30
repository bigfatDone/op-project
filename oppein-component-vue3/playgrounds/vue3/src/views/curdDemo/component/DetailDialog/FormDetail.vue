<script lang="ts" setup>
import { computed, ref } from 'vue'
import { OpFormItemWrap, OpRegionSelect } from '@oppein-component-plus/components'
import { useCurdDemoForm, useCurdDemoPermission } from '../../composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },

})

const editable = computed(() => props.type !== 'view')

// 表单字段
const activeName = ref(['基本信息'])
const { formRef, formData, handleSave, handleCreate, setDetailData } = useCurdDemoForm()
const { permission, rules } = useCurdDemoPermission(formData)

async function handleSubmit() {
  let valid: boolean = false
  if (props.type === 'add') {
    valid = await handleCreate()
  }
  else {
    valid = await handleSave()
  }
  return valid
}

const options = ref([
  { label: '选项1', value: 'val-test' },
  { label: '选项2', value: 'val-test2' },
  { label: '选项3', value: 'val-test3' },
])

defineExpose({
  handleSubmit,
  setDetailData,
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-form
    ref="formRef"
    :rules="rules"
    :model="formData"
    :disabled="!editable"
    label-width="auto"
    class="overflow-x-hidden"
    status-icon
  >
    <el-collapse v-model="activeName" class="mb-3">
      <el-collapse-item title="基本信息" name="基本信息">
        <el-row :gutter="20">
          <OpFormItemWrap label="客户姓名" prop="name" :permission="permission.name" :xl="12" :md="24">
            <el-input v-model="formData.name" />
          </OpFormItemWrap>
        </el-row>
      </el-collapse-item>
    </el-collapse>
    <el-row :gutter="20">
      <OpFormItemWrap label="appcode" prop="appCode" :permission="permission.appCode">
        <el-input v-model="formData.appCode" clearable />
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode1" prop="appCode1" :permission="permission.appCode1">
        <el-radio-group v-model="formData.appCode1">
          <el-radio value="1" label="是" />
          <el-radio value="2" label="否" />
        </el-radio-group>
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode2" prop="appCode2" :permission="permission.appCode2">
        <el-checkbox-group v-model="formData.appCode2">
          <el-checkbox value="1" label="是" />
          <el-checkbox value="2" label="否" />
        </el-checkbox-group>
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode3" prop="appCode3" :permission="permission.appCode3">
        <OpRegionSelect v-model="formData.appCode3" />
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode4" prop="appCode4" :permission="permission.appCode4">
        <el-select v-model="formData.appCode4" placeholder="">
          <el-option v-for="item of options" :label="item.label" :value="item.value" />
        </el-select>
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode5" prop="appCode5" :permission="permission.appCode5">
        <el-input v-model="formData.appCode5" clearable />
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode6" prop="appCode6" :permission="permission.appCode6">
        <el-input v-model="formData.appCode6" clearable />
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode7" prop="appCode7" :permission="permission.appCode7">
        <el-input v-model="formData.appCode7" clearable />
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode8" prop="appCode8" :permission="permission.appCode8">
        <el-input v-model="formData.appCode8" clearable />
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode9" prop="appCode9" :permission="permission.appCode9">
        <el-input v-model="formData.appCode9" clearable />
      </OpFormItemWrap>
      <OpFormItemWrap label="appCode10" prop="appCode10" :permission="permission.appCode10">
        <el-input v-model="formData.appCode10" clearable />
      </OpFormItemWrap>
    </el-row>
  </el-form>
</template>
