<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="商户订单号">
              <el-input v-model="params.mchId" clearable></el-input>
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
      <OpColumn label="操作" fixed="right" :width="200">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="getDeal(scope.row)">交易账单</el-button>
            <el-button type="text" @click="getFund(scope.row)">资金账单</el-button>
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
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: '商户号', key: 'mchId' },
      { name: '今日余额', key: 'accountBalance' },
      { name: '最后交易时间', key: 'billingTime', type: 'date' },
    ]
    const searchSetup = handleSearchSetup(
      {
        mchId: '',
      },
      payCenterApi.getWechatOrderList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {
    getDeal(row) {
      this.$router.push({
        name: 'wxDeal',
        query: {
          id: row.mchId,
        },
      })
    },
    getFund(row) {
      this.$router.push({
        name: 'wxFund',
        query: {
          id: row.mchId,
        },
      })
    },
  },
}
</script>
