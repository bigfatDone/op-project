<script lang=ts setup>
import { Upload } from '@element-plus/icons-vue'
import { ElButton, ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus'
import { saveAs } from 'file-saver'
import { ref } from 'vue'

const props = withDefaults(defineProps<{
  accept?: string
  templateUrl?: string
  templateName?: string
}>(), {
  accept: '*',
  templateName: '导入模板.xlsx',
})

const emit = defineEmits(['import'])
const fileToUpload = ref()

function onFileChange(event: Event) {
  if (event && event.target) {
    const target = event.target as HTMLInputElement
    const files = target.files
    if (files && files.length > 0) {
      emit('import', files[0])
    }
  }
}

function handleClick() {
  if (fileToUpload.value) {
    fileToUpload.value.value = ''
    fileToUpload.value.click()
  }
}

function handleCommand(command: string) {
  if (command === 'template') {
    if (props.templateUrl) {
      saveAs(props.templateUrl, props.templateName)
    }
  }
}
</script>

<template>
  <div style="display: inline;">
    <ElDropdown @command="handleCommand">
      <ElButton type="primary" plain :icon="Upload" @click="handleClick">
        导入
      </ElButton>
      <template #dropdown>
        <ElDropdownMenu>
          <ElDropdownItem command="template">
            下载导入模板
          </ElDropdownItem>
        </ElDropdownMenu>
      </template>
    </ElDropdown>

    <input
      v-show="false"
      ref="fileToUpload"
      type="file"
      :accept="accept"
      name="file"
      @change="onFileChange"
    >
  </div>
</template>
