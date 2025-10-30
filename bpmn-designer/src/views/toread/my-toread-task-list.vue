<template>
  <OpList
    @load="loadData"
    v-loading="isLoading"
    @refresh="refresh"
    @on-detail="handleTask"
    :data="defineList"
    :column-header="columnHeader"
    :pagination="pagination" no-page>
    <template  v-slot:title="{row}">
      <span style="font-weight: 500;" @click="handleTask(row)">{{row.processInstanceName}}</span>
    </template>
    <template  v-slot:descriptions="{row}">
      <el-descriptions direction="horizontal" :column="1" :border="false">
        <el-descriptions-item label="当前节点">{{ row.taskName }}</el-descriptions-item>
        <el-descriptions-item label="所属应用" v-if="row.tenantName">{{ row.tenantName }}</el-descriptions-item>
        <el-descriptions-item label="发起人">{{ row.startPersonName }}</el-descriptions-item>
        <el-descriptions-item label="发起时间" :span="2">{{ row.taskCreateTime | dateFormat }}</el-descriptions-item>
      </el-descriptions>
    </template></OpList>
</template>

<script>
import {Task} from "@/api";
import {mapGetters} from "vuex";
import Mixin from "@/views/mixin";
import WXAuth from "@/views/mixins/WXAuth";
import OpList from '@/components/common/op-list';
export default {
  name: "my-toread-task-list",
  mixins: [Mixin, WXAuth],
  components: { OpList },
  data() {
    return {
      defineList: [],
      columnHeader: [
        { type: 'index', name: '序号' },
        { name: '流程编号', key: 'processInstanceId', width: 180 },
        { name: '标题', key: 'processInstanceName', sortable: true },
        { name: '流程节点名称', width: 120, key: 'taskName' },
        { name: '节点ID', width: 120, key: 'activityId' },
        { name: '处理人', width: 120, key: 'handleUserName' },
        { name: '创建时间', width: 160, key: 'createDt', type: 'date', sortable: true },
        { name: '操作', width: 160, key: 'action', type: 'action', buttons: [
            {
              name: '查看详情',
              click: (row) => {
                this.handleTask(row)
              }
            }
          ]
        },
      ],
      isLoading: false,
      params: {
        orderDescs: [
          {
            col: 'startTime',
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
      this.params.creatorId = this.userInfo.id
      this.isLoading = true;
      const { status, data } = await this.$request().post(
        Task.listCreatorToReadTask,
        this.params
      ).finally(() => {this.isLoading = false;})
      if (status) {
        this.defineList = data
      }
    },
    handleTask(item) {
      this.$router.push({
        name: 'toreadTaskDetail',
        query: {
          toreadId: item.id,
          type: 'TO_READ'
        }
      })
    }
  }
}
</script>

<style scoped>

</style>
