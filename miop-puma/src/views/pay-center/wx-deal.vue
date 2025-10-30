<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="资金流水单号">
              <el-input v-model="params.fundFlowId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="11">
            <el-form-item label="查询时间段">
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
      <template #topControl>
        <div class="text-right mr-2">
          <el-button type="primary" @click="exports" :loading="exportLoading">导出</el-button>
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
import { ref, getCurrentInstance } from 'vue'
import { downloadBlob } from '@/helper/tool'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props, ctx) {
    const vm = getCurrentInstance()
    const { $route } = vm.proxy
    const timeRange = ref([])
    const exportLoading = ref(false)
    const tableHeader = [
      { name: '时间', key: 'billingTime', width: 160 },
      { name: '交易类型', key: 'bizType' },
      { name: '收支金额(分)', key: 'financialFee' },
      { name: '资金流水单号', key: 'fundFlowId', width: 300 },
      { name: '商户号', key: 'mchId' },
    ]
    const searchSetup = handleSearchSetup(
      {
        endTime: '',
        beginTime: '',
        fundFlowId: '',
        mchId: $route.query.id,
      },
      payCenterApi.getWechatDeal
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
    handleChange() {
      this.params.endTime = this.timeRange[1]
      this.params.beginTime = this.timeRange[0]
    },
    exports() {
      this.exportLoading = true
      payCenterApi.exportWxDeal(this.params).then((res) => {
        const date = new Date().getFullYear() + '' + (new Date().getMonth() + 1) + '' + new Date().getDate()
        const fileName = '交易账单' + date + '.xlsx'
        downloadBlob(res, fileName)
        this.exportLoading = false
      })
    },
  },
}
</script>
