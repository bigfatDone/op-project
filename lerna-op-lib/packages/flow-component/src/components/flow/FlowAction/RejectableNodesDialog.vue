<template>
  <el-dialog title="可驳回节点" :visible.sync="dialogVisible" append-to-body :close-on-click-modal="false" width="40%">
    <el-form v-form>
      <el-form-item label-width="100px" label="驳回指定节点:">
        <el-select v-model="node" placeholder="请选择" v-if="nodeList && nodeList.length">
          <el-option v-for="node in nodeList" :key="node.id" :label="node.name" :value="node.id"> </el-option>
        </el-select>
        <span v-else>上一个节点</span>
      </el-form-item>
      <el-form-item label-width="100px" label="驳回重提模式:" style="margin: 30px 0">
        <!-- <el-radio-group v-model="config.skipHistoryNode" :disabled="disableRejectMode"> -->
        <div class="rejeck rejeck-first">
          <el-radio class="rejeck-radio" :label="false" v-model="config.skipHistoryNode" :disabled="disableRejectMode"
            >重新审批</el-radio
          >
          <span class="rejeck-tips"><i class="el-icon-warning-outline"></i>重新提交时，已审批的需要重新审</span>
        </div>
        <div class="rejeck">
          <el-radio class="rejeck-radio" :label="true" v-model="config.skipHistoryNode" :disabled="disableRejectMode"
            >回到本节点</el-radio
          >
          <span class="rejeck-tips"><i class="el-icon-warning-outline"></i>重新提交时，已审批的无需再审</span>
        </div>
        <!-- </el-radio-group> -->
      </el-form-item>
      <el-form-item label-width="100px" label="接收人:" class="user-select" v-if="userDeprecated">
        <op-user-selector
          :appendToBody="true"
          v-model="nextUsers.name"
          single
          :config="{
            id: 'nextUsers.userId',
            name: 'nextUsers.name',
          }"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button type="info" @click="close">取消</el-button>
      <el-button type="primary" @click="onConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import taskApi from '@/api/task'
import CommonInput from './CommonInput'
import { REJECT } from './constants'
export default {
  name: 'RejectableNodesDialog',
  components: { CommonInput },
  data() {
    return {
      // 可支持脚本修改的配置
      config: {
        disableRejectMode: false,
        exceptNodes: [],
        skipHistoryNode: false,
      },
      dialogVisible: false,
      userDeprecated: false,
      node: null,
      nodeList: null,
      params: {
        rejectActivityId: null,
        taskId: null,
        processInstanceId: null,
      },
      nextUsers: {
        userId: null,
        name: null,
      },
    }
  },
  computed: {
    disableRejectMode() {
      return this.config.disableRejectMode || !this.nodeList || !this.nodeList.length
    },
  },
  methods: {
    showDialog(taskId, processInstanceId, params, config = {}) {
      const { exceptNodes, disableRejectMode, skipHistoryNode } = config
      this.config.disableRejectMode = disableRejectMode
      this.config.exceptNodes = exceptNodes
      this.config.skipHistoryNode = skipHistoryNode
      this.params = Object.assign(this.params, params || {})
      this.node = null
      this.dialogVisible = true
      this.params.taskId = taskId
      this.params.processInstanceId = processInstanceId
      this.getRejectableNodes(taskId)
    },
    async getRejectableNodes(taskId) {
      const _nodeList = (await taskApi.rejectableNodes({ taskId })) || null

      if (_nodeList) {
        // 过滤exceptNode的节点id
        this.nodeList = _nodeList.filter(node => {
          return !this.config.exceptNodes.includes(node.id)
        })
        // 仅有一个元素的时候，默认选中
        if (this.nodeList && Array.isArray(this.nodeList) && this.nodeList.length === 1) {
          this.node = this.nodeList[0].id
        }
      }
    },
    onUserConfirm(users) {
      if (!users || !users.length) return
      this.params.nextUsers = {
        userId: users[0].id,
        name: users[0].name,
      }
      this.doRejectAction()
    },
    onConfirm() {
      // 如果驳回节点处理人异常，需手动选择处理人
      if (this.userDeprecated && !this.nextUsers.userId) {
        return this.$message.warning('请选择处理人！')
      } else {
        const nextUsersObj = this.nextUsers.userId ? { nextUsers: this.nextUsers } : {}
        this.params = Object.assign(this.params, nextUsersObj)
      }
      // 没有配置默认驳回上一个节点
      if (!this.nodeList || !Array.isArray(this.nodeList)) {
        delete this.params.rejectActivityId
        this.doRejectAction()
        return
      }
      // 如有驳回节点选项，必须选择一个
      if (!this.node && Array.isArray(this.nodeList) && this.nodeList.length) {
        return this.$message.info('至少选择一个节点！')
      }
      this.params.rejectActivityId = this.node
      this.doRejectAction()
    },
    async doRejectAction(params = {}) {
      this.params.skipHistoryNode = this.config.skipHistoryNode
      let option = Object.assign(this.params, params)
      const _loading = this.$loading({
        background: 'rgba(0,0,0, 0.35)',
        text: '正在驳回...',
      })
      const resp = await taskApi.rejectAction(option).finally(() => _loading.close())
      if (resp && !resp.status && resp.code === '117024') {
        this.dialogVisible = false
        await this.$confirm('外部安装工发起的，不可驳回。', {
          title: '温馨提示',
          confirmButtonText: '我知道了！',
          showCancelButton: false,
        })
      } else {
        this.$emit('on-reject', { ...resp, type: REJECT })
        if (resp.status) {
          this.dialogVisible = false
        }
      }
    },
    close() {
      this.dialogVisible = false
      this.nextUsers = {
        userId: null,
        name: null,
      }
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-dialog__header {
}
::v-deep .el-dialog__footer {
  border-top: solid 1px #ededed;
}
::v-deep .el-dialog {
  width: 50%;
  .user-select {
    .el-form-item__content {
      margin-right: 65px;
    }
  }
}
@media screen and (max-width: 500px) {
  ::v-deep .el-dialog {
    width: 80% !important;
  }
}
@media screen and (min-width: 1024px) {
  ::v-deep .el-dialog {
    width: 600px !important;
  }
}
.rejeck {
  padding: 10px 10px;
  &-radio {
    width: 85px;
  }
  &-tips {
    font-size: 13px;
    color: #77797e;
  }
}
.rejeck-first {
  padding-top: 0px;
}
</style>
