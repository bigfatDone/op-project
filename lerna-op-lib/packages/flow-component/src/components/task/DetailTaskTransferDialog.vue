<template>
  <el-dialog
    :visible.sync="dialogVisible"
    title="任务移交明细"
    width="85%"
    class="detail-task-transfer-dialog"
    append-to-body
    :before-close="close"
  >
    <el-container>
      <el-header class="middle-header">
        <el-form :model="params" ref="taskForm" @submit.native.prevent label-width="120px">
          <el-row :gutter="20">
            <el-col :span="6">
              <el-form-item label="移交人:" required>
                <div>{{ row.toBeTransitionUserName }}</div>
              </el-form-item></el-col
            >
            <el-col :span="6">
              <el-form-item label="接收人:" required>
                <div>{{ row.receiverName }}</div>
              </el-form-item></el-col
            >
          </el-row>
          <el-row :gutter="20">
            <el-col :span="8">
              <el-form-item label="移交原因:" required>
                <div>{{ row.reason }}</div>
              </el-form-item></el-col
            >
          </el-row>
        </el-form>
      </el-header>
      <el-main style="padding: 0">
        <el-table :data="data" v-loading="loading" ref="table" stripe border height="490" size="small">
          <el-table-column type="index" width="60" align="center" label="序号" fixed="left" />
          <el-table-column prop="processInstanceName" label="流程标题" align="center" :min-width="300">
            <template v-slot="{ row }">
              <el-link type="primary" @click="dynamicDialogShow(row)" title="查看详情">{{
                row.processInstanceName
              }}</el-link>
            </template>
          </el-table-column>
          <el-table-column prop="processInstanceId" align="center" label="编号" />
          <el-table-column prop="activityName" align="center" label="当前节点名称" />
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
    <template #footer>
      <el-button style="margin-left: auto" @click="close">关闭</el-button>
    </template>
    <dynamic-dialog title="待办任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_TO_DO" />
    <dynamic-dialog title="传阅任务详情" componentId="FlowTaskToReadDetail" ref="dynamicDialog_TO_READ" />
    <dynamic-dialog title="会签任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_COUNTERSIGN" />
    <dynamic-dialog title="沟通任务详情" componentId="FlowTaskTodoDetail" ref="dynamicDialog_COMMUNICATING" />
  </el-dialog>
</template>

<script>
import Task from '../../api/task'
import Utils from '../../helper/utils'
import DynamicDialog from '@/components/dialog/DynamicDialog'
export default {
  name: 'detail-task-transfer-dialog',
  props: {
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
      loading: false,
      dialogVisible: false,
      row: {},
      params: {
        id: '',
        pageNo: 1,
        pageSize: 20,
      },
    }
  },
  components: {
    DynamicDialog,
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
      return types[val.toUpperCase()] || val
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
    show(data) {
      this.dialogVisible = true
      this.row = data
      this.params.relaTransitionTaskId = data.id
      this.reload()
    },
    close() {
      this.dialogVisible = false
      this.reset()
    },
    confirm() {},
    reset() {
      this.params.pageNo = 1
      this.total = 0
    },
    reload() {
      this.params.pageNo = 1
      this.loadData()
    },
    async loadData() {
      this.loading = true
      const option = { ...this.params }
      let res = await Task.taskTransferDetail(option).finally(() => (this.loading = false))
      let { status, data } = res
      if (status) {
        this.data = data.records
        this.total = data.total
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
<style>
.detail-task-transfer-dialog .el-dialog {
  margin-top: 30px !important;
}
.detail-task-transfer-dialog .middle-header {
  height: 120px !important;
}
</style>
