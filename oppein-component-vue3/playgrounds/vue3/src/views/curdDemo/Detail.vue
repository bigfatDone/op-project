<script lang="ts" setup>
import type { Ref } from 'vue'
import { computed, onMounted, ref } from 'vue'
import type { SelectOptions } from '@oppein-component-plus/components'
import { OpFileUpload, OpFormItemWrap, OpRegionSelect, useOpPrint } from '@oppein-component-plus/components'
import { Back, Edit, Plus } from '@element-plus/icons-vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { useCurdDemoForm, useCurdDemoPermission } from './composables'

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

const editable = computed(() => props.type !== 'view')

const router = useRouter()
const route = useRoute()
// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard, 140)

// 表单字段
const activeName = ref(['基本信息'])
const { formRef, formData, handleSave, handleCreate, getDetailData } = useCurdDemoForm()
const { permission, subPermission, rules } = useCurdDemoPermission(formData)
const { showPrintPage } = useOpPrint()

function handleBack() {
  router.back()
}

async function handleSubmit() {
  let valid: boolean = false
  if (props.type === 'add') {
    valid = await handleCreate()
  }
  else {
    valid = await handleSave()
  }
  if (!valid) {
    return
  }
  router.replace({ name: 'CurdDemoList' }) // 跳转到列表页，如果是弹窗则不需要这行代���，直接关闭弹窗即可
}

const options: Ref<SelectOptions> = ref([])
setTimeout(() => {
  options.value = [
    { label: '选项1', value: '1' },
    { label: '选项2', value: '2' },
    { label: '选项3', value: '3' },
  ]
}, 3000)

onMounted(() => {
  if (route.query.id) {
    getDetailData(route.query.id as string)
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" :body-style="{ height: adaptHeight }" body-class="formCard">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2">
            等记客户信息
          </div>
        </el-col>
        <el-col :span="18" class="text-right">
          <el-button v-if="type === 'add'" type="primary" :icon="Plus" @click="handleSubmit">
            提交
          </el-button>
          <el-button v-else-if="editable" type="primary" :icon="Edit" @click="handleSubmit">
            保存
          </el-button>
          <el-button :icon="Back" @click="handleBack">
            返回
          </el-button>
          <el-button type="primary" @click="showPrintPage">
            打印
          </el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar>
      <el-form
        ref="formRef"
        :rules="rules as any"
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
              <el-option v-for="item in options" :key="item.label" :label="item.label" :value="item.value" />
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
          <el-divider />
        </el-row>
        子表信息
        <el-button type="primary" @click="formData.subList.push({ subVal: '', text: '' })" />
        <el-row v-for="(sub, index) of formData.subList" :gutter="10">
          <OpFormItemWrap label="subVal" prop="subVal" :permission="subPermission[index].subVal">
            <el-input v-model="sub.subVal" clearable />
          </OpFormItemWrap>
          <OpFormItemWrap label="text" :prop="`subList[${index}].text`" :permission="subPermission[index].text">
            <el-input v-model="sub.text" clearable />
          </OpFormItemWrap>
        </el-row>
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
