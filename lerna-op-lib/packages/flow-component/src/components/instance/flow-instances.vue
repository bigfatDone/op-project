<template>
  <div class="flow-instances">
    <el-form :model="params" ref="ruleForm">
      <el-row :gutter="10">
        <el-col :span="8">
          <el-form-item label-width="50px" label="时间">
            <el-date-picker
              placeholder="请选择开始时间"
              v-model="rangeTime"
              style="width: 100%"
              class="input-with-select"
              type="daterange"
              value-format="timestamp"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              clearable
              @change="
                time => {
                  if (Array.isArray(time)) {
                    reload({
                      startTime: time[0],
                      endTime: time[1] + 86399000,
                    })
                  } else {
                    reload({ startTime: null, endTime: null })
                  }
                }
              "
            /> </el-form-item
        ></el-col>
        <el-col :span="8">
          <el-form-item label-width="50px" label="标题" prop="name">
            <el-input
              placeholder="请输入标题关键字"
              v-model="params.name"
              style="width: 100%"
              class="input-with-select"
              clearable
              @change="name => reload({ name })"
              @clear="reload"
            /> </el-form-item
        ></el-col>
        <el-col :span="6" v-if="!simpleSearch">
          <el-form-item label="编号" label-width="50px" prop="id">
            <el-input
              placeholder="请输入编号精确查询"
              v-model="params.id"
              class="input-with-select"
              clearable
              @change="id => reload({ id })"
              @clear="reload"
            /> </el-form-item
        ></el-col>
        <el-col :span="2">
          <div style="margin-left: auto">
            <el-button size="small" plain type="primary" @click="reload">搜索</el-button>
          </div></el-col
        >
      </el-row>
    </el-form>
    <op-table :data="data">
      <op-column type="index" width="50" label="序号" fixed="left" />
      <op-column prop="name" label="标题" :min-width="400" fixed="left">
        <template v-slot="{ row }">
          <el-link type="primary" @click="dynamicDialogShow(row, 'READ_INST')" title="编辑流程">{{ row.name }}</el-link>
        </template>
      </op-column>
      <op-column prop="id" width="180" label="编号" />
      <op-column prop="tenantId" label="所属应用" width="100" />
      <op-column prop="modelKey" label="流程KEY" width="180" :sortable="true" />
      <op-column prop="starter" label="发起人" width="100" :sortable="true" />
      <op-column prop="finished" label="状态" width="100" :sortable="true">
        <template v-slot="{ row }">
          <el-tag :type="row.finished ? 'primary' : 'success'" plain>{{ row.finished ? '完成' : '进行中' }}</el-tag>
        </template>
      </op-column>
      <op-column prop="startTime" label="发起时间" hidden width="160" :sortable="true">
        <template v-slot="{ row }">
          {{ row.startTime | formatDate }}
        </template>
      </op-column>
      <op-column width="290px" label="操作">
        <template v-slot="{ row, $index }">
          <!-- 编辑 -->
          <el-button
            style="margin: 5px"
            v-for="auth in row.authList.filter(_auth => _auth.indexOf('INST') !== -1 && _auth.indexOf('READ') === -1)"
            :key="auth"
            size="mini"
            :disabled="row.finished && auth === 'HANGUP_INST'"
            @click="dynamicDialogShow(row, auth)"
            :type="auth | authTheme(!row.activable)"
            plain
            >{{ auth | authLabel(!row.activable) }}</el-button
          >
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

    <dynamic-dialog
      title="实例详情"
      componentId="FlowInstanceDetailDialog"
      ref="dynamicDialog"
      footer
      :canSave="canSave"
    />
  </div>
</template>

