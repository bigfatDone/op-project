<script setup lang="ts">
import type { Ref } from 'vue'
import { nextTick, onMounted, ref } from 'vue'
import { OpDialog } from '@oppein/vue-component-plus'
import { Close, Edit, Plus } from '@element-plus/icons-vue'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import type { DialogResult, DialogType } from '@oppein/vue-component-plus'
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

async function handleSubmit() {
  const res = await formDetailRef.value?.handleSubmit()
  if (res) {
    props.resolve({
      status: true,
    })
  }
}

function close() {
  console.log('close')
  visible.value = false
  props.resolve({
    status: false,
  })
}
</script>

<template>
  <OpDialog v-model="visible" title="新增" :close-on-click-modal="false" :show-arrow="false" @closed="close">
    <template #default="{ dialogSize }">
      <div :style="{ maxHeight: dialogSize.tableHeight }">
        <el-scrollbar :max-height="dialogSize.tableHeight">
          <FormDetail ref="formDetailRef" :type="props.args[0]" />
        </el-scrollbar>
      </div>
    </template>
    <template #footer>
      <div class="text-center">
        <el-button :icon="Close" @click="close">
          关闭
        </el-button>
        <el-button v-if="props.args[0] === 'add'" type="primary" :icon="Plus" @click="handleSubmit">
          提交
        </el-button>
        <el-button v-else-if="props.args[0] === 'edit'" type="primary" :icon="Edit" @click="handleSubmit">
          保存
        </el-button>
      </div>
    </template>
  </OpDialog>
</template>
