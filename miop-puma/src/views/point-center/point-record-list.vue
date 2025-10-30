<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="120px">
          <el-col :span="6">
            <el-form-item label="应用编码">
              <el-input v-model="params.appCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="积分流水类型">
              <el-select v-model="params.type" clearable class="w-full">
                <el-option v-for="item in typeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="积分类型">
              <el-select v-model="params.pointsCategory" clearable class="w-full">
                <el-option v-for="item in pointsCategoryList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="用户ID">
              <el-input v-model="params.userId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="事件编码">
              <el-input v-model="params.eventCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="积分账号ID">
              <el-input v-model="params.pointsAccountId" clearable></el-input>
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
import { typeList, pointsCategoryList } from './components/config'
import pointCenterApi from '@/api/pointCenter'
import { getLabelInOptions } from '@/helper/tool'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      typeList: typeList,
      pointsCategoryList: pointsCategoryList,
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
        { name: '积分账号ID', key: 'pointsAccountId' },
        { name: '用户ID', key: 'userId' },
        { name: '应用编码', key: 'appCode', width: 80 },
        { name: '子应用编码', key: 'subAppCode', width: 140 },
        { name: '流水号', key: 'serialNumber' },
        {
          name: '流水类型',
          key: 'type',
          width: 80,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.type, typeList)
            return h('span', value)
          },
        },
        {
          name: '积分类型',
          key: 'pointsCategory',
          width: 80,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.pointsCategory, pointsCategoryList)
            return h('span', value)
          },
        },
        { name: '积分值', key: 'score', width: 80 },
        { name: '事件编码', key: 'eventCode', width: 100 },
        { name: '备注', key: 'remark', width: 100 },
        { name: '创建时间', key: 'createDt', width: 160, type: 'date' },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    pageFind() {
      this.loading = true
      pointCenterApi
        .getPointRecordList({ ...this.params })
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
  },
}
</script>
