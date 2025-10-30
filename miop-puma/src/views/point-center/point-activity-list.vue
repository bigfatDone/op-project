<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="应用编码">
              <el-input v-model="params.appCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="活动名称">
              <el-input v-model="params.name" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="活动类型">
              <el-select v-model="params.type" clearable class="w-full">
                <el-option v-for="item in activityTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl>
        <div class="text-right mr-2">
          <el-button plain type="primary" @click="addActivity">添加活动</el-button>
        </div>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading">
      <OpColumn
        v-for="column in tableHeader"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="200">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="viewDetail(scope.row)">活动详情</el-button>
            <el-button type="text" @click="editActivity(scope.row)">修改</el-button>
            <el-button type="text" @click="forbbiden(scope.row.id)" v-if="scope.row.status === 'ENABLED'"
              >禁用</el-button
            >
            <el-button type="text" @click="enabled(scope.row.id)" v-if="scope.row.status === 'NOT_ENABLED'"
              >启用</el-button
            >
          </div>
        </template>
      </OpColumn>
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
import { activityTypeList } from './components/config'
import pointCenterApi from '@/api/pointCenter'
import { getLabelInOptions } from '@/helper/tool'
import ActivityDetail from '@/views/point-center/components/ActivityDetail'
import AddActivity from '@/views/point-center/components/AddActivity'
import pointCenter from '@/api/pointCenter'

export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      activityTypeList: activityTypeList,
      params: {
        pageNo: 1,
        pageSize: 20,
        type: '',
        appCode: '',
        userId: '',
        eventCode: '',
        pointsAccountId: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index' },
        { name: '活动ID', key: 'id' },
        { name: '应用编码', key: 'appCode', width: 80 },
        { name: '子应用编码', key: 'subAppCode', width: 140 },
        { name: '活动归属', key: 'activityBelong', width: 50 },
        { name: '活动编码', key: 'activityCode', width: 50 },
        { name: '活动名称', key: 'name', width: 250 },
        {
          name: '活动类型',
          key: 'tyoe',
          width: 80,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.type, activityTypeList)
            return h('span', value)
          },
        },
        { name: '开始时间', key: 'startTime', type: 'date' },
        { name: '结束时间', key: 'endTime', type: 'date' },
        { name: '单次消耗积分', key: 'points', width: 120 },
        { name: '创建时间', key: 'createDt', type: 'date' },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    enabled(id) {
      pointCenterApi.enabledActivity(id).then((response) => {
        this.$message({
          message: '启用成功',
          type: 'success',
          onClose: this.search(),
        })
      })
    },
    forbbiden(id) {
      pointCenterApi.forbiddenActivity(id).then((response) => {
        this.$message({
          message: '禁用成功',
          type: 'success',
          onClose: this.search(),
        })
      })
    },

    pageFind() {
      this.loading = true
      pointCenterApi
        .getPointActivityList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = Number(res.total)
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
    viewDetail(rows) {
      console.log(rows)
      ActivityDetail({
        title: '活动详情',
        id: rows.id,
      })
    },
    addActivity(rows) {
      console.log(rows)
      AddActivity({
        title: '添加活动',
      })
    },
    getPointActivityDetail(id) {
      console.log(this.id)
      pointCenter.getPointActivityDetail(id).then((response) => {
        AddActivity({
          title: '修改活动',
          activity: response,
        })
      })
    },
    editActivity(rows) {
      console.log(rows)
      this.getPointActivityDetail(rows.id)
    },
  },
}
</script>
