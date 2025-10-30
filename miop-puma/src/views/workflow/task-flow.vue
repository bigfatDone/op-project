<template>
  <div class="task-flow">
    <form-content v-if="taskDetail" :taskId="taskId" :type="platform"></form-content>
    <flow-record :instId="instId" v-if="taskDetail" :type="platform"></flow-record>
    <flow-diagram :instId="instId" v-if="taskDetail"></flow-diagram>
    <flow-action
      v-if="taskDetail"
      :taskId="taskId"
      :instId="instId"
      :buttonList="buttonList"
      :nextActivityNodeList="nextActivityNodeList"
      :activityId="taskDetail.activityId"
      @handle-success="customBack"
      @handle-back="customBack"
    ></flow-action>
  </div>
</template>

<script>
import taskApi from '@/api/workflow/task'
import Mixin from '@/views/workflow/mixin'
export default {
  name: 'task-flow',
  mixins: [Mixin],
  data() {
    return {
      taskId: '',
      instId: '',
      taskDetail: '',
      buttonList: [],
      nextActivityNodeList: [],
    }
  },
  async created() {
    const { taskId } = this.$route.params
    this.taskId = taskId
    this.instId = this.$route.query.instId
    this.taskDetail = await taskApi.taskDetail({
      id: taskId,
      type: 'PC',
    })
    if (this.taskDetail.buttonList) {
      this.buttonList = this.taskDetail.buttonList || []
    }
    if (this.taskDetail && this.taskDetail.nextActivityNodeList) {
      this.nextActivityNodeList = this.taskDetail.nextActivityNodeList || []
    }
  },
  methods: {
    onError(message, type, data) {
      console.log(type)
      console.log(arguments)
      this.$message.error(message)
    },
    back() {
      this.$router.back()
    },
  },
}
</script>

<style lang="scss" scoped>
.task-flow {
  @apply h-screen overflow-y-auto overflow-x-hidden;
  ::v-deep {
    // 表单内边距
    .form-content__container {
      @apply px-5;
    }
    .flow-diagram__container {
      width: 100vw !important;
      height: auto !important;
      padding: 10px;
      img {
        width: 100%;
        height: auto;
      }
    }
  }
}
</style>
