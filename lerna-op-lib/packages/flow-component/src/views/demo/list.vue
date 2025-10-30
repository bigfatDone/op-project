<template>
  <div>
    <el-tabs v-model="activeName" type="card" @tab-click="handleClick">
      <el-tab-pane label="实例" name="instance">
        <page-list :request="ProcessInstanceApi.pageFindActiveByCriteria" :table-header="instanceTableHeader">
          <template slot-scope="scope">
            <el-button type="text" @click="detail(scope.row)">详情</el-button>
            <el-button type="text" @click="start(scope.row)">发起</el-button>
          </template>
        </page-list>
      </el-tab-pane>
      <el-tab-pane label="草稿" name="draft">
        <page-list
          :request="ProcessInstanceApi.getDraftList"
          :table-header="draftTableHeader"
          :params="{
            orderDescs: [
              {
                col: 'last_update_dt',
                desc: true,
              },
            ],
          }"
        >
          <template slot-scope="scope">
            <el-button type="text" @click="toDraftDetail(scope.row)">草稿详情</el-button>
          </template>
        </page-list></el-tab-pane
      >
      <el-tab-pane label="待办任务" name="task">
        <el-card>
          <div style="display: flex;align-items: center;gap: 10px">
            <el-input v-model="searchParams.processInstanceName" placeholder="请输入实例名称"  />
            <el-input v-model="searchParams.processInstanceId" placeholder="请输入实例编号"  />
            <el-input v-model="searchParams.taskId" placeholder="请输入任务编号"  />
            <el-button style="margin-left: auto" type="primary" @click="search" size="small">搜索</el-button>
          </div>
        </el-card>
        <page-list
          ref="pageList"
          :request="flowApi.getTodoList"
          :table-header="todoTableHeader"
          :params="{
            orderDescs: [
              {
                col: 'TASK_CREATE_TIME_',
                desc: true,
              },
            ],
          }"
        >
          <template slot-scope="scope">
            <el-button type="text" @click="doNext(scope.row)">审核</el-button>
          </template>
        </page-list>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>
<script>
import flowApi from '@/api/flow'
import handleSearchSetup from '@/setup/views/handleSearch'
import ProcessInstanceApi from '@/api/processInstance'
import PageList from '@/views/demo/list/page-list.vue'
export default {
  data() {
    return {
      activeName: 'instance',
      instanceTableHeader: [
        { type: 'index', name: '序号', width: 80 },
        { name: '名称', key: 'name' },
        { name: 'modelKey', key: 'modelKey', width: 120 },
        { name: 'formKey', key: 'formKey', width: 120 },
        { name: 'id', key: 'id', width: 240 },
        { name: '版本', key: 'key', width: 120 },
        { name: '应用编码', key: 'tenantId', width: 120 },
        { name: '状态', width: 120, key: 'activable' },
        { name: '部署时间', width: 160, key: 'deploymentTime', type: 'date' },
      ],
      draftTableHeader: [
        { type: 'index', name: '序号', width: 80 },
        { name: '流程ID', key: 'id', width: 240 },
        { name: '流程key', key: 'modelKey', width: 120 },
        { name: '表单key', key: 'formKey', width: 120 },
        { name: '标题', key: 'title' },
        { name: '创建人', width: 120, key: 'creator' },
        { name: '创建人ID', width: 160, key: 'creatorId' },
      ],
      todoTableHeader: [
        { type: 'index', name: '序号', width: 80 },
        { name: '节点', key: 'name', width: 120 },
        { name: '标题', key: 'processInstanceName' },
        { name: '发起人', width: 120, key: 'startPersonName' },
        { name: '创建时间', width: 160, key: 'flowStartTime', type: 'date' },
        { name: '任务时间', width: 160, key: 'taskCreateTime', type: 'date' },
      ],
      searchParams: {
        processInstanceName: "",
        processInstanceId: "",
        taskId: "",
      }
    }
  },
  components: {
    PageList,
  },
  setup(props) {
    const searchSetup = handleSearchSetup({}, flowApi.getTodoList)
    // searchSetup.search()
    return {
      ...searchSetup,
      ProcessInstanceApi,
      flowApi
    }
  },
  created() {
    this.handleClick({ name: 'instance' })
  },
  methods: {
    handleClick() {},
    doNext(row) {
      this.$router.push({
        name: 'task',
        params: { taskId: row.taskId },
        query: {
          instId: row.processInstanceId,
        },
      })
    },
    toDraftDetail(row) {
      this.$router.push({
        path: `/start`,
        query: {
          draftId: row.id,
          flowKey: row.modelKey,
          businessKey: row.businessKey,
        },
      })
    },
    start(row) {
      this.$router.push({
        path: `/start`,
        query: {
          flowId: row.id,
          flowKey: row.modelKey,
          extend: JSON.stringify({
            activity_id: '1692004211919863809',
          }),
        },
      })
    },
    detail(row) {
      this.$router.push({
        path: `/instance/detail`,
        query: {
          flowId: row.id,
          flowKey: row.modelKey,
        },
      })
    },
    search() {
      this.$refs.pageList.fetchData(this.searchParams)
    }
  },
}
</script>
