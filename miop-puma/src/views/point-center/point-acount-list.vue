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
          <el-col :span="4">
            <el-form-item label="用户类型">
              <el-select v-model="params.userBizType" clearable class="w-full">
                <el-option v-for="item in userBizTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="4">
            <el-form-item label="积分类型">
              <el-select v-model="params.pointsCategory" clearable class="w-full">
                <el-option v-for="item in pointsCategoryList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="用户ID">
              <el-input v-model="params.userBizId" clearable></el-input>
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
import { pointsCategoryList, userBizTypeList } from './components/config'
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
      userBizTypeList: userBizTypeList,
      pointsCategoryList: pointsCategoryList,

      params: {
        pageNo: 1,
        pageSize: 20,
        type: '',
        appCode: '',
        userBizId: '',
        eventCode: '',
        pointsAccountId: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index' },
        { name: '积分账号ID', key: 'id' },
        { name: '应用编码', key: 'appCode', width: 80 },
        { name: '子应用编码', key: 'subAppCode', width: 140 },
        {
          name: '用户类型',
          key: 'userBizType',
          width: 80,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.userBizType, userBizTypeList)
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
        { name: '用户ID', key: 'userBizId' },
        { name: '总获取积分', key: 'acquiredScore', width: 100 },
        { name: '积分值', key: 'score', width: 80 },
        { name: '总消费积分', key: 'consumedScore', width: 100 },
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
        .getPointAccountList({ ...this.params })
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
