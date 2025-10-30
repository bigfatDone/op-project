<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="系统">
              <el-input v-model="params.sysPlatform" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="模块">
              <el-input v-model="params.sysModule" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="节点">
              <el-input v-model="params.sysNode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="标题">
              <el-input v-model="params.title" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="内容">
              <el-input v-model="params.content" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #topControl>
        <div class="text-right mr-3">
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
        :sortable="true"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="120">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="viewConfig(scope.row)">查看</el-button>
            <el-button type="text" @click="editConfig(scope.row)">修改</el-button>
            <el-popconfirm :title="`确定删除${scope.row.title}吗？`" @confirm="handleDelete(scope.row)">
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
import messageCenterApi from '@/api/messageCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
import ViewTemplate from './components/ViewTemplate'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  setup(props) {
    const tableHeader = [
      { name: '系统', key: 'sysPlatform' },
      { name: '模块', key: 'sysModule' },
      { name: '节点', key: 'sysNode' },
      { name: '标题', key: 'title' },
      { name: '创建时间', key: 'createDt', type: 'date' },
    ]
    const searchSetup = handleSearchSetup(
      {
        sysPlatform: '',
        sysModule: '',
        sysNode: '',
        title: '',
        content: '',
        orderDescs: [{ col: 'create_dt', asc: true }],
      },
      messageCenterApi.getMessageTemplateList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {
    add() {
      ViewTemplate({
        type: 'add',
        title: '新增',
      }).then((res) => {
        messageCenterApi.addMessageTemplate(res).then(() => {
          this.$message.success('编辑成功')
          this.search()
        })
      })
    },
    viewConfig(row) {
      ViewTemplate({
        type: 'view',
        title: '查看',
        data: row,
      }).then((res) => {})
    },
    editConfig(row) {
      ViewTemplate({
        type: 'edit',
        title: '修改',
        data: row,
      }).then((res) => {
        messageCenterApi.modifyMessageTemplate(res).then(() => {
          this.$message.success('编辑成功')
          this.search()
        })
      })
    },
    handleDelete(row) {
      this.loading = true
      messageCenterApi
        .deleteMessageTemplate({ messageTemplateIds: [row.id] })
        .then(() => {
          this.$message.success('删除成功')
          this.search()
        })
        .finally(() => {
          this.loading = false
        })
    },
  },
}
</script>
