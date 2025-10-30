<script setup lang="ts">
import { ref } from 'vue'
import { useCreateApi } from '@oppein-component-plus/hooks'
import type { DictData } from '@oppein-component-plus/services/api'
import DemoDialog from './components/DemoDialog'
import type { DialogParams, DialogResult } from './components/DemoDialog'

const [PromiseTemplate] = useCreateApi<DialogResult, DialogParams>(DemoDialog, 'id')
const [PromiseGetDictTemp] = useCreateApi<DialogResult, DialogParams>(DemoDialog)

const textList = ref<string[]>([])
async function start() {
  const res = await PromiseTemplate.start('text', '123123123')
  if (res.status === 'ok' && res.type === 'text') {
    textList.value.push(res.data)
  }
}

const dictData = ref<DictData[]>([])
async function getDict() {
  const res = await PromiseGetDictTemp.start('dict', 'ROOT_ASSP_')
  if (res.status === 'ok' && res.type === 'dict') {
    dictData.value = res.data
  }
}
</script>

<template>
  <div>
    <el-card title="字典">
      <el-button @click="start">
        打开
      </el-button>

      <div>
        <div v-for="text of textList">
          {{ text }}
        </div>
      </div>

      <el-button @click="getDict">
        获取字典
      </el-button>
      <pre>{{ dictData }}</pre>
    </el-card>
    <el-divider />
  </div>
</template>
