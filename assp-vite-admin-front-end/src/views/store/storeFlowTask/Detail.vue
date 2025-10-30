<script lang="ts" setup>
import { Back } from '@element-plus/icons-vue'
import { useAdaptHeight } from '@oppein-component-plus/hooks'
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useStoreStoreFlowTaskForm } from './composables'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'StoreFlowTaskDetail',
})

const props = defineProps({
  type: {
    type: String,
    default: 'view',
  },
})

const router = useRouter()
const route = useRoute()

// 自适应高度
const formCard = ref()
const { adaptHeight } = useAdaptHeight(formCard as any, 80)

// 表单字段
const { getDetailData } = useStoreStoreFlowTaskForm()

const uri = computed(() => {
  const path = route.params.type === 'view' ? '/external/flowCenter/flowInst' : '/external/flowCenter/task'
  const _uri = new URL(`${import.meta.env.VITE_APP_UC_URL}${path}`)
  if (route.query.instId) {
    _uri.searchParams.set('instId', route.query.instId as string)
  }
  if (route.query.taskId) {
    _uri.searchParams.set('taskId', route.query.taskId as string)
  }
  if (route.query.groupNodeId) {
    _uri.searchParams.set('groupNodeId', route.query.groupNodeId as string)
  }
  return _uri.toString()
})
function handleBack() {
  router.back()
}

function onIframeLoad() {}

onMounted(() => {
  if (route.query.id) {
    getDetailData(route.query.id as string)
  }
})

// 其他业务逻辑在这下面开始写，建议写成组合式函数，方便逻辑整合
</script>

<template>
  <el-card ref="formCard" body-class="formCard" :body-style="{ height: adaptHeight }" shadow="never">
    <template #header>
      <el-row class="w-full">
        <el-col :span="10">
          <div class="mt-2 font-bold">{{ $route.query.name }}</div>
        </el-col>
        <el-col class="text-right" :span="14">
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </el-col>
      </el-row>
    </template>
    <el-scrollbar class="pr-4" :height="adaptHeight">
      <iframe
        :height="adaptHeight"
        :src="uri"
        style=" width: 100%; padding: 0; margin: 0;border: none"
        :style="{ height: adaptHeight }"
        @load="onIframeLoad"
      />
    </el-scrollbar>
  </el-card>
</template>
