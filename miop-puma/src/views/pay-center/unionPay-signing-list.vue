<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="90px">
          <el-col :span="5">
            <el-form-item label="经销商id">
              <el-input v-model="params.orgId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="申请状态">
              <el-select v-model="params.applyStatus" clearable class="w-full">
                <el-option v-for="item in signingApplyStatus" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="3">
            <el-form-item label="签约类型">
              <el-select v-model="params.type" clearable class="w-full">
                <el-option v-for="item in signingType" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="5">
            <el-form-item label="银行卡账号">
              <el-input v-model="params.bankAcctNo" clearable></el-input>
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
            <el-button type="text" @click="viewFz(scope.row.id)">签约详情</el-button>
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
  signingType,
  signingApplyStatus,
  payChannelList,
  unionPayOrderStatusList,
  bankAcctType,
  regMerType,
} from './components/config'
import { getLabelInOptions } from '@/helper/tool'
import payCenterApi from '@/api/payCneter'
import dayjs from 'dayjs'
import SignDetailInfo from './components/SignDetailInfo'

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
      signingType: signingType,
      signingApplyStatus: signingApplyStatus,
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
        { name: '自助签约平台流水号', key: 'umsRegId', width: 160 },
        { name: '应用编码', key: 'appCode', width: 80 },
        { name: '经销商ID', key: 'orgId', width: 160 },
        { name: '签约编码', key: 'signingNo', width: 160 },
        {
          name: '签约类型',
          key: 'type',
          width: 120,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.type, signingType)
            return h('span', value)
          },
        },
        {
          name: '注册类型',
          key: 'regMerType',
          width: 120,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.regMerType, regMerType)
            return h('span', value)
          },
        },
        {
          name: '账户类型',
          key: 'bankAcctType',
          width: 80,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.bankAcctType, bankAcctType)
            return h('span', value)
          },
        },
        { name: '开户行行号', key: 'bankNo', width: 140 },
        { name: '开户行名称(所属支行)', key: 'bankName', width: 140 },
        { name: '开户帐号名称', key: 'bankAcctName', width: 140 },
        { name: '开户行帐号', key: 'bankAcctNo', width: 160 },
        {
          name: '申请状态',
          key: 'applyStatus',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.applyStatus, signingApplyStatus)
            return h('span', value)
          },
        },
        { name: '行业编码', key: 'mccCode' },
        { name: '线上商户号', key: 'onlineMerchantNo' },
        { name: '线下商户号', key: 'offlineMerchantNo' },
        { name: 'POS通商户号', key: 'posMerchantNo', width: 80 },
        {
          name: '银联是否已配置',
          key: 'configured',
          width: 60,
          template: (h, props) => {
            let value = props.row.configured ? '是' : '否'
            return h('span', value)
          },
        },
        {
          name: '创建时间',
          key: 'createDt',
          width: 160,
          template(h, props) {
            if (props.row.createDt == null) {
              return null
            }

            return h('span', props.row.createDt)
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
        .getUnionPaySigningList({ ...this.params })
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
    viewFz(id) {
      console.log(id)
      SignDetailInfo({
        title: '签约详情',
        id: id,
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
