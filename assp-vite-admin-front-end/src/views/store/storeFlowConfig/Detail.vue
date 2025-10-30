<script lang="ts" setup>
import { Back } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStoreStoreFlowConfigForm, useStoreStoreFlowConfigPermission } from './composables'
import { getOauth2AccessToken } from '/@/utils/query.ts'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'StoreFlowConfigDetail',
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
const { formRef, formData } = useStoreStoreFlowConfigForm()
const { permission, rules } = useStoreStoreFlowConfigPermission(formData)

function handleBack() {
  router.back()
}

const uri = computed(() => {
  const route = useRoute()
  return `${import.meta.env.VITE_APP_PUMA_URL}/flow/flowDefineEditor?procdefId=${route.query.procdefId}&isEditor=${route.query.type}&token=${getOauth2AccessToken()}`
})

function onIframeLoad() {}

// onMounted(() => {
//   if (route.query.id) {
//     getDetailData(route.query.id as string)
//   }
// })

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }">
    <template #header>
      <el-row class="w-full">
        <el-col :span="6">
          <div class="mt-2 font-bold">{{ $route.query.belongMarketClassifyName }} - {{ $route.query.processTypeName }}</div>
        </el-col>
        <el-col class="text-right" :span="18">
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar class="pr-4" :height="adaptHeight">
      <iframe
        :height="adaptHeight"
        :src="uri"
        style="width: 100%; padding: 0; margin: 0; border: none"
        :style="{ height: adaptHeight }"
        @load="onIframeLoad"
      />
    </el-scrollbar>
  </el-card>
</template>
