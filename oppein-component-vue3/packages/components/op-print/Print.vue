<script setup lang="ts">
import { nextTick, ref } from 'vue'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import type { FormItemTextInfo } from '@oppein-component-plus/hooks'
import type { ComponentSize } from 'element-plus'
import { ElCol, ElDialog, ElDivider, ElFormItem, ElInput, ElInputNumber, ElRadio, ElRadioGroup, ElRow } from 'element-plus'
import PrintPage from './PrintPage.vue'

const props = defineProps<PromiseComponentProps<unknown, [FormItemTextInfo[], string]>>()

const dialogOverflowVisible = ref(true)
function handleCancel() {
  dialogOverflowVisible.value = false
  props.reject('cancel')
}

const title = ref('')
const size = ref<ComponentSize>('default')
const column = ref(3)
const printPageRef = ref<InstanceType<typeof PrintPage>>()

const onlyShowPrintContent = ref(false)

function handlePrint() {
  onlyShowPrintContent.value = true
  nextTick(async () => {
    const res = await printPageRef.value?.print()
    if (res) {
      onlyShowPrintContent.value = false
    }
    if (!res?.onPrint) {
      console.error('打印失败')
    }
  })
}
</script>

<template>
  <ElDialog
    v-model="dialogOverflowVisible"
    fullscreen
    draggable
    :show-close="false"
    overflow
    @closed="handleCancel"
  >
    <template #header>
      <div v-if="!onlyShowPrintContent">
        <span>打印预览</span>
      </div>
    </template>
    <div style="max-width: 100%;">
      <template v-if="!onlyShowPrintContent">
        <ElRow class="my-3" :gutter="20">
          <ElCol :span="10">
            <ElFormItem label="打印标题">
              <ElInput v-model="title" placeholder="请输入打印标题" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="4">
            <ElFormItem label="列数">
              <ElInputNumber v-model="column" :min="1" :max="4" />
            </ElFormItem>
          </ElCol>
          <ElCol :span="6">
            <ElFormItem label="内容大小">
              <ElRadioGroup v-model="size">
                <ElRadio value="small" label="小">
                  小
                </ElRadio>
                <ElRadio value="default" label="中等">
                  中等
                </ElRadio>
                <ElRadio value="large" label="大">
                  大
                </ElRadio>
              </ElRadioGroup>
            </ElFormItem>
          </ElCol>

          <ElCol :span="4">
            <ElButton type="primary" @click="handlePrint">
              打印
            </ElButton>
            <ElButton @click="handleCancel">
              关闭
            </ElButton>
          </ElCol>
        </ElRow>
        <ElDivider />
      </template>
      <PrintPage ref="printPageRef" :form-text-info="props.args[0]" :title="title" :size="size" :column="column" />
    </div>
  </ElDialog>
</template>
