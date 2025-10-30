<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="应用编码">
              <el-input v-model="params.appCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="状态">
              <el-select v-model="params.status" clearable class="w-full">
                <el-option
                  v-for="item in transferPayStatusList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="业务订单号">
              <el-input v-model="params.bussinessOrderNo" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="申请id">
              <el-input v-model="params.applyId" clearable></el-input>
            </el-form-item>
          </el-col>

            <el-col :span="6">
              <el-form-item label="流程编码">
                <el-input v-model="params.billNo" clearable></el-input>
              </el-form-item>
            </el-col>

                <el-col :span="6">
                  <el-form-item label="流程id">
                    <el-input v-model="params.processId" clearable></el-input>
                  </el-form-item>
                </el-col>
                <el-col :span="6">
            <el-form-item label="转账类型">
              <el-select v-model="params.type" clearable class="w-full">
                <el-option
                  v-for="item in transferOrderTypeList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="流程类型">
              <el-select v-model="params.billType" clearable class="w-full">
                <el-option v-for="item in billTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="创建时间段">
              <el-date-picker
                style="width: 100%"
                v-model="timeRange"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                value-format="yyyy-MM-dd HH:mm:ss"
                @change="handleChange"
              ></el-date-picker>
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
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="viewBpm(scope.row)">查看BPM单据</el-button>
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
import payCenterApi from '@/api/payCneter'
import handleSearchSetup from '@/setup/views/handleSearch'
import { ref } from 'vue'
import { getLabelInOptions } from '@/helper/tool'
import { billTypeList, transferOrderTypeList, transferPayStatusList } from './components/config.js'
import dayjs from 'dayjs'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      transferOrderTypeList,
      transferPayStatusList,
      billTypeList,
    }
  },
  setup(props, ctx) {
    const timeRange = ref([])
    const exportLoading = ref(false)
    const tableHeader = [
      { name: '序号', key: '', width: 40, type: 'index', fixed: 'left' },
      { name: '应用编码', width: 70, key: 'appCode' },
      { name: '子应用编码', key: 'subAppCode' },
      {
        name: '金额',
        key: 'amount',
        width: 80,
        template: (h, props) => {
          let value = (props.row.amount / 100).toFixed(2)
          return h('span', value)
        },
      },
      {
        name: '支付状态',
        width: 70,
        key: 'status',
        template: (h, props) => {
          let value = getLabelInOptions(props.row.status, transferPayStatusList)
          return h('span', value)
        },
      },
      {
        name: '转账类型',
        width: 80,
        key: 'type',
        template: (h, props) => {
          let value = getLabelInOptions(props.row.type, transferOrderTypeList)
          return h('span', value)
        },
      },

      { name: '流程编码', key: 'billNo' },
      {
        name: '流程类型',
        key: 'billType',
        template: (h, props) => {
          let value = getLabelInOptions(props.row.billType, billTypeList)
          return h('span', value)
        },
      },
      { name: '业务订单号', key: 'businessOrderNo' },
      { name: '申请id', key: 'applyId' },
      { name: '经销商id', key: 'orgId' },
      { name: 'K3客户编码', width: 150, key: 'storeCode' },
      { name: 'K3客户名称', key: 'storeName' },
      { name: '客户所属营销线', key: 'storeOrgName' },
      { name: '承担/收益部门组织', key: 'profitOrgName' },
      { name: '承担/收益部门', key: 'profitDepartName' },
      {
        name: '转账成功时间',
        key: 'successDt',
        template(h, props) {
          if (props.row.successDt == null) {
            return null
          }

          let value = dayjs(Number(props.row.successDt)).format('YYYY-MM-DD HH:mm:ss')
          return h('span', value)
        },
      },
      {
        name: '原始金额',
        key: 'originalAmount',
        template: (h, props) => {
          let value = (props.row.originalAmount / 100).toFixed(2)
          return h('span', value)
        },
      },
      { name: '备注', key: 'remark' },
      {
        name: '创建时间',
        key: 'createDt',
        template(h, props) {
          if (props.row.createDt == null) {
            return null
          }

          let value = dayjs(Number(props.row.createDt)).format('YYYY-MM-DD HH:mm:ss')
          return h('span', value)
        },
      },
    ]
    const searchSetup = handleSearchSetup(
      {
        appCode: '',
        subAppCode: '',
        bussinessOrderNo: '',
        type: '',
        endTime: '',
        startTime: '',
      },
      payCenterApi.getTransferOrderList
    )
    searchSetup.search()
    return {
      tableHeader,
      timeRange,
      exportLoading,

      ...searchSetup,
    }
  },
  methods: {
    viewBpm(row) {
      console.log(process.env.VUE_APP_ENV)
      if (process.env.VUE_APP_ENV === 'pro') {
        window.open('http://vfdp.oppein.com/formMgt/StoreCostSubsidyMgtDetail?processId=' + row.processId, '_blank')
      } else {
        window.open('http://vfdptest.oppein.com/formMgt/StoreCostSubsidyMgtDetail?processId=' + row.processId, '_blank')
      }
    },
    handleChange() {
      if (this.timeRange) {
        this.params.endTime = this.timeRange[1]
        this.params.startTime = this.timeRange[0]
      } else {
        this.params.endTime = null
        this.params.startTime = null
      }
    },
  },
}
</script>
