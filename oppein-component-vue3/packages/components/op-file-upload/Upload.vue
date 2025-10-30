<script setup lang="ts">
import type { UploadFile } from '@oppein-component-plus/hooks'
import { useFileUpload } from '@oppein-component-plus/hooks'
import { Delete, Download, Plus, ZoomIn } from '@element-plus/icons-vue'
import type { UploadRequestHandler } from 'element-plus'
import { ElIcon, ElUpload } from 'element-plus'
import { computed, onMounted, watch } from 'vue'
import { handleSrc, judgeSuffix } from '@oppein-component-plus/utils'
import { useOpFilePreview } from '../op-file-preview/index'
import { AudioSvg, OtherSvg, VideoSvg } from './IconVue/index'

defineOptions({
  name: 'OpFileUpload',
})

// TODO: 增加acceptType, 去内置的accept
const props = withDefaults(defineProps<{
  accept?: string
  maxSize?: number
  maxLength?: number
  disabled?: boolean
  readonly?: boolean
  multiple?: boolean
  appCode?: string
  subAppCode?: string
  sysPlatForm?: string
  businessType: string
  authType?: 0 | 1 // 上传令牌类型 AuthType { PUBLIC = 0, WRITE = 1  } /公有 0 /私有可读写 1
}>(), {
  accept: '*',
  maxSize: 20,
  // size: 'small',
  maxLength: 9,
  multiple: false,
  authType: 0,
})

// 上传相关
const uploadList = defineModel<UploadFile[]>({ default: [] })
const uploadListString = defineModel<string>('uploadListStr', { default: '' })
// uplaodList和uploadListString相互转换
watch(uploadList, (val) => {
  uploadListString.value = JSON.stringify(val)
})
watch(() => uploadListString.value, (val) => {
  if (val) {
    uploadList.value = JSON.parse(val)
  }
  else {
    uploadList.value = []
  }
})

// TODO: uploadList变化时，通知上层的el-form-item告知el-form，当前组件的值发生变更

const canEdit = computed(() => !props.disabled && !props.readonly)

const { loading, uploadFile, downloadFile, removeFile, checkFileBeforeUpload } = useFileUpload({
  accept: props.accept,
  maxSize: props.maxSize,
  maxLength: props.maxLength,
  businessType: props.businessType,
  appCode: props.appCode,
  subAppCode: props.subAppCode,
  sysPlatForm: props.sysPlatForm,
  authType: props.authType,
}, uploadList)

const handleUpload: UploadRequestHandler = async (options) => {
  if (loading.value)
    return
  const { file } = options
  await uploadFile(file)
}

const { showPreview } = useOpFilePreview()
function handlePreview(file: any) {
  showPreview({
    fileList: uploadList.value,
    initialIndex: uploadList.value.findIndex(item => item.ossKey === file.ossKey || item.path === file.path || item.url === file.url),
  })
}

onMounted(() => {
  console.log('mounted')
})
</script>

<template>
  <div>
    <ElUpload
      class="op-upload"
      :file-list="uploadList"
      :disabled="!canEdit"
      :before-upload="checkFileBeforeUpload"
      list-type="picture-card"
      action=""
      :http-request="handleUpload"
    >
      <ElIcon v-loading="loading">
        <Plus />
      </ElIcon>

      <template #file="{ file, index }">
        <div style="width:100%;">
          <img v-if="judgeSuffix(file.url || '') === 'IMG'" class="el-upload-list__item-thumbnail" :src="handleSrc(file.url || '', { compress: true })" alt="">
          <ElIcon v-else-if="judgeSuffix(file.url || '') === 'AUDIO'" class="el-upload-list__item-thumbnail" style="font-size: 60px;">
            <AudioSvg />
          </ElIcon>
          <ElIcon v-else-if="judgeSuffix(file.url || '') === 'VIDEO'" class="el-upload-list__item-thumbnail" style="font-size: 60px;">
            <VideoSvg />
          </ElIcon>
          <ElIcon v-else class="el-upload-list__item-thumbnail" style="font-size: 60px;">
            <OtherSvg />
          </ElIcon>
          <span class="el-upload-list__item-actions">
            <span
              class="el-upload-list__item-preview"
              @click="handlePreview(file)"
            >
              <ElIcon><ZoomIn /></ElIcon>
            </span>
            <span
              class="el-upload-list__item-delete"
              @click="downloadFile(file as UploadFile)"
            >
              <ElIcon><Download /></ElIcon>
            </span>
            <span
              v-if="canEdit"
              class="el-upload-list__item-delete"
              @click="removeFile(file as UploadFile, index)"
            >
              <ElIcon><Delete /></ElIcon>
            </span>
          </span>
          <span class="file-title">{{ `${file.name}` }}</span>
        </div>
      </template>
    </ElUpload>
  </div>
</template>

<style lang="postcss">
.op-upload .el-upload-list--picture-card {
  --el-upload-list-picture-card-size: 100px;
}
.op-upload .el-upload--picture-card {
  --el-upload-picture-card-size: 100px;
}
.op-upload .is-disabled .el-upload.el-upload--picture-card {
  display: none;
}
.file-title {
  box-sizing: border-box;
  position: absolute;
  background-color: gray;
  width: 100%;
  text-align: center;
  color: white;
  bottom: 0;
  padding: 0 6px;
  left: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

}
</style>
