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
    visible.value = false
    props.resolve({
      status: true,
    })
  }
}

function close() {
  visible.value = false
  props.resolve({
    status: false,
  })
}

const title = computed(() => {
  if (props.args[0] === 'add') {
    return '新增'
  } else if (props.args[0] === 'edit') {
    return '编辑'
  } else {
    return ''
  }
})
</script>

<template>
  <op-dialog v-model="visible" :close-on-click-modal="false" :show-arrow="false" :title="title" width="60%" @closed="close">
    <template #default="{ dialogSize }">
      <div :style="{ maxHeight: dialogSize.tableHeight }">
        <form-detail ref="formDetailRef" :type="props.args[0]" />
      </div>
    </template>
    <template #footer>
      <div class="text-center">
        <el-button :icon="Close" @click="close">关闭</el-button>
        <el-button v-if="props.args[0] === 'add'" :icon="Plus" type="primary" @click="handleSubmit">提交</el-button>
        <el-button v-else-if="props.args[0] === 'edit'" :icon="Edit" type="primary" @click="handleSubmit">保存</el-button>
      </div>
    </template>
  </op-dialog>
</template>
