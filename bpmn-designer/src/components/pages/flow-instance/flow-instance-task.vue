<template>
  <div class="flow-instance-task">
    <form-content v-if="taskDetail" :taskId="taskId" :task-detail="taskDetail"></form-content>
    <flow-record :instId="instId" v-if="taskDetail"></flow-record>
<!--    <processing-task-prev-record :instId="instId" />-->
    <flow-diagram :instId="instId" v-if="taskDetail"></flow-diagram>
    <flow-action
      ref="flowAction"
      v-if="taskDetail"
      :taskDetail="taskDetail"
      :taskId="taskId"
      :instId="instId"
      :buttonList="buttonList"
      :activityId="taskDetail.activityId"
      :nextActivityNodeList="nextActivityNodeList"
      @handle-success="back"
      @handle-error="onError"
      @handle-back="back"
    ></flow-action>
  </div>
</template>
<script>
import { Task } from '@/api';

export default {
  name: 'flowInstanceTask',
  data() {
    return {
      taskId: '',
      instId: '',
      taskDetail: '',
      buttonList: [],
      nextActivityNodeList: [],
    };
  },
  async created() {
    const { taskId } = this.$route.params;
    this.taskId = taskId;
    this.instId = this.$route.query.instId;
    this.taskDetail = await this.$request()
      .get(Task.task, {
        id: taskId,
        type: 'PC',
      })
      .then((resp) => resp.data);
    if (this.taskDetail) {
      this.buttonList = this.taskDetail.buttonList || [];
    }
    if (this.taskDetail && this.taskDetail.nextActivityNodeList) {
      this.nextActivityNodeList = this.taskDetail.nextActivityNodeList || []
    }
  },
  methods: {
    back(message, type) {
      if (type === 'TO_READ') {
        this.$refs.flowAction.getCommentList();
        this.$forceUpdate();
        return;
      }
      message && this.__Success( message);
      this.$router.back();
    },
    onError(message) {
      this.__Error(message);
    },
  },
};
</script>
<style lang="scss" scoped>
.flow-instance-task{
  height: 100%;
  overflow-y: auto;
}
::v-deep{
  .content {
    box-shadow: 0px -1px 6px 2px #eee;
  }
  .flow-action {
    position: sticky;
    bottom: 0;
    right: 0;
    z-index: 99;
  }
  .flow-diagram{
    overflow: auto;
  }
}
</style>
