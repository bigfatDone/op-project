<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="12">
            <el-input v-model="params.name" clearable placeholder="请输入名称"></el-input>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl>
        <div class="text-right">
          <el-button type="primary" class="mr-2 cursor-pointer" @click="add">新增</el-button>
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
      <OpColumn label="操作" fixed="right" :width="80">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="editConfig(scope)">修改</el-button>
            <el-popconfirm :title="`确定删除${scope.row.name}吗？`" @confirm="handleDelete(scope.row)">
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
import formCenterApi from '@/api/formCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
import AddSerial from './components/AddSerial'
import { defineComponent } from 'vue'
export default defineComponent({
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: '序号', width: 50, type: 'index' },
      { name: '名称', key: 'name' },
      { name: '别名', key: 'alias' },
      { name: '规则', key: 'regulation' },
      { name: '当前值', key: 'curValue' },
      { name: '流水号长度	', key: 'noLength' },
    ]
    const searchSetup = handleSearchSetup(
      {
        name: '',
      },
      formCenterApi.getCriteriaList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {
    add() {
      AddSerial().then((form) => {
        formCenterApi.addCriteria(form).then((res) => {
          this.$message.success('新增成功')
          this.pageFind()
        })
      })
    },
    editConfig(scope) {
      AddSerial({
        data: scope.row,
      }).then((form) => {
        formCenterApi.updateCriteria(form).then((res) => {
          this.$message.success('更新成功')
          this.pageFind()
        })
      })
    },
    handleDelete(row) {
      formCenterApi.deleteCriteria({ id: row.id }).then((res) => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
  },
})
</script>
