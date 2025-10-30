<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { OpFileUpload } from '@oppein-component-plus/components'

const list = ref({
  fileList: '[]',
  fileListArr: [],
})

onMounted(() => {
  setTimeout(() => {
    list.value.fileList = '[{\"name\":\"undertale.jpg\",\"suffix\":\"jpg\",\"ossKey\":\"ASSP/temp/1059165674167795712.jpg\",\"path\":\"ASSP/temp/1059165674167795712.jpg\",\"uid\":1732691239374,\"size\":3213,\"url\":\"https://opyx-mtds-test.oss-cn-shenzhen.aliyuncs.com/ASSP/temp/1059165674167795712.jpg\",\"filename\":\"undertale.jpg\"}]'
  }, 1000)
})
</script>

<template>
  <OpFileUpload v-model:uploadListStr="list.fileList" accept="*" business-type="temp" />
  <OpFileUpload v-model="list.fileListArr" accept=".img" business-type="temp" />
  <pre>
    {{ list }}
  </pre>
</template>
