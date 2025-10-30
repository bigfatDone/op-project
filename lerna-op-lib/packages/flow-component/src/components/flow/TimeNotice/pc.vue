<template>
  <div class="time-notice" v-if="isShow">
    <div class="des">
      <div v-if="taskId">
        已用时：<span :style="{ color: filterColor() }">{{ taskTime.inFactUsingDay }}</span> 天 ，应在{{
          taskTime.standardFinishDay
        }}天内处理 ； 流程完结标准周期：{{ taskTime.processInstanceTimeNotice.standardFinishDay }}天 ， 已用时：<span>{{
          taskTime.processInstanceTimeNotice.inFactUsingDay
        }}</span>
        天
      </div>
      <div v-if="instId">
        流程完结标准周期：{{ taskTime.standardFinishDay }} 天 ，
        {{ taskDetail.processStatus == 'APPLYING' ? '已用时' : '实际用时' }}:
        <span> {{ taskTime.inFactUsingDay }}</span> 天
      </div>
    </div>
  </div>
</template>
<script>
import taskApi from '@/api/task'
export default {
  name: 'time-notice',
  props: {
    taskId: String,
    instId: String,
    taskDetail: Object,
  },
  data() {
    return {
      isShow: false,
      taskTime: {
        standardFinishDay: 0,
        inFactUsingDay: 0,
        processInstanceTimeNotice: {
          standardFinishDay: 0,
          inFactUsingDay: 0,
        },
        statusList: ['APPLYING', 'END', 'STOP'],
      },
    }
  },
  created() {
    this.getDetail()
  },
  methods: {
    filterColor() {
      return Number(this.taskTime.inFactUsingDay) > Number(this.taskTime.standardFinishDay) ? 'red' : ''
    },
    async getDetail() {
      // 获取任务用时提醒
      if (this.taskId) {
        this.isShow = false
        let res = await taskApi
          .taskTimeNotice({
            taskId: this.taskId,
          })
          .finally(() => (this.isShow = true))
        if (res.status) this.taskTime = res.data
      }
      if (this.instId) {
        this.isShow = false
        let res = await taskApi
          .processInstanceTimeNotice({
            processInstanceId: this.instId,
          })
          .finally(() => (this.isShow = true))
        if (res.status) this.taskTime = res.data
      }
    },
  },
}
</script>
<style lang="scss" scoped>
.time-notice {
  float: right;
  position: fixed;
  margin-top: 72px;
  right: 0;
  z-index: 999;
  .des {
    background-color: #409eff;
    color: white;
    height: 45px;
    line-height: 45px;
    font-size: 15px;
    transform: skewX(-40deg);
    margin-right: 80px;
    div {
      transform: skewX(40deg);
      padding: 0 20px;
    }
  }
}
</style>
