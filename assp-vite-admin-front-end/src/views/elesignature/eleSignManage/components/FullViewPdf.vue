<script lang="ts" setup>
import { OpFileUpload } from '@oppein/vue-component-plus'
import { ref } from 'vue'
import { supplementAttachmentList } from '../api'

const props = defineProps<{
  pdfUrl: string
  title: string
  showRight: boolean
}>()
defineExpose({ openDialog })
const dialogVisible = ref(false)
const fileList = ref<any[]>([])
const windowHeight = window.innerHeight

async function openDialog(row: any) {
  dialogVisible.value = true
  const res = await supplementAttachmentList({ id: row.id })
  if (res.status) {
    const dataArray = Array.isArray(res.data) ? res.data : [res.data]
    dataArray.forEach((item: any) => {
      item.name = item.attachmentName
      item.suffix = item.attachmentType
    })
    fileList.value = dataArray
  }
}
</script>

<template>
  <div>
    <el-dialog v-model="dialogVisible" :fullscreen="true" :title="title">
      <div style="display: flex">
        <iframe frameborder="0" :height="`${windowHeight - 105}px`" :src="pdfUrl" :width="showRight ? '70%' : '100%'"></iframe>
        <div v-if="showRight" class="fileBox">
          <div class="p-2">附件：</div>
          <div v-if="fileList.length === 0" class="pl-2 text-gray-400">暂无附件</div>
          <op-file-upload
            v-else
            key="uploadfile"
            v-model="fileList"
            accept="jpg,png,jpeg,pdf,doc,docx,xls,xlsx"
            app-code="ASSP"
            business-type="Public"
            class="pl-2"
            :max-length="5"
            :max-size="20"
            :multiple="true"
            size="small"
            sub-app-code="ASSPPC001"
            sys-plat-form="ASSP"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>
