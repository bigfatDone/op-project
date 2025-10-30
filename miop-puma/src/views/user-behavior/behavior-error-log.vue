<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="来源应用">
              <el-input v-model="params.sourceApplication" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="行为码">
              <el-input v-model="params.actionCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="事件id">
              <el-input v-model="params.eventId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading">
      <OpColumn
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :minWidth="column.minWidth"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
    </OpTable>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next,jumper"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import userBehaviorApi from '@/api/userBehavior'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        sourceApplication: '',
        actionCode: '',
        eventId: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: 'ID', key: 'id', width: 180 },
        { name: '行为编码', key: 'actionCode', width: 100 },
        { name: '事件ID', key: 'eventId', width: 100 },
        { name: '来源应用', key: 'sourceApplication', width: 100 },
        { name: '错误描述', key: 'errorDesc', width: 150 },
        {
          name: '上报数据内容',
          key: 'data',
          minWidth: 200,
          showTooltip: true,
          tooltipTemplate: (h, props) => {
            return h('div', { style: { width: '500px' } }, props.row.data)
          },
        },
        { name: '创建时间', key: 'createDt', width: 180, type: 'date' },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    pageFind() {
      this.loading = true
      userBehaviorApi
        .getBehaviorErrorLog({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = res.total
        })
        .catch(() => {
          this.loading = false
        })
    },
    // 处理翻页
    handleCurrentChange(val) {
      this.params.pageNo = val
      this.pageFind()
    },
    // 单页数量控制
    handleSizeChange(val) {
      this.params.pageNo = 1
      this.params.pageSize = val
      this.pageFind()
    },
    search() {
      this.params.pageNo = 1
      this.pageFind()
    },
  },
}
</script>
