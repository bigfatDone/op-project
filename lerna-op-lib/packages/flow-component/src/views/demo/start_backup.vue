<template>
  <div style="padding: 15px 30px;">
    <form-content
      :flowKey="flowKey"
      :draftId="draftId"
      :flowId="flowId"
    ></form-content>
    <process-start
      :flowKey="flowKey"
      :flowId="flowId"
      :draftId="draftId"
      @handle-error="onError"
      @handle-success="back"
      @handle-back="back"
    ></process-start>
  </div>
</template>
<script>
import { defineComponent } from 'vue-demi'

export default defineComponent({
  data() {
    return {
      flowKey: null,
      flowId: null,
      draftId: null,
      formData: null,
    }
  },
  async created() {
    const { flowKey, flowId, draftId } = this.$route.query
    this.flowKey = flowKey
    this.flowId = flowId
    this.draftId = draftId
  },
  methods: {
    onError(message) {
      console.log(arguments)
      this.$message.error(message)
    },
    back(message) {
      message && this.$message.success(message)
      this.$router.back()
    },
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
}
</style>
