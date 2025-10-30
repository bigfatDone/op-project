<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="用户id">
              <el-input v-model="params.userId" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="用户名">
              <el-input v-model="params.userName" clearable></el-input>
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
import messageCenterApi from '@/api/messageCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: '用户id', key: 'userId' },
      { name: '用户名', key: 'userName' },
      { name: '终端', key: 'terminal' },
      { name: '终端系统', key: 'terminalOS' },
      { name: '客户端ID', key: 'clientId' },
      { name: '创建时间', width: 160, key: 'createDt', type: 'date' },
      { name: '最后修改时间', width: 160, key: 'lastUpdateDt', type: 'date' },
    ]
    const searchSetup = handleSearchSetup(
      {
        userId: '',
        userName: '',
      },
      messageCenterApi.getOnlineClientList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {},
}
</script>
