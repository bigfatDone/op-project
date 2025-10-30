<script lang="ts" setup>
import { Back, Edit, Plus } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { OpFormItemWrap, OpUcAllSelector } from '@oppein/vue-component-plus'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSignFilesDeliverForm, useSignFilesDeliverPermission } from './composables'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'SignFilesDeliverDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

// FIXME: 这里根据需求补充详细的页面可编辑逻辑
const editable = computed(() => props.type !== 'view')

const router = useRouter()
const route = useRoute()

// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 140)

// 表单字段
const { formRef, formData, loading, belongMarketClassifyOptions, typeOptions, handleSave, handleCreate, getDetailData } =
  useSignFilesDeliverForm()
const { permission, rules } = useSignFilesDeliverPermission(formData)

const tabsConfig = ref<any[]>(['agent_position', 'agent_market'])

function handleBack() {
  router.back()
}

async function handleSubmit() {
  let valid = false
  if (props.type === 'add') {
    valid = await handleCreate()
  } else {
    valid = await handleSave()
  }
  if (!valid) {
    return
  }
  // FIXME: 跳转到列表页，根据需求需要自行调整,如果是弹窗则不需要这行代码，直接关闭弹窗即可
  router.replace({ name: 'SignFilesDeliver' })
}
function getClassifyName(data: any) {
  const classifyObj = belongMarketClassifyOptions.value.find((x: any) => x.value === data)
  if (classifyObj) {
    formData.belongMarketClassifyName = classifyObj.label
  }
}

onMounted(() => {
  if (route.query.businessId) {
    const data = JSON.parse(route.query.data as any)
    getDetailData(data)
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2 font-bold"></div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button v-if="type === 'add'" :icon="Plus" type="primary" @click="handleSubmit">发布</el-button>
          <el-button v-else-if="type === 'edit'" :icon="Edit" type="primary" @click="handleSubmit">发布</el-button>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar class="pr-4">
      <el-form
        ref="formRef"
        v-loading="loading"
        class="overflow-x-hidden"
        :disabled="!editable"
        label-width="auto"
        :model="formData"
        :rules="rules"
        status-icon
        :validate-on-rule-change="editable"
      >
        <el-row :gutter="20">
          <op-form-item-wrap label="资料发布名称" :lg="24" :md="24" :permission="permission.name" prop="name" :xl="24">
            <el-input v-model="formData.name" clearable placeholder="请输入资料发布名称" />
          </op-form-item-wrap>
          <op-form-item-wrap
            label="所属事业部"
            :lg="12"
            :md="12"
            :permission="permission.belongMarketClassify"
            prop="belongMarketClassify"
            :xl="12"
          >
            <el-select
              v-model="formData.belongMarketClassify"
              clearable
              placeholder="请选择所属事业部"
              style="width: 100%"
              @change="getClassifyName"
            >
              <el-option v-for="item of belongMarketClassifyOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="资料类型" :lg="12" :md="12" :permission="permission.type" prop="type" :xl="12">
            <el-select v-model="formData.type" clearable placeholder="请选择资料类型" style="width: 100%">
              <el-option v-for="item of typeOptions" :key="String(item.value)" :label="item.label" :value="item.value" />
            </el-select>
          </op-form-item-wrap>
          <op-form-item-wrap label="接收范围" :lg="24" :md="24" :permission="permission.receiveRange" prop="receiveRange" :xl="24">
            <op-uc-all-selector v-model="formData.receiveRange" :tabs-config="tabsConfig" />
          </op-form-item-wrap>
          <op-form-item-wrap label="发布说明" :lg="24" :md="24" :permission="permission.requiredDesc" prop="requiredDesc" :xl="24">
            <el-input
              v-model="formData.requiredDesc"
              clearable
              maxlength="1000"
              placeholder="请输入发布说明"
              :rows="5"
              show-word-limit
              type="textarea"
            />
          </op-form-item-wrap>
        </el-row>
      </el-form>
    </el-scrollbar>
  </el-card>
</template>
