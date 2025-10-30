<template>
  <div class="process-info">
    <div class="summary">
      <span class="text">流程编码：{{ data.id }}</span>
      <span class="text">审批状态：{{ data.statusName }}</span>
      <el-button @click="openDetail(data.id)" type="primary" size="mini"
        >查看表单</el-button
      >
      <slot name="buttons"></slot>
    </div>
    <div>
      <div class="text">处理记录：</div>
      <flow-record :instId="data.id" :hidden-title="true"></flow-record>
    </div>
  </div>
</template>
<script>
import baseUrlInst from '../../../../request/baseURL'
export default {
  name: 'ProcessSummary',
  props: {
    data: {
      type: Object,
      default: () => {},
    },
  },
  methods: {
    openDetail(id) {
      // TODO: 后续要换成新的通用工作流页面
      const flowUrl = baseUrlInst.getBaseUrl().flowCenter
      window.open(flowUrl + '/work-flow/instance-flow?instId=' + id)
    },
  },
}
</script>
<style lang="postcss" scoped>
.process-info {
  /* padding-left: 58px; */
}
.process-info .summary span {
  padding-right: 2em;
}
.process-info .text {
  font-weight: 600;
}
</style>
