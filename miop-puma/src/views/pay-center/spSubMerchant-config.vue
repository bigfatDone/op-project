<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="4">
            <el-form-item label="主商户号">
              <el-input v-model="params.spMerchantNo" @change="spMerchantNoChange" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="商户类型">
              <el-select v-model="params.merchantType" clearable class="w-full">
                <el-option
                  v-for="item in businessChannelTypeList"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                >
                </el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="状态">
              <el-select v-model="params.status" clearable class="w-full">
                <el-option
                  v-for="item in submerchantStatusList"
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
      <template #topControl>
        <div class="text-right mr-2">
          <el-button type="primary" @click="add">新增</el-button>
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
        :fixed="column.fixed"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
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
import { orderTypeList, businessChannelTypeList, submerchantStatusList } from './components/config'
import { getLabelInOptions } from '@/helper/tool'
import payCenterApi from '@/api/payCneter'
import AddSubMerchant from '@/views/pay-center/components/AddSubMerchant'
import AddMerchant from '@/views/pay-center/components/AddMerchant'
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
      params: {
        pageNo: 1,
        pageSize: 20,
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', key: '', width: 50, type: 'index', fixed: 'left' },
        {
          name: '商户类型',
          key: 'type',
          width: 100,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.merchantType, businessChannelTypeList)
            return h('span', value)
          },
        },
        {
          name: '商户状态',
          key: 'status',
          width: 90,
          template: (h, props) => {
            let value = getLabelInOptions(props.row.status, submerchantStatusList)
            return h('span', value)
          },
        },
        { name: '归属经销商ID', width: 180, key: 'orgId' },
        { name: '主商户号', key: 'spMerchantNo' },
        { name: '子商户号', key: 'subMerchantNo' },
        {
          name: 'pos通商户号',
          key: 'extendParams',
          template: (h, props) => {
            if (props.row.extendParams == undefined) {
              return h('span', '')
            }

            let value = JSON.parse(props.row.extendParams).posid
            return h('span', value)
          },
        },
        { name: '子商户公司名称', key: 'companyName' },
        { name: '子商户名称', key: 'merchantName' },
        { name: '所属银行支行', key: 'bankBranchName' },
        { name: '所属银行', width: 80, key: 'bankName' },
        { name: '银行卡号', key: 'bankNo' },
        { name: '创建时间', key: 'createDt' },
      ],
    }
  },
  created() {
    if (this.$route.query.spMerchantNo != undefined) {
      this.params.spMerchantNo = this.$route.query.spMerchantNo
    }
    this.search()
  },
  methods: {
    spMerchantNoChange(data) {
      console.log(data)
      console.log(this.$route.query.spMerchantNo)
      console.log(this.params.spMerchantNo)
    },
    pageFind() {
      this.loading = true
      payCenterApi
        .getSpSubMerchantList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = Number(res.total)
        })
        .catch(() => {
          this.loading = false
        })
    },
    add() {
      AddSubMerchant({
        title: '新增子商户配置',
      }).then((form) => {
        payCenterApi.addSubMerchant(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(row) {
      AddSubMerchant({
        title: '修改子商户配置',
        data: row,
      }).then((form) => {
        payCenterApi.editSubMerchant(form).then(() => {
          this.$message.success('修改成功')
          this.pageFind()
        })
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
