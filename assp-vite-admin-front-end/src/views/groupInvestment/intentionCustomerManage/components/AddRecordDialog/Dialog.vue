<script setup lang="ts">
import { Close, Plus } from '@element-plus/icons-vue'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import type { DialogType } from '@oppein/vue-component-plus'
import { OpDialog } from '@oppein/vue-component-plus'
import type { Ref } from 'vue'
import { nextTick, onMounted, ref } from 'vue'
import type { RecordInfoFormData, Rusult } from '../../composables'
import FormDetail from './FormDetail.vue'

const props = defineProps<PromiseComponentProps<Rusult, [DialogType, RecordInfoFormData?]>>()

const visible = ref(true)
const formDetailRef: Ref<InstanceType<typeof FormDetail> | null> = ref(null)

onMounted(() => {
  nextTick(() => {
    if (props.args[1]) {
      formDetailRef.value?.setDetailData(props.args[1])
    }
  })
})

async function handleSubmit() {
  const res = await formDetailRef.value?.handleSubmit()
  if (res) {
    props.resolve({
      status: true,
      data: formDetailRef.value?.recordInfoFormData,
    })
    visible.value = false
  }
}

function close() {
  visible.value = false
  props.resolve({
    status: false,
  })
}
</script>

<template>
  <op-dialog v-model="visible" :close-on-click-modal="false" :show-arrow="false" title="添加历年工作/经商信息" @closed="close">
    <template #default="{ dialogSize }">
      <div :style="{ maxHeight: dialogSize.contentHeight }">
        <form-detail ref="formDetailRef" :type="props.args[0]" />
      </div>
    </template>
    <template #footer>
      <div class="text-center">
        <el-button :icon="Close" @click="close">关闭</el-button>
        <el-button :icon="Plus" type="primary" @click="handleSubmit">提交</el-button>
      </div>
    </template>
  </op-dialog>
</template>
