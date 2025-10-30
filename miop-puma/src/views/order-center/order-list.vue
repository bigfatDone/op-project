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
          <el-col :span="6">
            <el-form-item label="用户id">
              <el-input v-model="params.personId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="订单类型">
              <el-select v-model="params.orderType" class="w-full">
                <el-option v-for="item in orderTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="订单编码">
              <el-input v-model="params.orderNo" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="订单状态">
              <el-select v-model="params.orderStatus" class="w-full">
                <el-option v-for="item in orderStatusList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="支付状态">
              <el-select v-model="params.payStatus" class="w-full">
                <el-option v-for="item in personTypeList" :key="item.value" :label="item.label" :value="item.value">
                </el-option>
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
import { orderTypeList, orderStatusList, payStatusList, personTypeList } from './components/config'
import { getLabelInOptions } from '@/helper/tool'
import orderCenterApi from '@/api/orderCenter'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      orderTypeList: orderTypeList,
      orderStatusList: orderStatusList,
      payStatusList: payStatusList,
      personTypeList: personTypeList,
      params: {
        pageNo: 1,
        pageSize: 20,
        appCode: '',
        personId: '',
        orderType: '',
        orderNo: '',
        orderStatus: '',
        payStatus: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index', fixed: 'left' },
        { name: '订单ID', key: 'id', width: 100, fixed: 'left' },
        { name: '用户ID', key: 'personId', width: 100 },
        { name: '应用编码', key: 'creator', width: 100 },
        { name: '子应用编码', key: 'subAppCode', width: 120 },
        { name: '订单编码', key: 'orderNo', width: 100 },
        {
          name: '订单类型',
          key: 'orderType',
          width: 100,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.orderType, orderTypeList)
            return h('span', value)
          },
        },
        { name: '交易号', key: 'transactionNo', width: 100 },
        { name: '商品数量', key: 'totalQuantity', width: 100 },
        { name: '实际总金额', key: 'totalAmount', width: 120 },
        { name: '原价总金额', key: 'totalOriginalAmount', width: 120 },
        {
          name: '订单状态',
          key: 'orderStatus',
          width: 100,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.orderStatus, orderStatusList)
            return h('span', value)
          },
        },
        { name: '订单完成时间', key: 'orderCompleteDt', width: 180, type: 'date' },
        { name: '创建时间', key: 'createDt', width: 160, type: 'date' },
        { name: '实际已支付金额', key: 'payAmount', width: 180 },
        { name: '支付ID', key: 'payOrderId', width: 100 },
        {
          name: '支付状态',
          key: 'payStatus',
          width: 100,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.payStatus, payStatusList)
            return h('span', value)
          },
        },
        {
          name: '订单用户类型',
          key: 'personType',
          width: 120,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.personType, personTypeList)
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
      orderCenterApi
        .getOrderList({ ...this.params })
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
