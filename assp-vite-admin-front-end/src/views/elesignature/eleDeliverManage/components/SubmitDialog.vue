<script lang="ts" setup>
import { ref } from 'vue'

const props = defineProps<{
  formData: any
}>()
const emit = defineEmits(['showCountersignDialog', 'previewItem'])
defineExpose({ openDialog })

const submitDialogVisible = ref(false)
function openDialog() {
  submitDialogVisible.value = true
}

function previewItem(row: any, type: any) {
  emit('previewItem', row, type)
}
function toShowCountersignDialog() {
  emit('showCountersignDialog')
}
</script>

<template>
  <el-dialog v-model="submitDialogVisible" :center="true" title="温馨提示" width="50%">
    <p>避免数据导入错误，请仔细检查导入后的数据，确保无误再提交，减少作废重发操作！</p>
    <p>
      点击
      <span class="previewBtn" @click="previewItem(formData.importTableData[0], 'import')">预览</span>
      检查第一条数据，如需检查其他数据关闭弹框在导入明细表点击预览进行检查！
    </p>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="submitDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="toShowCountersignDialog">已检查无误提交</el-button>
      </span>
    </template>
  </el-dialog>
</template>
<style lang="scss" scoped>
.previewBtn {
  color: var(--el-color-primary);
  cursor: pointer;
}
</style>
