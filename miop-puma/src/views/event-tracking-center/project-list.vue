<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="项目名称">
              <el-input v-model="params.name" clearable></el-input>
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
        :edit="column.edit"
        @textChange="textChange"
      ></OpColumn>
      <OpColumn label="操作" fixed="right" :width="150">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="manangeProject(scope.row)">管理项目</el-button>
            <el-popconfirm :title="`确定删除${scope.row.name}？`" @confirm="deleted(scope.row)">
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
import eventTrackApi from '@/api/eventTrack'
import addProject from './components/AddProject'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        appCode: '',
        appName: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        {
          name: '项目名称',
          key: 'name',
          edit: true,
        },
        { name: '备注信息', key: 'remark', edit: true },
        { name: '创建人', key: 'creator' },
        { name: '创建时间', key: 'createDt', type: 'date', width: 160 },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    textChange(data) {
      const { scope, key, val } = data
      const params = {
        id: scope.row.id,
      }
      params[key] = val
      eventTrackApi.modifyProject(params).then(() => {
        this.$message.success('修改成功')
        this.pageFind()
      })
    },
    add() {
      addProject({
        title: '新增项目',
      }).then((form) => {
        eventTrackApi.addProject(form).then((res) => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    deleted(val) {
      eventTrackApi.deleteProject({ id: val.id }).then((res) => {
        this.$message.success('删除成功')
        this.pageFind()
      })
    },
    manangeProject(row) {
      this.$router.push({
        name: 'subAppList',
        params: {
          id: row.id,
        },
        query: {
          name: row.name,
        },
      })
    },
    pageFind() {
      this.loading = true
      eventTrackApi
        .getProjectList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = res.total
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
