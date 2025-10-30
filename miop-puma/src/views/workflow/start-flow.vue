<template>
  <div class="start-flow">
    <form-content :flowKey="flowKey" :draftId="draftId" :type="platform"></form-content>
    <process-start
      :flowKey="flowKey"
      :flowId="flowId"
      :draftId="draftId"
      @handle-success="onSubmit"
      @handle-back="customBack"
      @handle-draft="onSaveDraft"
    ></process-start>
  </div>
</template>

<script>
import Mixin from '@/views/workflow/mixin'
export default {
  name: 'start-flow',
  mixins: [Mixin],
  data() {
    return {
      flowKey: null,
      flowId: null,
      draftId: null,
    }
  },
  created() {
    const { flowKey, flowId, draftId } = this.$route.query
    this.flowKey = flowKey
    this.flowId = flowId
    this.draftId = draftId
  },
  methods: {
    back() {
      this.$router.back()
    },
    onSaveDraft() {
      this.$message.success('保存草稿成功！')
    },
    onSubmit(data) {
      this.$message.success('提交成功！')
      this.customBack()
    },
  },
}
</script>

<style lang="scss" scoped>
.start-flow {
  @apply box-border h-screen overflow-y-auto pb-40 overflow-x-hidden;
  .process-start {
    @apply border-t border-l-0 border-r-0 border-b-0 border-solid;
  }
}
::v-deep {
  .form-content__container {
    @apply px-5;
  }
}
</style>
