<template>
  <div v-loading="isLoading">
    <form-content v-if="detail" :taskId="detail.taskId" :task-detail="taskDetail"></form-content>
    <flow-record
      :hiddenAssignee="hiddenAssignee"
      :hiddenComment="hiddenComment"
      :instId="detail.processInstanceId"
      v-if="detail"
    ></flow-record>
    <flow-diagram :instId="detail.processInstanceId" v-if="detail"></flow-diagram>
    <flow-action
      ref="flowAction"
      v-if="detail"
      is-manage
      :taskId="detail.taskId"
      :taskDetail="taskDetail"
      :instId="detail.processInstanceId"
      :activityId="detail.activityId"
      :buttonList="buttonList"
      :nextActivityNodeList="nextActivityNodeList"
      @handle-success="back"
      @handle-error="onError"
      @handle-back="back"
    ></flow-action>
  </div>
</template>

<script>
import taskApi from '@/api/task'
export default {
  name: 'FlowTaskTodoDetail',
  data() {
    return {
      detail: null,
      taskDetail: null,
      isLoading: false,
      hiddenComment: false,
      hiddenAssignee: false,
      buttonList: [],
      nextActivityNodeList: [],
    }
  },
  methods: {
    setValue({ detail, hiddenComment, hiddenAssignee }) {
      this.detail = detail
      this.hiddenComment = hiddenComment
      this.hiddenAssignee = hiddenAssignee
      this.getTaskDetail(detail.taskId)
    },
    async getTaskDetail(id) {
      this.isLoading = true
      this.taskDetail = await taskApi
        .taskDetail({
          id,
          type: 'PC',
        })
        .finally(() => (this.isLoading = false))
      setTimeout(() => (this.isLoading = false), 15000)
      if (this.taskDetail && this.taskDetail.buttonList) {
        this.buttonList = this.taskDetail.buttonList || []
      }
      if (this.taskDetail && this.taskDetail.nextActivityNodeList) {
        this.nextActivityNodeList = this.taskDetail.nextActivityNodeList || []
      }
    },
    back(type) {
      if (type === 'TO_READ') {
        this.$refs.flowAction.getCommentList()
        this.$forceUpdate()
        return
      }
      this.$emit('close')
    },
    onError(message) {
      console.log(message)
    },
  },
}
</script>

<style scoped></style>
