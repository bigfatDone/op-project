<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="业务类型">
              <el-select v-model="params.businessType" placeholder="请选择业务类型" class="w-full" clearable>
                <el-option
                  v-for="item in businessType"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="主体类型">
              <el-select v-model="params.collectorType" placeholder="请选择主体类型" class="w-full" clearable>
                <el-option
                  v-for="item in collectorType"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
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
import { businessType, collectorType } from './components/config'
import userBehaviorApi from '@/api/userBehavior'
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
      businessType: businessType,
      collectorType: collectorType,
      params: {
        pageNo: 1,
        pageSize: 20,
        businessType: '',
        collectorType: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index' },
        {
          name: '业务类型',
          key: 'businessType',
          width: 200,
          template: (h, props) => {
            const text = getLabelInOptions(props.row.businessType, businessType)
            return h('span', text)
          },
        },
        {
          name: '主体类型',
          key: 'collectorType',
          width: 100,
          template: (h, props) => {
            const text = getLabelInOptions(props.row.collectorType, collectorType)
            return h('span', text)
          },
        },
        { name: '主体名称', key: 'collector', width: 200 },
        { name: '路由', key: 'jumpUrl', showTooltip: true },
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
        .pageFindCollectList({ ...this.params })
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
