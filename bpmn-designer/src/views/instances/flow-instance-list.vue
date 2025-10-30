<template>
  <OpList
    @load="loadData"
    v-loading="isLoading"
    :data="instanceList" :column-header="columnHeader" :pagination="pagination"
    @refresh="refresh"
    @on-detail="handleTask"
    @infinite="infinite">
    <template  v-slot:title="{row}">
      <span style="font-weight: 500;" @click="handleTask(row)">{{row.processDefinitionName}}</span>
    </template>
    <template  v-slot:descriptions="{row}">
      <el-descriptions direction="horizontal" :column="1" :border="false">
        <el-descriptions-item label="任务编号">{{ row.taskId }}</el-descriptions-item>
        <el-descriptions-item label="所属应用">{{ row.tenantName }}</el-descriptions-item>
        <el-descriptions-item label="发起人">{{ row.startPersonName }}</el-descriptions-item>
        <el-descriptions-item label="发起时间" :span="2">{{ row.taskCreateTime | dateFormat }}</el-descriptions-item>
      </el-descriptions>
    </template>
  </OpList>
<!--  <el-main>-->
<!--    <scroller-->
<!--      noDataText="没有更多数据了"-->
<!--      ref="my_scroller"-->
<!--      style="background-color: #FFFFFF;"-->
<!--      :on-refresh="refresh"-->
<!--      :on-infinite="infinite">-->
<!--      <div style="height: 40px;text-align: center;line-height: 40px;font-weight: 400;">{{$route.meta.title}}</div>-->
<!--      <el-card v-for="item in instanceList" :key="item.id">-->
<!--        <template #header>-->
<!--          <span>{{item.name}}</span>-->
<!--          <el-button style="float: right; padding: 3px 0" type="text" @click="toDetail(item)">处理任务</el-button>-->
<!--        </template>-->
<!--        <div>-->
<!--          <h5>{{item.processDefinitionName}}</h5>-->
<!--          <h5>{{item.starter}}</h5>-->
<!--        </div>-->
<!--      </el-card>-->
<!--    </scroller>-->
<!--  </el-main>-->
</template>

<script>
import {ProcessInstance} from "@/api";
import Mixin from "@/views/mixin";
import WXAuth from "@/views/mixins/WXAuth";

import OpList from '@/components/common/op-list';

export default {
  name: "flow-instance-list",
  mixins: [Mixin, WXAuth],
  components: { OpList },
  data () {
    return {
      count: 0,
      isLoading: false,
      instanceList: [],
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
      pages: 0,
      params: {
        pageNo: 1,
        pageSize: 20,
        finished: false,
        orderDescs: [
          {
            col: 'startTime',
            desc: true,
          },
        ],
      },
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      const { status, data } = await this.$request().post(
        ProcessInstance.pageFindActiveByCriteria,
        this.params
      )
      if (this.params.pageNo > 1 && data.records.length) {
        this.instanceList = [...this.instanceList, ...data.records]
      } else {
        this.instanceList = data.records
      }
      this.pagination.pages = data.pages
      return data.records
    },
    handleTask(item) {
      this.$router.push({
        name: 'flowInstanceDetail',
        query: {
          instId: item.id,
          needBack: 1
        }
      })
    }
  }
}
</script>

<style scoped>
.infinite-list{
  height: 100vh;
}
::v-deep .el-card{
  margin-bottom: 10px;
}

</style>
