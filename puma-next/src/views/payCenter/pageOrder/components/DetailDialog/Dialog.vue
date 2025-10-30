<script setup lang="ts">
import { Close } from '@element-plus/icons-vue'
import type { PromiseComponentProps } from '@oppein-component-plus/hooks/dist/index.d.mts'
import type { DialogResult, DialogType } from '@oppein/vue-component-plus'
import { OpColumn, OpDialog, OpTable } from '@oppein/vue-component-plus'
import { nextTick, onMounted, ref } from 'vue'
import { useDetailTable } from '../../composables/table'
const props = defineProps<PromiseComponentProps<DialogResult<boolean>, [DialogType, FormData?]>>()

const { data, header } = useDetailTable()
const visible = ref(true)
onMounted(() => {
  nextTick(() => {
    if (props.args[1]) {
      data.value = Array.isArray(props.args[1]) ? props.args[1] : []
    }
  })
})
data.value = [{}]
function close() {
  visible.value = false
  props.resolve({
    status: false,
  })
}
</script>

<template>
  <op-dialog v-model="visible" :close-on-click-modal="false" :show-arrow="false" title="分账详情" @closed="close">
    <template #default="{ dialogSize }">
      <div :style="{ height: dialogSize.tableHeight }">
        <op-table ref="opTableRef" :bottom-offset="100" :data="data" style="height: 400px">
          <op-column
            v-for="column in header"
            :key="column.prop"
            align="center"
            :label="column.label"
            :prop="column.prop"
            :template="column.template"
            :type="column.type"
            :width="column.width"
          />
        </op-table>
      </div>
    </template>
    <template #footer>
      <div class="text-center">
        <el-button :icon="Close" @click="close">取消</el-button>
      </div>
    </template>
  </op-dialog>
</template>
