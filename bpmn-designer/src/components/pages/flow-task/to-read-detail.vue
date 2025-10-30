<template>
  <div v-if="detail" class="to-read-detail">
    <form-content :instId="detail.processInstanceId" :readOnly="true"></form-content>
    <flow-record ref="flowRecord" :instId="detail.processInstanceId"></flow-record>
    <flow-diagram :instId="detail.processInstanceId"></flow-diagram>
    <flow-action
      :toReadId="toReadId"
      :taskId="detail.taskId"
      :is-manage="type === 'UN_TO_READE'"
      :instId="detail.processInstanceId"
      :activityId="detail.activityId"
      @handle-success="reload"
      @handle-back="$router.back()"
    />
  </div>
</template>

<script>
import { Task } from '@/api';
import { handleBusinessPage } from '@/helper/path'

export default {
  name: 'to-read-detail',
  data() {
    return {
      detail: null,
      toReadId: null,
      type: "",
    };
  },
  mounted() {
    this.toReadTaskDetail();
  },
  methods: {
    async toReadTaskDetail() {
      const { toReadId, from } = this.$route.query || { toReadId: null };
      this.type = from
      this.toReadId = toReadId;
      const loading = this.__Loading();
      const { status, data } = await this.$request()
        .get(Task.toReadTaskDetail, {
          id: toReadId,
          type: 'PC',
        })
        .finally(() => loading.close());
      if (status) {
        this.detail = data;
      }
    },
    async reload() {
      await this.toReadTaskDetail();
      await this.$refs.flowRecord.getCommentList();
      await this.$forceUpdate();
    },
  },
};
</script>

<style lang="scss" scoped>
.to-read-detail {
  padding-bottom: 180px;
  overflow: auto;
  height: 100%;
}
.feedback-form {
  display: none;
  border-top-right-radius: 20px;
  border-top-left-radius: 20px;
  width: calc(100% - 210px);
  height: 180px;
  background-color: #ffffff;
  position: fixed;
  bottom: 0;
  right: 0;
  box-shadow: 5px 5px 10px 5px rgba(59, 130, 246, 0.5);
}
</style>
