<template>
  <div style="padding-bottom: 4em">
    <el-scrollbar style="height: calc(100vh - 120px); overflow-y: auto; overflow-x: hidden">
      <form-content :flowKey="flowKey" :draftId="draftId" :flowId="flowId" @onLoadDetail="onLoadDetail">
        <template #headLeft>
          <el-button size="mini" @click="$router.back()" round plain>返回</el-button>
        </template>
      </form-content>
    </el-scrollbar>
    <process-start
      :flowKey="flowKey"
      :flowId="flowId"
      :draftId="draftId"
      :formHtml="formHtml"
      :gateway-path="formDataGateway"
      @handle-error="onError"
      @handle-success="handleSuccess"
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
      formHtml: null,
      formDataGateway: null,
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
    back() {
      this.$router.back()
    },
    handleSuccess(data) {
      console.log('success', data)
    },
    onLoadDetail(formHtml) {
      this.formHtml = formHtml
      this.formDataGateway = formHtml.formDataGateway || ''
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
.form-content__header {
  width: calc(100vw - 220px) !important;
}
.el-scrollbar {
  &__wrap {
    overflow-y: auto;
    overflow-x: hidden !important;
  }
}
</style>
