<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="90px">
          <el-col :span="6">
            <el-form-item label="交易日期">
              <el-date-picker
                style="width: 100%"
                v-model="params.date"
                type="date"
                value-format="yyyyMMdd"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="状态">
              <el-select v-model="params.reconcilationStatus" clearable class="w-full">
                <el-option
                  v-for="item in reconcilationStatusList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>

          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <!--      <template #topControl>
        <div class="text-right mr-2">
          <el-button type="primary" @click="add">新增</el-button>
        </div>
      </template>-->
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
        :fixed="column.fixed"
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
import {
  businessChannelTypeList,
  submerchantStatusList,
  paywayList,
  payChannelList,
  unionPayOrderStatusList,
  reconcilationStatusList,
} from './components/config'
import { getLabelInOptions } from '@/helper/tool'
import payCenterApi from '@/api/payCneter'
import dayjs from 'dayjs'
import FzInfo from './components/FZInfo'
import date from '@/filters/date'
import dataFilter from '@/filters/date'

export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      businessChannelTypeList: businessChannelTypeList,
      submerchantStatusList: submerchantStatusList,
      paywayList: paywayList,
      payChannelList: payChannelList,
      unionPayOrderStatusList: unionPayOrderStatusList,
      reconcilationStatusList: reconcilationStatusList,
      params: {
        pageNo: 1,
        pageSize: 20,
        serviceName: 'mtds-finance',
      },
      timeRange: [],
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 160, type: 'index', fixed: 'left' },
        {
          name: '交易日期',
          key: 'date',
          width: 160,
          template: (h, props) => {
            let value = dayjs(props.row.date.toString()).format('YYYY-MM-DD')

            return h('span', value)
          },
        },
        { name: '支付平台账单数', key: 'paymentNum', width: 160 },
        { name: '银联账单数', key: 'upNum', width: 160 },
        {
          name: '支付平台总金额',
          key: 'paymentAmount',
          width: 160,
          template: (h, props) => {
            let value = (props.row.paymentAmount / 100).toFixed(2)
            return h('span', value)
          },
        },
        {
          name: '银联总金额',
          key: 'upAmount',
          width: 160,
          template: (h, props) => {
            let value = (props.row.upAmount / 100).toFixed(2)
            return h('span', value)
          },
        },
        {
          name: '对账结果',
          key: 'status',
          width: 160,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.status, reconcilationStatusList)
            return h('span', value)
          },
        },
        { name: '备注', key: 'remark', width: 500 },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    pageFind() {
      this.loading = true
      payCenterApi
        .getUnionPayReconcilationList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = Number(res.total)
        })
        .catch(() => {
          this.loading = false
        })
    },
    handleChange() {
      if (this.timeRange) {
        this.params.beginPayTime = this.timeRange[0]
        this.params.endPayTime = this.timeRange[1]
      } else {
        this.params.beginPayTime = null
        this.params.endPayTime = null
      }
    },
    viewFz(rows) {
      FzInfo({
        title: '分账详情',
        data: rows,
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
