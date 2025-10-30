<script setup lang="ts">
import { UploadFilled, WarnTriangleFilled } from '@element-plus/icons-vue'
import type { UploadInstance } from 'element-plus'
import { ElLoading, ElMessage, ElMessageBox } from 'element-plus'
import type { LoadingInstance } from 'element-plus/es/components/loading/src/loading'
import { appCode, subAppCode } from '/@/config'
import { getOauth2AccessToken } from '/@/utils/query.ts'
import { exportLabels } from '/@/views/store/storeManage/composables/constant.ts'
const visible = ref(false)

const headers = computed(() => {
  return {
    AppCode: appCode,
    SubAppCode: subAppCode,
    'Oauth2-AccessToken': getOauth2AccessToken(),
  }
})
const fileList = ref<any>([])
const uri = ref('')
const title = ref('')
const command = ref('')
const apiUrl = (command: string): string => {
  const uris: Record<string, string> = {
    STORE: `${import.meta.env.VITE_APP_BASE_URL}/ucenter/api/ucenter/physicalShop/import`,
    RECTIFY: `${import.meta.env.VITE_APP_BASE_URL}/ucenter/api/ucenter/shop/decorateRecord/import`,
    SAMPLE: `${import.meta.env.VITE_APP_BASE_URL}/ucenter/api/ucenter/shop/sample/import`,
  }

  return uris[command]
}

function show(_command: string) {
  visible.value = true
  command.value = _command.toUpperCase()
  title.value = `正在导入${exportLabels[command.value as keyof typeof exportLabels]}信息`
  uri.value = apiUrl(command.value)
  uploadRef.value?.clearFiles()
}
const uploadRef = ref<UploadInstance>()
const tempFile = ref<File | null>(null)
async function onImportBefore(file: File) {
  tempFile.value = file

  console.log('before upload', file)
  let confirm = 'confirm'
  if (command.value === 'STORE') {
    confirm = await ElMessageBox.confirm('您导入的数据会根据店面编码修改对应的数据，请核实好导入数据，以免修改错误。', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
  }
  if (confirm === 'confirm') {
    // this.importLoading = true
  } else {
    return false
  }
}

const emits = defineEmits(['refresh'])
const importLoading = ref<boolean>(false)
const longMessageVisible = ref<boolean>(false)
const message = ref<string>('')
const importLoadingInstance = ref<LoadingInstance>()

function startImport() {
  uploadRef.value!.submit()
}

function onImportSuccess({ status, message: _message, code }: any) {
  if (importLoadingInstance.value) {
    importLoadingInstance.value.close()
    uploadRef.value!.clearFiles()
  }
  importLoadingInstance.value = ElLoading.service({
    lock: true,
    text: '正在导入...',
    background: 'rgba(0, 0, 0, 0.7)',
  })
  importLoading.value = true
  const showMessage = (msg: string) => {
    message.value = msg.replaceAll('\n', '<br/>')
    longMessageVisible.value = true
  }
  if (!status && code === '202001' && command.value === 'RECTIFY') {
    return ElMessageBox.confirm(_message, '提示', {}).then(async () => {
      importLoadingInstance.value?.close()
      importLoading.value = false
      const { data } = await axios
        .post(
          apiUrl('RECTIFY'),
          { file: tempFile.value, action: 'force' },
          {
            headers: {
              AppCode: appCode,
              SubAppCode: subAppCode,
              'Oauth2-AccessToken': getOauth2AccessToken(),
              'content-type': 'multipart/form-data',
            },
          }
        )
        .finally(() => {
          importLoadingInstance.value?.close()
          importLoading.value = false
          tempFile.value = null
        })
      if (data.status) {
        ElMessage.success('导入成功!')
        return emits('refresh')
      }
      return showMessage(data.message)
    })
  }
  if (status) {
    ElMessage.success('导入成功!')
    return emits('refresh')
  }
  importLoadingInstance.value?.close()
  importLoading.value = false
  visible.value = false
  uploadRef.value!.clearFiles()
  return showMessage(_message)
}

function onClose() {
  uploadRef.value!.clearFiles()
}
function onImportError() {
  importLoadingInstance.value?.close()
  importLoading.value = false
  ElMessage.error('导入失败!')
}

defineExpose({
  show,
})
</script>

<template>
  <el-dialog v-model="visible" append-to-body destroy-on-close :title="title" width="50%" @close="onClose">
    <el-upload
      ref="uploadRef"
      v-model:file-list="fileList"
      :accept="'.xls,.xlsx,.csv'"
      :action="uri"
      :auto-upload="false"
      :before-upload="onImportBefore"
      class="mb-2 pb-2"
      :data="{}"
      drag
      :headers="headers"
      :limit="1"
      :multiple="false"
      :on-error="onImportError"
      :on-success="onImportSuccess"
      :show-file-list="false"
    >
      <el-icon class="el-icon--upload"><upload-filled /></el-icon>
      <div class="el-upload__text">
        将文件拖放到此处或
        <em>单击{{ fileList.length > 0 ? '重新' : '' }}上传</em>
      </div>
      <div v-if="fileList.length > 0" class="mt-2 text-xl leading-tight">{{ fileList[0].name }}</div>
      <template #tip>
        <div class="el-upload__tip">请上传使用导入模板制作的 excel 文件</div>
      </template>
    </el-upload>
    <template #footer>
      <el-button :loading="importLoading" type="primary" @click="startImport">导入</el-button>
      <el-button @click="visible = false">取消</el-button>
    </template>
  </el-dialog>
  <el-dialog v-model="longMessageVisible" destroy-on-close title="温馨提示" width="50%">
    <template #header>
      <div class="text-lg p-3 flex items-center">
        <el-icon class="mr-2" color="var(--el-color-warning)" size="24px">
          <warn-triangle-filled />
        </el-icon>
        温馨提示
      </div>
    </template>
    <el-scrollbar :height="`${Number(Math.ceil(message.length / 200)) * 100}px`">
      <div v-html="message"></div>
    </el-scrollbar>
    <template #footer>
      <div>
        <el-button type="danger" @click="longMessageVisible = false">我知道了</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style lang="scss">
.show-message {
  width: 1720px;
  .el-message-box__status + .el-message-box__message {
    max-height: 60vh;
    padding-right: 12px;
    padding-left: 36px;
    overflow: auto;
  }
}
</style>
