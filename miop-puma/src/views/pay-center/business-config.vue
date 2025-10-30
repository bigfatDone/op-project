<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="商户名称">
              <el-input v-model="params.name" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="商户号">
              <el-input v-model="params.merchantNo" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="商户类型">
              <el-select v-model="params.merchantType" class="w-full">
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
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="160">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
            <el-popconfirm :title="`确定删除${scope.row.name}吗？`" @confirm="handleDelete(scope.row)">
              <el-button slot="reference" type="text" class="ml-3">删除</el-button>
            </el-popconfirm>
            <span style="padding-left: 10px">
              <el-button type="text" @click="goSubMerchant(scope.row)">子商户</el-button></span
            >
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
import { businessChannelTypeList } from './components/config'
import handleSearchSetup from '@/setup/views/handleSearch'
import AddMerchant from './components/AddMerchant'
import { getLabelInOptions } from '@/helper/tool'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: '商户号', key: 'merchantNo' },
      { name: '商户名称', key: 'name', showTooltip: true },

      {
        name: '商户类型',
        key: 'merchantType',

        template: (h, props) => {
          const value = getLabelInOptions(props.row.merchantType, businessChannelTypeList)
          return value
        },
      },
      { name: '商场组织id', key: 'orgId', showTooltip: true },
      { name: '银行名称', key: 'bankName', showTooltip: true },
      { name: '银行卡号', key: 'bankNo', showTooltip: true },
    ]
    const searchSetup = handleSearchSetup(
      {
        name: '',
        channelType: '',
        merchantNo: '',
      },
      payCenterApi.getMerchantList
    )
    searchSetup.search()
    return {
      tableHeader,
      businessChannelTypeList,

      ...searchSetup,
    }
  },
  methods: {
    handleDelete(row) {
      payCenterApi.deleteMerchant([row.id]).then(() => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    add() {
      AddMerchant({
        title: '新增商户配置',
      }).then((form) => {
        payCenterApi.addMerchant(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(row) {
      AddMerchant({
        title: '修改商户配置',
        data: row,
      }).then((form) => {
        payCenterApi.editMerchant(form).then(() => {
          this.$message.success('修改成功')
          this.pageFind()
        })
      })
    },
    goSubMerchant(row) {
      this.$router.push({ path: '/pay-center/spSubMerchant-list', query: { spMerchantNo: row.merchantNo } })
    },
  },
}
</script>
