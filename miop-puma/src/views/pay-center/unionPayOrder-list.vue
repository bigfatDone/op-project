<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="90px">
          <el-col :span="5">
            <el-form-item label="业务订单号">
              <el-input v-model="params.businessOrderNo" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="交易方式">
              <el-select v-model="params.payway" clearable class="w-full">
                <el-option v-for="item in paywayList" :key="item.value" :label="item.label" :value="item.value2">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="状态">
              <el-select v-model="params.status" clearable class="w-full">
                <el-option
                  v-for="item in unionPayOrderStatusList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value2"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="支付时间">
              <el-date-picker
                style="width: 90%"
                v-model="timeRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="timestamp"
                @change="handleChange"
              ></el-date-picker>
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
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="viewFz(scope.row.subOrders)">分账详情</el-button>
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
import {
  businessChannelTypeList,
  submerchantStatusList,
  paywayList,
  payChannelList,
  unionPayOrderStatusList,
} from './components/config'
import { getLabelInOptions } from '@/helper/tool'
import payCenterApi from '@/api/payCneter'
import dayjs from 'dayjs'
import FzInfo from './components/FZInfo'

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
      params: {
        pageNo: 1,
        pageSize: 20,
        serviceName: 'mtds-finance',
      },
      timeRange: [],
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index', fixed: 'left' },
        { name: '订单编码', key: 'orderNo', width: 160 },
        { name: '订单来源服务名称', key: 'serviceName', width: 100 },
        { name: '应用编码', key: 'appCode', width: 80 },
        { name: '经销商ID', key: 'orgId', width: 160 },
        { name: '业务订单号', key: 'businessOrderNo', width: 160 },
        { name: '订单描述信息', key: 'orderDesc', width: 160 },
        {
          name: '订单总金额',
          key: 'amount',
          width: 80,
          template: (h, props) => {
            let value = (props.row.amount / 100).toFixed(2)
            return h('span', value)
          },
        },
        {
          name: '交易方式',
          key: 'payWay',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.payWay, paywayList)
            return h('span', value)
          },
        },
        {
          name: '交易渠道',
          key: 'payChannel',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.payChannel, payChannelList)
            return h('span', value)
          },
        },
        {
          name: '支付时间',
          key: 'payTime',
          template(h, props) {
            if (props.row.payTime == null) {
              return null
            }

            let value = dayjs(Number(props.row.payTime)).format('YYYY-MM-DD HH:mm:ss')
            return h('span', value)
          },
        },
        { name: '银联流水号', key: 'unionPaySerialNumber' },
        { name: '交易渠道流水号', key: 'payChannelSerialNumber' },
        {
          name: '订单状态',
          key: 'status',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.status, unionPayOrderStatusList)
            return h('span', value)
          },
        },
        { name: '下单用户名称', key: 'userName' },
        { name: '下单用户联系方式', key: 'userContact' },
        { name: '结算银行卡号', key: 'settleBankCardNo' },
        { name: '订单备注信息', key: 'remark', width: 160 },
        {
          name: '创建时间',
          key: 'createDt',
          width: 160,
          template(h, props) {
            if (props.row.createDt == null) {
              return null
            }
            let value = dayjs(Number(props.row.createDt)).format('YYYY-MM-DD HH:mm:ss')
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
    pageFind() {
      this.loading = true
      payCenterApi
        .getUnionPayOrderList({ ...this.params })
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
