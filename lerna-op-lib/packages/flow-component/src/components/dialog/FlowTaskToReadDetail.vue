<template>
  <div v-if="detail">
    <form-content :instId="detail.processInstanceId" readOnly></form-content>
    <flow-record
      ref="flowRecord"
      :hiddenAssignee="hiddenAssignee"
      :hiddenComment="hiddenComment"
      :instId="detail.processInstanceId"
    ></flow-record>
    <flow-diagram :instId="detail.processInstanceId"></flow-diagram>
    <flow-action
      is-manage
      :toReadId="detail.id"
      :taskId="detail.taskId"
      :instId="detail.processInstanceId"
      @handle-back="close"
    />
  </div>
</template>

<script>
export default {
  name: 'FlowTaskToReadDetail',
  data() {
    return {
      detail: null,
      hiddenComment: false,
      hiddenAssignee: false,
    }
  },
  methods: {
    setValue({ detail, hiddenComment, hiddenAssignee }) {
      this.detail = detail
      this.hiddenComment = hiddenComment
      this.hiddenAssignee = hiddenAssignee
    },
    close() {
      this.$emit('close')
    },
  },
}
</script>

<style scoped></style>
