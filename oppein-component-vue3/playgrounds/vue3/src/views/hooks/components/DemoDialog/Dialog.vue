<script setup lang="ts">
import { ref } from 'vue'
// TODO: 如果这里缺省路径，不知道为啥会识别不出来，就只有type会识别不出来
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import { useDictData } from '@oppein-component-plus/hooks'
import type { DialogParams, DialogResult } from './type'

const props = defineProps<PromiseComponentProps<DialogResult, DialogParams>>()

const { getDictData, dictData } = useDictData([])

const text = ref('')
async function resolve() {
  if (props.args[0] === 'dict') {
    const key = props.args[1] + text.value
    await getDictData([key])
    props.resolve({
      type: 'dict',
      status: 'ok',
      data: dictData[key].value,
    })
  }
  else {
    props.resolve({
      status: 'ok',
      type: 'text',
      data: text.value,
    })
  }
}
function reject() {
  props.resolve({
    status: 'cancel',
  })
}

const dialogOverflowVisible = ref(true)
</script>

<template>
  <el-dialog
    v-model="dialogOverflowVisible"
    title="Tips"
    width="500"
    draggable
    overflow
  >
    <span>参数:{{ args }}</span>
    <el-input v-model="text" />
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="reject()">
          Cancel
        </el-button>
        <el-button type="primary" @click="resolve()">
          Confirm
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>