<script>
import ProcessInstance from '../../api/processInstance'
import Uc from '../../api/uc'
import DynamicDialog from '@/components/dialog/DynamicDialog'
import Utils from '../../helper/utils'
import { HANDLE_ROUTER, UNKNOWN_ERROR } from '../flow/FlowAction/constants'
import { doHandleToEmitOrToast, hasHandleToEmit } from '../../request/utils'
const AUTH_TYPE = {
  READ_TASK: 'READ_TASK', // 任务查看
  READ_INST: 'READ_INST', // 实例查看
  EDIT_INST: 'EDIT_INST', // 实例编辑
  HANGUP_INST: 'HANGUP_INST', // 实例挂起
  END_INST: 'END_INST', // 实例终止
  DEL_INST: 'DEL_INST', // 实例删除
}
const authTypeObjList = [
  {
    label: '任务查看',
    value: AUTH_TYPE.READ_TASK,
    theme: 'primary',
  },
  {
    label: '查看',
    value: AUTH_TYPE.READ_INST,
    theme: 'primary',
  },
  {
    label: '编辑',
    value: AUTH_TYPE.EDIT_INST,
    theme: 'primary',
  },
  {
    label: '挂起',
    value: AUTH_TYPE.HANGUP_INST,
    theme: 'warning',
  },
  {
    label: '终止',
    value: AUTH_TYPE.END_INST,
    theme: 'danger',
  },
  {
    label: '删除',
    value: AUTH_TYPE.DEL_INST,
    theme: 'danger',
  },
]
export default {
  name: 'flow-instances',
  props: {
    rolePlatformType: {
      type: String,
      default: 'ASSP',
    },
    tenantId: {
      type: String,
      default: 'ASSP',
    },
    isSuspend: {
      type: Boolean,
      default: false,
    },
    canDelete: {
      type: Boolean,
      default: false,
    },
    canViewDiagram: {
      type: Boolean,
      default: false,
    },
    canStop: {
      type: Boolean,
      default: false,
    },
    simpleSearch: {
      type: Boolean,
      default: false,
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
    isRouterDetail: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    DynamicDialog,
  },
  filters: {
    formatDate: Utils.formatDate,
    authLabel(auth, activate) {
      if (auth === 'HANGUP_INST') {
        return activate ? '挂起' : '激活'
      }
      let authTypeObj = authTypeObjList.find(item => item.value === auth)
      return authTypeObj ? authTypeObj.label : auth
    },
    authTheme(auth, activate) {
      if (auth === 'HANGUP_INST') {
        return activate ? 'danger' : 'success'
      }
      let authTypeObj = authTypeObjList.find(item => item.value === auth)
      return authTypeObj ? authTypeObj.theme : ''
    },
  },
  data() {
    return {
      ...AUTH_TYPE,
      data: [],
      platformList: [],
      total: 0,
      rangeTime: null,
      params: {
        startTime: '',
        endTime: '',
        id: '',
        name: '',
        modelKey: '',
        rolePlatformType: '',
        pageNo: 1,
        pageSize: 20,
        orderDescs: [
          {
            col: 'startTime',
            desc: true,
          },
        ],
      },
      canSave: false,
    }
  },
  methods: {
    reload(params = {}) {
      this.params.pageNo = 1
      this.loadData(params)
    },
    // 加载流程列表
    async loadData(params = {}) {
      params.rolePlatformType = this.rolePlatformType || ''
      params.tenantId = this.tenantId
      const option = Object.assign(this.params, params)
      delete option.total
      const loading = this.$loading()
      const { status, data } = await ProcessInstance.pageFindManagementInstanceByCriteria(option).finally(() =>
        loading.close()
      )
      if (status) {
        this.data = data.records
        this.total = data.total
      }
    },
    dynamicDialogShow({ id, processDefinitionId, activable, businessKey }, auth) {
      switch (auth) {
        case AUTH_TYPE.READ_INST:
          this.canSave = false
          if (
            !this.isRouterDetail ||
            !hasHandleToEmit.call(this, HANDLE_ROUTER, {
              id,
              businessKey,
              processDefinitionId,
              activable,
            })
          ) {
            this.$refs.dynamicDialog.show({
              id,
              businessKey,
              readOnly: true,
              hiddenAssignee: this.hiddenAssignee,
              hiddenComment: this.hiddenComment,
            })
          }
          break
        case AUTH_TYPE.EDIT_INST:
          this.canSave = true
          if (
            !this.isRouterDetail ||
            !hasHandleToEmit.call(this, HANDLE_ROUTER, {
              id,
              businessKey,
              processDefinitionId,
              activable,
            })
          ) {
            this.$refs.dynamicDialog.show({
              id,
              businessKey,
              readOnly: false,
              hiddenAssignee: this.hiddenAssignee,
              hiddenComment: this.hiddenComment,
            })
          }
          break
        case AUTH_TYPE.DEL_INST: // 删除
          this.executeRequest('softDelete', id, '删除')
          break
        case AUTH_TYPE.END_INST: // 终止
          this.executeRequest('stop', id, '终止')
          break
        case AUTH_TYPE.HANGUP_INST: // 挂起
          this.executeRequest(!activable ? 'suspend' : 'activate', id, !activable ? '挂起' : '激活')
          break
        default:
          break
      }
    },
    async executeRequest(API_TYPE, processInstanceId, message) {
      const confirm = await this.$confirm(`正在进行${message}操作！`, '温馨提示').catch(() => {})
      if (confirm === 'confirm') {
        const { status, message } = await ProcessInstance[API_TYPE]({
          processInstanceId,
        })
        if (status) {
          this.loadData()
          doHandleToEmitOrToast.call(this, 'handle-success', 'success', '操作成功')
        } else {
          doHandleToEmitOrToast.call(this, 'handle-error', 'error', message || UNKNOWN_ERROR.message)
        }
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
    async getPlatformList() {
      const { status, data } = await Uc.getDictPowerPlatformListToUser()
      if (status) {
        this.platformList = data
      }
    },
    resetForm() {
      this.$refs.ruleForm.resetFields()
      let now = new Date()
      let nowYear = now.getFullYear()
      let nowMonth = now.getMonth()
      this.params.startTime = new Date(nowYear, nowMonth, 1).getTime()
      this.params.endTime = new Date(nowYear, nowMonth + 1, 0).getTime() + 86399000
      this.rangeTime = [this.params.startTime, this.params.endTime]
      this.loadData()
    },
  },
  mounted() {
    this.resetForm()
    this.getPlatformList()
  },
}
</script>
<style lang="scss" scope></style>
