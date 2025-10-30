<script lang="ts" setup>
// import miopFlowCenter from '@/api/flowCenter'
import { useRoute } from 'vue-router'
// import eventBus from '@/views/electronicSignature/components/eventbus'
import { OpFlowDiagramPc, OpFlowRecordPc } from '@oppein/flow-component-plus'
import { computed } from 'vue'

const props = defineProps({
  instId: String,
})

const route = useRoute()
const showEleFlow = computed(() => !route.query.hideEleFlow)
</script>
<template>
  <div v-if="showEleFlow" class="eleFlow">
    <template v-if="instId">
      <op-flow-record-pc class="flowRecord" :inst-id="instId" />
      <op-flow-diagram-pc class="flowDiagram" :inst-id="instId" />
    </template>
  </div>
</template>
<style lang="scss" scoped>
.flowRecord {
  height: unset !important;
  margin-left: 150px;
  :deep(.el-table) {
    height: unset !important;
  }
  :deep(.el-table__inner-wrapper) {
    height: unset !important;
  }
}
.flowDiagram {
  margin-left: 150px;
}
</style>
