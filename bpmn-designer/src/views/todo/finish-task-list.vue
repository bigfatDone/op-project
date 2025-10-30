<template>
  <OpList
    @load="loadData"
    v-loading="isLoading"
    :data="defineList" :column-header="columnHeader" :pagination="pagination"
    @refresh="refresh"
    @on-detail="handleTask"
    @infinite="infinite">
    <template  v-slot:title="{row}">
      <span style="font-weight: 500;" @click="handleTask(row)">{{row.processInstanceName}}</span>
      <el-tag @click="handleTask(row)">{{ row.processStatus | processStatusLabel}}</el-tag>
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

export default {
  name: "finish-task-list",
  mixins: [Mixin, WXAuth],
  components: { OpList },
  data() {
    return {
      defineList: [],
      columnHeader: [
        { type: 'index', name: '序号' },
        { name: '节点', key: 'name' },
        { name: '标题', key: 'processInstanceName', sortable: true },
        { name: '发起人', width: 120, key: 'startPersonName' },
        { name: '创建时间', width: 160, key: 'flowStartTime', type: 'date', sortable: true },
        { name: '任务时间', width: 160, key: 'taskCreateTime', type: 'date', sortable: true },
        { name: '操作', width: 160, key: 'action', type: 'action', buttons: [
            {
              name: '查看任务',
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
        pages: 1,
        pageSize: 20,
        total: 0,
        pageSizes:　[20, 50, 100]
      },
      params: {
        orderDescs: [
          {
            col: 'START_TIME_',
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
        Task.done,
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
          instId: item.processInstanceId,
        }
      })
    }
  }

}
</script>

<style scoped>
</style>
