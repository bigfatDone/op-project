<template>
  <OpList
    @load="loadData"
    v-loading="isLoading"
    :data="defineList"
    :column-header="columnHeader"
    :pagination="pagination"
    @on-detail="handleTask"
    @refresh="refresh"
    @infinite="infinite">
    <template  v-slot:title="{row}">
      <span style="font-weight: 500;" @click="handleTask(row)">{{row.processInstanceName}}</span>
      <el-tag @click="handleTask(row)">{{ row.type | getType}} | {{ row.processStatus | processStatusLabel}}</el-tag>
    </template>
    <template  v-slot:descriptions="{row}">
      <el-descriptions direction="horizontal" :column="1" :border="false">
        <el-descriptions-item label="任务编号">{{ row.taskId }}</el-descriptions-item>
        <el-descriptions-item label="当前节点">{{ row.name }}</el-descriptions-item>
        <el-descriptions-item label="所属应用">{{ row.tenantName }}</el-descriptions-item>
        <el-descriptions-item label="发起人">{{ row.startPersonName }}</el-descriptions-item>
        <el-descriptions-item label="发起时间" :span="2">{{ row.taskCreateTime | dateFormat }}</el-descriptions-item>
      </el-descriptions>
    </template>
  </OpList>
</template>

<script>
import {Task} from "@/api";
import {mapGetters} from "vuex";
import Mixin from "@/views/mixin";
import WXAuth from "@/views/mixins/WXAuth";
import OpList from '@/components/common/op-list';

const getType = (type) => {
  const types = {
    TO_READ: '传阅',
    TO_DO: '待办',
    COMMUNICATION: '沟通',
    COMMUNICATING: '沟通中',
  }
  return types[type] || type
}

export default {
  name: "todo-task-list",
  mixins: [Mixin, WXAuth],
  components: { OpList },
  props: {
    finish: {
      type: Boolean,
      default: false
    }
  },
  filters: {
    getType,
  },
  data() {
    return {
      defineList: [],
      columnHeader: [
        { type: 'index', name: '序号' },
        { name: '节点', key: 'name' },
        { name: '标题', sortable: true, key: 'processInstanceName' },
        { name: '发起人', width: 120, key: 'startPersonName' },
        { name: '类型', width: 120, key: 'type', template: (h, { row }) => h('span', getType(row.type)) },
        { name: '创建时间', width: 160, key: 'flowStartTime', type: 'date', sortable: true },
        { name: '任务时间', width: 160, key: 'taskCreateTime', type: 'date', sortable: true },
        { name: '操作', width: 160, key: 'action', type: 'action', buttons: [
            {
              name: '处理任务',
              click: (row) => {
                this.handleTask(row)
              }
            }
          ]
        },
      ],
      isLoading: false,
      pagination: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
        pageSizes:　[20, 50, 100]
      },
      params: {
        finish: this.finish,
        orderDescs: [
          {
            col: 'TASK_CREATE_TIME_',
            desc: true,
          },
        ],
      },
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  created() {
    this.loadData()
    console.log('created')
  },
  methods: {
    async loadData(params) {
      if (params) {
        if(params.pageNo) this.params.pageNo = params.pageNo;
        if(params.pageSize) this.params.pageSize = params.pageSize;
      } else {
        this.params.pageNo = this.pagination.pageNo;
        this.params.pageSize = this.pagination.pageSize;
      }
      this.params.userId = this.userInfo.id
      this.isLoading = true;
      const { status, data } = await this.$request().post(
        Task.todo,
        this.params
      ).finally(() => {this.isLoading = false;})
      if (status) {
        if (data.current > 1) {
          this.defineList.push(...data.records);
        } else {
          this.defineList = data.records
        }
        this.pagination.total = data.total
        this.pagination.pages = data.pages
        this.pagination.pageNo = data.current
      }
    },
    handleTask(item) {
      this.$router.push({
        name: 'flowTaskDetail',
        query: {
          taskId: item.taskId,
          instId: item.processInstanceId
        }
      })
    }
  }

}
</script>

<style scoped>
::v-deep .el-card{
  margin-bottom: 10px;
}
</style>
