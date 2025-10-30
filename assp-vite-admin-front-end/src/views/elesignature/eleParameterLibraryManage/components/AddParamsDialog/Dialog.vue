<script setup lang="ts">
import { Close, Edit, Plus } from '@element-plus/icons-vue'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import type { DialogResult, DialogType } from '@oppein/vue-component-plus'
import { OpDialog } from '@oppein/vue-component-plus'
import type { Ref } from 'vue'
import { nextTick, onMounted, ref } from 'vue'
import type { FormData } from '../../composables'
import FormDetail from './FormDetail.vue'

const props = defineProps<PromiseComponentProps<DialogResult<boolean>, [DialogType, FormData?]>>()

const visible = ref(true)
const formDetailRef: Ref<InstanceType<typeof FormDetail> | null> = ref(null)

onMounted(() => {
  nextTick(() => {
    if (props.args[1]) {
      formDetailRef.value?.setDetailData(props.args[1])
    }
  })
})

async function handleSubmit(isClose: boolean) {
  const res = await formDetailRef.value?.handleSubmit()
  if (res) {
    if (isClose) {
      visible.value = false
    }
    props.resolve(formDetailRef.value?.addFormData as any)
  }
}

function close() {
  visible.value = false
}
</script>

<template>
  <op-dialog v-model="visible" :close-on-click-modal="false" :show-arrow="false" title="添加参数库" @closed="close">
    <template #default="{ dialogSize }">
      <div :style="{ maxHeight: dialogSize.contentHeight }">
        <el-scrollbar :max-height="dialogSize.contentHeight">
          <form-detail ref="formDetailRef" :type="props.args[0]" />
        </el-scrollbar>
      </div>
    </template>
    <template #footer>
      <div class="text-center">
        <el-button :icon="Close" @click="close">取消</el-button>
        <el-button :icon="Plus" type="primary" @click="handleSubmit(true)">确认</el-button>
        <el-button :icon="Edit" type="primary" @click="handleSubmit(false)">继续添加</el-button>
      </div>
    </template>
  </op-dialog>
</template>
<style scoped lang="scss">
:deep(.el-dialog) {
  width: 500px !important;
}
:deep(.is-fullscreen) {
  width: 100% !important;
}
</style>
