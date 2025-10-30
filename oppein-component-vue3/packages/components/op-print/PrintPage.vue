<script setup lang=ts>
import type { FormItemTextInfo } from '@oppein-component-plus/hooks'
import type { ComponentSize } from 'element-plus'
import { ElDescriptions, ElDescriptionsItem } from 'element-plus'
import { computed } from 'vue'

defineOptions({
  name: 'OpPrintPage',
})

const props = withDefaults(defineProps<{
  formTextInfo: FormItemTextInfo[]
  title?: string
  size?: ComponentSize
  column?: number
}>(), {
  size: 'default',
  column: 3,
})

const groupTextInfo = computed(() => {
  const { formTextInfo } = props
  const groupTextInfo: { group: string, infoList: FormItemTextInfo[] }[] = []
  formTextInfo.forEach((item) => {
    const group = item.group || ''
    const groupIndex = groupTextInfo.findIndex(groupItem => groupItem.group === group)
    if (groupIndex === -1) {
      groupTextInfo.push({ group, infoList: [item] })
    }
    else {
      groupTextInfo[groupIndex].infoList.push(item)
    }
  })
  return groupTextInfo
})

async function print(): Promise<{ onPrint: boolean }> {
  const printContent = document.getElementById('printPage')?.innerHTML
  if (printContent) {
    return new Promise((resolve) => {
      window.onafterprint = () => {
        resolve({
          onPrint: true,
        })
        window.onafterprint = null // 清空当前绑定的 onafterprint
      }
      window.print()
    })
  }
  else {
    return {
      onPrint: false,
    }
  }
}

defineExpose({
  print,
})
</script>

<template>
  <div id="printPage">
    <div class="text-center my-4 font-800 text-xl">
      {{ title }}
    </div>
    <ElDescriptions v-for="group of groupTextInfo" :size="size" :column="column" border :title="group.group" class="my-2">
      <ElDescriptionsItem v-for="item in group.infoList" :key="item.label" :label="item.label">
        <span class="break-all">{{ item.text }}</span>
      </ElDescriptionsItem>
    </ElDescriptions>
  </div>
</template>
