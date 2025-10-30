<template>
  <div style="overflow: auto; padding: 15px 30px">
    <form-content v-if="taskDetail" :taskId="taskId" toReader @onLoadDetail="onLoadDetail"></form-content>
    <!-- <el-alert v-else title="表单数据获取失败，请联系管理员！" /> -->
    <flow-record :instId="instId" v-if="taskDetail"></flow-record>
    <processing-task-prev-record :instId="instId" />
    <flow-diagram :instId="instId" v-if="taskDetail"></flow-diagram>
    <flow-action
      v-if="taskDetail"
      :taskId="taskId"
      :instId="instId"
      :buttonList="buttonList"
      :taskDetail="taskDetail"
      :on-before-action="onAfterSetParams"
      @handle-success="back"
      @handle-back="back"
      @handle-error="onError"
    ></flow-action>
  </div>
</template>
<script>
import { defineComponent } from 'vue-demi'
import taskApi from '@/api/task'
import { getClientType } from '../../helper/env'
export default defineComponent({
  data() {
    return {
      taskId: '',
      instId: '',
      taskDetail: '',
      buttonList: [],
    }
  },
  async created() {
    const { taskId } = this.$route.params
    this.taskId = taskId
    this.instId = this.$route.query.instId
    const loading = this.$loading()
    this.taskDetail = await taskApi
      .taskDetail({
        id: taskId,
        type: getClientType(),
      })
      .finally(() => loading.close())
    if (this.taskDetail && this.taskDetail.buttonList) {
      this.buttonList = this.taskDetail.buttonList || []
    }
  },
  methods: {
    onError(message, type, data) {
      console.log(message, type, data)
      console.log(arguments)
      this.$message.error(message)
    },
    back(message, type) {
      message && this.$message.success(message)
      console.log(arguments)
      this.$router.back()
    },
    onLoadDetail(val) {
      console.log(val)
    },
    onAfterSetParams(type, params, Base64) {
      console.log(type, params)
    },
  },
})
</script>
<style lang="scss">
.content {
  box-shadow: 0px -1px 6px 2px #eee;
}
.flow-action {
  position: sticky;
  bottom: 0;
  left: 0;
  right: 0;
}
</style>
