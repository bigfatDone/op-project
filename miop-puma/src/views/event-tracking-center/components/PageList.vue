<template>
  <div>
    <TableSearch>
      <template #control>
        <el-button type="primary" @click="add">新增</el-button>
        <el-button icon="el-icon-refresh" @click="search"></el-button>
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
      <OpColumn label="操作" fixed="right" :width="120">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="edit(scope.row)">修改</el-button>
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
import eventTrackApi from '@/api/eventTrack'
import handleSearchSetup from '@/setup/views/handleSearch'
import AppPageView from './AppPageView'
import { getCurrentInstance } from 'vue'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  props: ['projectId'],
  setup(props) {
    const vm = getCurrentInstance()
    const { $route } = vm.proxy
    const tableHeader = [
      { name: '序号', width: 50, type: 'index' },
      { name: '页面名称', key: 'name', edit: true },
      { name: 'id类型', key: 'uniqueKeyType' },
      { name: '页面id', key: 'uniqueKey' },
    ]
    const searchSetup = handleSearchSetup(
      {
        subAppId: $route.query.subAppId,
        projectId: props.projectId,
      },
      eventTrackApi.getPageViewList
    )
    searchSetup.search()
    return {
      tableHeader,

      ...searchSetup,
    }
  },
  methods: {
    textChange(data) {
      const { scope, key, val } = data
      const params = {
        subAppId: this.$route.query.subAppId,
        projectId: this.projectId,
        ...scope.row,
      }
      params[key] = val
      eventTrackApi.updatePageView(params).then(() => {
        this.$message.success('修改成功')
        this.pageFind()
      })
    },
    handleDelete(row) {
      eventTrackApi
        .deletedPageView({
          id: row.id,
        })
        .then(() => {
          this.$message.success('删除成功')
          this.pageFind()
        })
        .catch(() => {
          this.$message.error('删除失败')
        })
    },
    add() {
      AppPageView({
        title: '新增页面',
      }).then((res) => {
        const params = {
          subAppId: this.$route.query.subAppId,
          projectId: this.projectId,
          ...res,
        }
        eventTrackApi.createPageView(params).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(row) {
      AppPageView({
        title: '修改页面',
        data: row,
      }).then((res) => {
        const params = {
          subAppId: this.$route.query.subAppId,
          projectId: this.projectId,
          ...res,
        }
        eventTrackApi.updatePageView(params).then(() => {
          this.$message.success('修改成功')
          this.pageFind()
        })
      })
    },
  },
}
</script>
