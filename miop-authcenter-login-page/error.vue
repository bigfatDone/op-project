<template>
  <div class="h-screen w-full flex items-center justify-center">
    <template v-if="error.statusCode === 404">
      <el-empty description="404! 你访问的页面不存在哦">
        <el-button class="mt-[20px]" type="primary" @click="close">关闭页面</el-button>
      </el-empty>
    </template>
    <template v-else-if="error.statusCode == 500">
      <div>
        错误啦~~
      </div>
    </template>
  </div>
</template>

<script setup>
import { ElEmpty, ElButton } from 'element-plus'
import { useRuntimeConfig, useHead } from 'nuxt/app'
const config = useRuntimeConfig()
const props = defineProps({
  error: Object,
})

useHead({
  title: `${props.error.statusCode} - ${config.public.appName}`,
})

const close = () => {
  window.close()
}
</script>

<style scoped></style>
