<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="5">
            <el-form-item label="行为类型">
              <el-select class="w-full" v-model="params.actionType" placeholder="请选择行为类型" clearable>
                <el-option
                  v-for="item in actionType"
                  :key="item.value"
                  :value="item.value"
                  :label="item.label"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="行为标题">
              <el-input v-model="params.actionTitle" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="业务行为码">
              <el-input v-model="params.businessCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #control>
        <el-button type="primary" @click="add">新增</el-button>
      </template>
    </TableSearch>
    <OpTable :data="tableData" :loading="loading" :updateToFix="300">
      <OpColumn
        v-for="column in columns"
        :key="column.key"
        :type="column.type"
        :width="column.width"
        :min-width="column.minWidth"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">编辑</el-button>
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
        layout="total, sizes, prev, pager, next"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import { actionType, calcSubjectType, calcDateType, status } from './components/config'
import { getLabelInOptions } from '@/helper/tool'
import userBehaviorApi from '@/api/userBehavior'
import BehaviorDialog from './components/BehaviorDialog'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      showAdvance: false,
      tableData: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        actionType: '',
        actionTitle: '',
        actionCode: '',
      },
      total: 0,
      actionType: actionType,
      calcSubjectType: calcSubjectType,
      calcDateType: calcDateType,
      columns: [
        {
          name: 'ID',
          key: 'id',
          width: 40,
        },
        {
          name: '行为类型',
          key: 'actionType',
          width: 80,
          template: (h, params) => {
            let value = getLabelInOptions(params.row.actionType, actionType)
            return h('span', value)
          },
        },
        {
          name: '行为编码',
          key: 'actionCode',
          width: 80,
        },
        {
          name: '业务行为码',
          key: 'businessCode',
          width: 96,
        },
        {
          name: '行为标题',
          key: 'actionTitle',
          width: 100,
        },
        {
          name: '行为描述模板',
          key: 'actionDescTemplate',
          showTooltip: true,
          minWidth: 200,
        },
        {
          name: '行为分值',
          key: 'actionScore',
          width: 80,
        },
        {
          name: '计算次数',
          key: 'calcTimes',
          width: 80,
        },
        {
          name: '计算主体类型',
          key: 'calcSubjectType',
          width: 110,
          template: (h, params) => {
            let value = getLabelInOptions(params.row.calcSubjectType, calcSubjectType)
            return h('span', value)
          },
        },
        {
          name: '区分应用',
          key: 'isCalcByApp',
          width: 80,
          template: (h, params) => {
            let value = getLabelInOptions(params.row.isCalcByApp, status)
            return h('span', value)
          },
        },
        {
          name: '区分子应用',
          key: 'isCalcBySubApp',
          width: 100,
          template: (h, params) => {
            let value = getLabelInOptions(params.row.isCalcBySubApp, status)
            return h('span', value)
          },
        },
        {
          name: '区分时间',
          key: 'isCalcByDate',
          width: 80,
          template: (h, params) => {
            let value = getLabelInOptions(params.row.isCalcByDate, status)
            return h('span', value)
          },
        },
        {
          name: '周期类型',
          key: 'calcDateType',
          width: 80,
          template: (h, params) => {
            let value = getLabelInOptions(params.row.calcDateType, calcDateType)
            return h('span', value)
          },
        },
        {
          name: '展示更多',
          key: 'isMore',
          width: 80,
          template: (h, params) => {
            let value = getLabelInOptions(params.row.isMore, status)
            return h('span', value)
          },
        },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    edit(val) {
      BehaviorDialog({
        title: '编辑行为配置',
        data: val,
      }).then((form) => {
        userBehaviorApi.updateBehavior(form).then(() => {
          this.$message.success('更新成功')
        })
      })
    },
    add() {
      BehaviorDialog({
        title: '新增行为配置',
      }).then((form) => {
        userBehaviorApi.createBehavior(form).then(() => {
          this.$message.success('创建成功')
          this.search()
        })
      })
    },
    pageFind() {
      this.loading = true
      userBehaviorApi
        .pageFindBehaviorList({ ...this.params })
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
