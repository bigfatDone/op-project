<template>
  <div>
    <FormContent instId="660889824974503936" :readOnly="true"></FormContent>
  </div>
</template>
<script>
import FlowRecord from '@/components/flow/FlowRecord'
import FlowAction from '@/components/flow/FlowAction'
import FormContent from '@/components/form/FormContent'
import { defineComponent } from 'vue-demi'

export default defineComponent({
  components: {
    FlowRecord,
    FlowAction,
    FormContent,
  },
})
</script>
<style lang="scss">
.content {
  box-shadow: 0px -1px 6px 2px #eee;
}
.flow-action {
  position: fixed;
  bottom: 0;
  left: 0;

  // padding: 0 1em;
}
</style>
