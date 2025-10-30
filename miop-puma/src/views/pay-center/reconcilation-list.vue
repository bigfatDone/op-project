<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="对账类型">
              <el-select v-model="params.type" clearable class="w-full">
                <el-option
                  v-for="item in reconcilationTypeList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="对账状态">
              <el-select v-model="params.status" clearable class="w-full">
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
          <el-col :span="6">
            <el-form-item label="日期" v-if="params.type == 'DAY'">
              <el-date-picker
                style="width: 100%"
                v-model="params.date"
                type="date"
                value-format="yyyyMMdd"
              ></el-date-picker>
            </el-form-item>
            <el-form-item label="日期" v-if="params.type == 'MONTH'">
              <el-date-picker
                style="width: 100%"
                v-model="params.date"
                type="month"
                value-format="yyyyMM"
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
import { reconcilationTypeList, reconcilationStatusList } from './components/config.js'
import FailRecords from './components/FailRecords'
import dayjs from 'dayjs'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      reconcilationTypeList,
      reconcilationStatusList,
    }
  },
  setup(props, ctx) {
    const timeRange = ref([])
    const exportLoading = ref(false)
    const tableHeader = [
      { name: '序号', key: '', width: 50, type: 'index', fixed: 'left' },
      { name: '订单id', key: 'id', width: 160 },
      {
        name: '对账类型',
        key: 'type',
        template: (h, props) => {
          let value = getLabelInOptions(props.row.type, reconcilationTypeList)
          return h('span', value)
        },
      },
      {
        name: '对账状态',
        key: 'status',
        template: (h, props) => {
          let value = getLabelInOptions(props.row.status, reconcilationStatusList)
          return h('span', value)
        },
      },
      { name: '备注', key: 'remark' },
      {
        name: '支付平台总金额',
        key: 'paymentTotalAmount',
        template: (h, props) => {
          let value = (props.row.paymentTotalAmount / 100).toFixed(2)
          return h('span', value)
        },
      },
      {
        name: 'bpm总金额',
        key: 'bpmTotalAmount',
        template: (h, props) => {
          let value = (props.row.bpmTotalAmount / 100).toFixed(2)
          return h('span', value)
        },
      },
      { name: '支付平台总笔数', key: 'paymentNum' },
      { name: 'bpm总笔数', key: 'bpmNum' },
      {
        name: '对账失败明细',
        key: 'failRecords',
        template: (h, props) => {
          if (props.row.failRecords && props.row.failRecords.length > 0) {
            return h(
              'el-button',
              {
                size: 'mini',
                type: 'primary',
                on: { click: () => show(props.row.failRecords) },
              },
              '查看'
            )
          }
          return
        },
      },
      { name: '账单的日期', key: 'date' },
      {
        name: '创建时间',
        key: 'createDt',
        template: (h, props) => {
          let value = dayjs(props.row.createDt).format('YYYY-MM-DD HH:mm:ss')
          return h('span', value)
        },
      },
    ]
    const searchSetup = handleSearchSetup(
      {
        status: '',
        type: '',
        params: '',
      },
      payCenterApi.getReconcilationListList
    )
    let show = (props) => {
      FailRecords({
        title: '对账失败明细',
        data: props,
      })
    }
    searchSetup.search()
    return {
      tableHeader,
      timeRange,
      exportLoading,

      ...searchSetup,
    }
  },
}
</script>
