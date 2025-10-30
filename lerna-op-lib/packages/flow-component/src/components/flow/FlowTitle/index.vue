<template>
  <div>
    <el-row :gutter="20">
      <el-col :span="17" :md="17" :sm="17" :xs="24" style="padding: 0px 0px">
        <div class="header-main-title">{{ title }}</div>
        <div v-if="nodeName" style="font-size: 14px">
          <span>当前节点：{{ nodeName }}</span>
          <simple-time-notice :taskId="taskId" :instId="instId" v-if="showTimeNotice"></simple-time-notice>
        </div>
      </el-col>
      <el-col :span="7" :md="7" :sm="7" :xs="0" style="text-align: right; margin: 4px 0">
        <el-button v-if="toReader" type="primary" round plain @click="showToReadDialog">传阅</el-button>
        <el-button type="primary" round plain @click="copyTitle(title)">复制标题和链接</el-button>
        <el-button type="primary" round plain @click="showMsgDialog">查看</el-button>
      </el-col>
    </el-row>
    <msg-dialog ref="MsgDialog"></msg-dialog>
  </div>
</template>
<script>
import { defineComponent } from 'vue-demi'
import baseUrlInst from '@/request/baseURL'
import MsgDialog from '@/components/form/component/MsgDialog'
export default defineComponent({
  name: 'FlowTitle',
  components: { MsgDialog },
  props: {
    title: {
      type: String,
      default: '',
    },
    nodeName: {
      type: String,
      default: '',
    },
    instId: {
      type: String,
      default: '',
    },
    taskId: {
      type: String,
      default: '',
    },
    showTimeNotice: {
      type: Boolean,
      default: false,
    },
    toReader: {
      type: Boolean,
      default: false,
    },
  },
  methods: {
    showToReadDialog() {
      const flowActionDom = document.querySelector('#flow-action')
      console.log(flowActionDom)
      if (!flowActionDom) return
      const flowActionVm = flowActionDom.__vue__
      if (!flowActionVm) return
      flowActionVm.submitRevoke('/task/toRead')
    },
    copyTitle(title) {
      const flowUrl = baseUrlInst.getBaseUrl().flowCenter
      const href = `${flowUrl}/work-flow/instance-flow?instId=${this.instId}`
      const txt = `${title}      ${href}`
      this.$copyText(txt).then(() => {
        this.$message.success('标题和链接已复制到剪贴板中')
      })
    },
    // 打开信息弹框
    showMsgDialog() {
      this.$refs.MsgDialog.show({
        processInstanceId: this.instId,
      })
    },
  },
})
</script>

<style lang="scss" scoped>
.header-main-title {
  font-size: 15px;
  font-weight: bold;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-all;
}
</style>
