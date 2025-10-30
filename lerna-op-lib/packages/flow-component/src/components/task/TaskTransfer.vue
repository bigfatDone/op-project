<template>
  <div>
    <el-form :model="params" ref="ruleForm" @submit.native.prevent>
      <el-row :gutter="20">
        <el-col :span="6" v-if="firstMounted">
          <el-form-item> <op-classify-select v-model="params.marketClassify" :multiple="false" /> </el-form-item
        ></el-col>
        <el-col :span="6">
          <el-form-item prop="processInstanceName">
            <el-input
              placeholder="请输入移交人、被移交人关键字"
              v-model="params.searchKeyWord"
              clearable
              @keyup.enter.native="reload"
            /> </el-form-item
        ></el-col>
        <el-col :span="6">
          <el-button size="small" plain type="primary" @click="reload">查询</el-button>
          <el-button size="small" plain type="primary" @click="exportOut">导出</el-button>
          <el-button size="small" v-if="canAddTransfer" plain type="primary" icon="el-icon-plus" @click="add"
            >添加</el-button
          >
        </el-col>
      </el-row>
    </el-form>
    <op-table :data="data" stripe border height="490" size="small" ref="taskTable">
      <op-column type="index" width="60" align="center" label="序号" fixed="left" />
      <op-column prop="marketClassifyName" label="所属事业线" />
      <op-column prop="toBeTransitionUserName" label="移交人" />
      <op-column prop="receiverName" label="接收人" />
      <op-column prop="creator" label="操作人" />
      <op-column prop="createDt" label="移交时间">
        <template v-slot="{ row }">
          {{ row.createDt | formatDate }}
        </template>
      </op-column>
      <op-column prop="reason" label="移交原因" />
      <op-column label="操作" width="180">
        <template v-slot="{ row }">
          <el-button type="text" @click="toDetail(row)">移交明细</el-button>
        </template>
      </op-column>
    </op-table>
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
    <add-task-transfer-dialog
      :rolePlatformType="rolePlatformType"
      :tenantId="tenantId"
      :hiddenAssignee="hiddenAssignee"
      :hiddenComment="hiddenComment"
      ref="addTaskTransferDialog"
      @handleSuccess="reload"
    ></add-task-transfer-dialog>
    <detail-task-transfer-dialog
      :hiddenAssignee="hiddenAssignee"
      :hiddenComment="hiddenComment"
      ref="detailTaskTransferDialog"
    ></detail-task-transfer-dialog>
  </div>
</template>

<script>
import Task from '../../api/task'
import Uc from '../../api/uc'
import Utils from '../../helper/utils'
import { downloadBlob } from '../../helper/utils'
import AddTaskTransferDialog from './AddTaskTransferDialog.vue'
import DetailTaskTransferDialog from './DetailTaskTransferDialog.vue'
export default {
  name: 'task-transfer',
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
    canAddTransfer: {
      // 添加移交权限
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      firstMounted: false,
      data: [],
      total: 0,
      params: {
        marketClassify: [],
        searchKeyWord: '',
        pageNo: 1,
        pageSize: 20,
      },
    }
  },
  components: {
    AddTaskTransferDialog,
    DetailTaskTransferDialog,
  },
  filters: {
    formatDate: Utils.formatDate,
  },
  async mounted() {
    await this.getDitByDitTypes()
    this.reload()
  },
  methods: {
    reload() {
      this.params.pageNo = 1
      this.loadData()
    },
    async getDitByDitTypes() {
      let userInfo = JSON.parse(sessionStorage.getItem('currentUser'))
      if (userInfo.authorities.some(i => i.authority == 'marketClassifyManager')) {
        this.params.marketClassify = userInfo.attributes.businessLineId ? [userInfo.attributes.businessLineId] : []
      } else {
        let res = await Uc.getDitByDitTypes({ typeList: ['ROOT_market_classify'] })
        this.params.marketClassify = res.ROOT_market_classify[0] ? [res.ROOT_market_classify[0].value] : []
      }
      this.firstMounted = true
    },
    async loadData() {
      const loading = this.$loading()
      const option = { ...this.params }
      if (option.marketClassify) {
        option.marketClassify = option.marketClassify[0]
      }
      let res = await Task.taskTransferPage(option).finally(() => loading.close())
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
    // 导出
    async exportOut() {
      const loading = this.$loading()
      const option = { ...this.params }
      if (option.marketClassify) {
        option.marketClassify = option.marketClassify[0]
      }
      let flie = await Task.exportTaskTransferPage(option).finally(() => loading.close())
      downloadBlob(flie, '任务移交.xlsx')
    },
    add() {
      this.$refs.addTaskTransferDialog.show()
    },
    toDetail(row) {
      this.$refs.detailTaskTransferDialog.show(row)
    },
  },
}
</script>
