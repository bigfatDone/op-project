<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="添加任务移交"
    width="90%"
    class="add-task-transfer-dialog"
    append-to-body
    :before-close="close"
  >
    <el-container>
      <el-container>
        <el-header class="middle-header">
          <el-form :model="params" ref="taskForm" @submit.native.prevent>
            <el-row :gutter="20">
              <el-col :span="8" v-if="dialogVisible">
                <el-form-item required label="移交人" label-width="100px">
                  <op-user-selector
                    class="user-input"
                    :appendToBody="true"
                    :single="true"
                    leave
                    v-model="params.userName"
                    :config="{ id: 'user.id', account: 'user.account' }"
                    @onConfirm="onConfirmSelector"
                  /> </el-form-item
              ></el-col>
              <el-col :span="7">
                <el-form-item prop="processInstanceId">
                  <el-input
                    placeholder="请输入编码精确查询"
                    v-model="params.processInstanceId"
                    clearable
                    @keyup.enter.native="reload"
                  /> </el-form-item
              ></el-col>
              <el-col :span="7">
                <el-form-item prop="processInstanceName">
                  <el-input
                    placeholder="请输入标题关键字"
                    v-model="params.processInstanceName"
                    clearable
                    @keyup.enter.native="reload"
                  /> </el-form-item
              ></el-col>
              <el-col :span="8">
                <el-form-item prop="processDefinitionName" label-width="100px">
                  <el-input
                    placeholder="请输入流程定义关键字"
                    v-model="params.processDefinitionName"
                    clearable
                    @keyup.enter.native="reload"
                  /> </el-form-item
              ></el-col>
              <el-col :span="6">
                <el-button size="small" plain type="primary" @click="reload">查询</el-button>
              </el-col>
            </el-row>
          </el-form>
        </el-header>
        <el-main style="padding: 0">
          <el-table
            v-if="dialogVisible"
            :data="data"
            v-loading="loading"
            ref="selectorTable"
            stripe
            border
            height="490"
            :row-key="row => row.id"
            class="selector-table"
            size="small"
            @select="handleTableSelect"
            @select-all="handleTableSelect"
          >
            <el-table-column type="selection" align="center" width="45"></el-table-column>
            <el-table-column type="index" width="60" align="center" label="序号" fixed="left" />
            <el-table-column prop="processInstanceName" label="流程标题" align="center" :min-width="300">
              <template v-slot="{ row }">
                <el-link type="primary" @click="dynamicDialogShow(row)" title="查看详情">{{
                  row.processInstanceName
                }}</el-link>
              </template>
            </el-table-column>
            <el-table-column prop="processInstanceId" align="center" label="编号" />
            <el-table-column prop="taskName" align="center" label="当前节点名称" />
            <el-table-column prop="processDefinitionName" align="center" label="流程定义名称" width="220" />
            <el-table-column prop="type" align="center" label="任务类型">
              <template v-slot="{ row }">
                <el-tag :type="row.type | taskStatus">
                  {{ row.type | taskType }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </el-main>
        <el-footer height="50px">
          <el-pagination
            style="text-align: right"
            @size-change="handleSizeChange"
            @current-change="handleCurrentChange"
            :current-page="params.pageNo"
            :page-sizes="[20, 50, 100]"
            :page-size="params.pageSize"
            layout="total, sizes, prev, pager, next, jumper"
            :total="total"
          >
          </el-pagination>
        </el-footer>
      </el-container>
      <el-aside width="280px" class="select-aside">
        <el-header class="select-header">
          <span style="font-size: 14px">已选择</span>
        </el-header>
        <div class="select-tree-div">
          <el-tag v-for="item of selects" :key="item.id" class="item" closable @close="removeItem(item)">{{
            item.id + '-' + item.taskName
          }}</el-tag>
        </div>
      </el-aside>
    </el-container>
    <template #footer>
      <el-button style="margin-left: auto" @click="close">关闭</el-button>
      <el-button type="primary" @click="confirm">移交</el-button>
    </template>
    <task-transfer-user-dialog ref="taskTransferUserDialog" @handleSuccess="handleSuccess"></task-transfer-user-dialog>
    <dynamic-dialog title="待办任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_TO_DO" />
    <dynamic-dialog title="传阅任务详情" componentId="FlowTaskToReadDetail" ref="dynamicDialog_TO_READ" />
    <dynamic-dialog title="会签任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_COUNTERSIGN" />
    <dynamic-dialog title="沟通任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_COMMUNICATING" />
  </el-dialog>
</template>

<script>
import Task from '../../api/task'
import Utils from '../../helper/utils'
import TaskTransferUserDialog from './TaskTransferUserDialog'
import DynamicDialog from '@/components/dialog/DynamicDialog'
export default {
  name: 'add-task-transfer-dialog',
  props: {
    rolePlatformType: {
      type: String,
      default: 'ASSP',
    },
    tenantId: {
      type: String,
      default: 'ASSP',
    },
    hiddenAssignee: {
      // 隐藏处理人
      type: Boolean,
      default: false,
    },
    hiddenComment: {
      // 隐藏处理意见
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      data: [],
      formatDate: Utils.formatDate,
      total: 0,
      selects: [],
      loading: false,
      dialogVisible: false,
      user: {},
      params: {
        userName: '',
        processInstanceId: '',
        processInstanceName: '',
        processDefinitionName: '',
        pageNo: 1,
        pageSize: 20,
        orderDescs: [
          {
            col: 'createDt',
            desc: true,
          },
        ],
      },
    }
  },
  components: {
    TaskTransferUserDialog,
    DynamicDialog,
  },
  computed: {
    curSelectedRowIds() {
      if (this.selects && this.selects.length > 0) {
        return this.selects.map(item => item.id)
      } else {
        return []
      }
    },
  },
  filters: {
    taskType(val) {
      const types = {
        TO_READ: '传阅',
        TO_DO: '待办',
        COMMUNICATION: '沟通',
        COMMUNICATING: '沟通中',
        COUNTERSIGN: '会签',
      }
      return types[val] || val
    },
    taskStatus(val) {
      const types = {
        TO_READ: 'primary',
        COMMUNICATION: 'primary',
        TO_DO: 'success',
      }
      return types[val] || val
    },
  },
  methods: {
    handleSuccess() {
      this.close()
      this.$emit('handleSuccess')
    },
    show() {
      this.dialogVisible = true
    },
    close() {
      this.dialogVisible = false
      this.reset()
    },
    confirm() {
      if (!this.params.userName) {
        this.$message.warning('请选择移交人！')
        return
      }
      if (!this.selects || this.selects.length == 0) {
        this.$message.warning('请勾选需要移交任务！')
        return
      }
      this.$refs.taskTransferUserDialog.show({
        user: this.user,
        selects: this.selects,
      })
    },
    reset() {
      this.selects = []
      this.user = {}
      this.syncCheckedStatus()
      this.data = []
      this.total = 0
      this.params.pageNo = 1
      this.params.userName = ''
      this.params.processInstanceId = ''
      this.params.processInstanceName = ''
      this.params.processDefinitionName = ''
    },
    onConfirmSelector(user) {
      if (!user || !Array.isArray(user)) return
      this.user = user[0]
      this.params.userName = this.user.name
      this.reload()
    },
    reload() {
      this.params.pageNo = 1
      this.loadData()
    },
    async loadData() {
      if (!this.params.userName) {
        this.$message.warning('请选择移交人！')
        return
      }
      this.loading = true
      const option = { ...this.params }
      option.rolePlatformType = this.rolePlatformType
      option.tenantId = this.tenantId
      let res = await Task.taskPageManage(option).finally(() => (this.loading = false))
      let { status, data } = res
      if (status) {
        this.data = data.records
        this.total = data.total
        this.syncCheckedStatus()
      }
    },
    handleSizeChange(size) {
      this.params.pageSize = size
      this.loadData()
    },
    handleCurrentChange(pageNo) {
      this.params.pageNo = pageNo
      this.loadData()
    },
    removeItem(item) {
      this.selects.remove(item)
      this.syncCheckedStatus()
    },
    handleTableSelect() {
      this.syncSelection2selects()
    },
    syncSelection2selects() {
      let selectorTable = this.$refs.selectorTable
      // 复制一份当前已选数据
      let tmpSelects = [...this.selects]
      // 先将当前页中的数据从已选数据中移除
      // fixed Array.prototype.remove 补丁时效bug，原因是 item object 不相等，返回索引均为-1
      const __remove = function (list, item) {
        let index = list.findIndex(v => v.id === item.id)
        if (index > -1) {
          list.splice(index, 1)
        }
        return list
      }
      this.data.forEach(m => {
        tmpSelects = __remove(tmpSelects, m)
      })
      // 将剩余的已选数据与当前页选中的数据合并
      tmpSelects = [...tmpSelects, ...selectorTable.selection]
      // 数组去重
      this.selects = tmpSelects.unique('id')
    },
    // 同步已选数据在Table中的选中状态
    syncCheckedStatus() {
      let selectorTable = this.$refs.selectorTable
      if (!selectorTable || !selectorTable.selection) {
        throw '未获取到数据列表，无法选择数据。'
      }
      selectorTable.clearSelection()
      this.selects.length > 0 &&
        this.$nextTick(() => {
          this.data.some(n => {
            if (this.curSelectedRowIds.indexOf(n.id) > -1) {
              selectorTable.toggleRowSelection(n, true)
            }
          })
        })
    },
    dynamicDialogShow(row) {
      this.$refs[`dynamicDialog_${row.type}`].show({
        detail: row,
        hiddenAssignee: this.hiddenAssignee,
        hiddenComment: this.hiddenComment,
      })
    },
  },
}
</script>
<style lang="postcss">
.add-task-transfer-dialog .selector-table {
  width: 100%;
}
.add-task-transfer-dialog .middle-header {
  height: 120px !important;
}

.add-task-transfer-dialog .selector-table {
  width: 100%;
}

.add-task-transfer-dialog .select-aside {
  border-left: 1px solid #eee;
}

.add-task-transfer-dialog .select-header {
  border-bottom: 1px solid #eee;
  height: 52px !important;
}

.add-task-transfer-dialog .select-header > span {
  padding: 10px 0;
  line-height: 53px;
}

.add-task-transfer-dialog .select-tree-div {
  height: 500px;
  overflow-y: auto;
  .item {
    margin-top: 6px;
    margin-left: 4px;
  }
}
.add-task-transfer-dialog .select-tree-div .item {
  margin-top: 6px;
  margin-left: 4px;
}
.add-task-transfer-dialog .el-dialog {
  margin-top: 50px !important;
}
.add-task-transfer-dialog .user-input {
  line-height: 28px !important;
}
</style>
