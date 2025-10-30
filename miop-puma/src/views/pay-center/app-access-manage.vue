<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="应用名称">
              <el-input v-model="params.serviceName" clearable></el-input>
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
      <OpColumn label="操作" fixed="right" :width="100">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
            <el-popconfirm :title="`确定删除吗？`" @confirm="handleDelete(scope.row)">
              <el-button slot="reference" type="text" class="ml-3">删除</el-button>
            </el-popconfirm>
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
import { notifyType } from './components/config'
import handleSearchSetup from '@/setup/views/handleSearch'
import AddAppAccess from './components/AddAppAccess'
import { getLabelInOptions } from '@/helper/tool'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      {
        name: '通知方式',
        key: 'notifyWay',
        width: 100,
        template: (h, props) => {
          const value = getLabelInOptions(props.row.notifyWay, notifyType)
          return h('span', value)
        },
      },
      { name: '应用名称', key: 'serviceName', width: 200 },
      { name: '支付回调地址', key: 'payNotifyUrl', showTooltip: true, width: 300 },
      { name: '退款回调地址', key: 'refundNotifyUrl', showTooltip: true, width: 300 },
      { name: '通信加密秘钥', width: 600, key: 'secret' },
    ]
    const searchSetup = handleSearchSetup(
      {
        serviceName: '',
        bussinessId: '',
      },
      payCenterApi.getAppAccessList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {
    handleDelete(row) {
      payCenterApi.deleteAppAccess([row.id]).then(() => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    add() {
      AddAppAccess({
        title: '新增接入应用',
      }).then((form) => {
        payCenterApi.addAppAccess(form).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(row) {
      AddAppAccess({
        title: '修改接入应用',
        data: row,
      }).then((form) => {
        payCenterApi.editAppAccess(form).then(() => {
          this.$message.success('修改成功')
          this.pageFind()
        })
      })
    },
  },
}
</script>
