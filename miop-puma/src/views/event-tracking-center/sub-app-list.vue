<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="应用名称">
              <el-input v-model="params.subAppName" clearable></el-input>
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
      <OpColumn label="操作" fixed="right" :width="120">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="setConfig(scope.row)">配置</el-button>
            <!-- <el-button type="text" @click="copy(scope.row)">复制</el-button> -->
            <el-popconfirm :title="`确定删除${scope.row.subAppName}吗？`" @confirm="handleDelete(scope.row)">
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
import addProjectSubApp from './components/AddSubApp'
import updateTagsView from '@/mixins/updateTagsName'
import handleSearchSetup from '@/setup/views/handleSearch'
export default {
  mixins: [updateTagsView],
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  props: ['id'],
  setup(props) {
    const tableHeader = [
      { name: '序号', width: 50, type: 'index' },
      { name: '子应用编码', key: 'subAppCode' },
      { name: '子应用名称', key: 'subAppName' },
      { name: '子应用id', key: 'subAppId' },
      { name: '业务负责人', key: 'businessOwner' },
      { name: '产品负责人', key: 'productOwner' },
      { name: '技术负责人', key: 'technicalOwner' },
    ]
    const searchSetup = handleSearchSetup(
      {
        projectId: props.id,
        subAppName: '',
      },
      eventTrackApi.getProjectAppList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  methods: {
    add() {
      addProjectSubApp({
        projectId: this.id,
      }).then((res) => {
        eventTrackApi
          .projectCreateApp({
            projectId: this.id,
            subAppIds: res,
          })
          .then(() => {
            this.$message.success('新增成功')
            this.search()
          })
      })
    },
    handleDelete(row) {
      eventTrackApi
        .deleteProjectApps({
          subAppIds: [row.subAppId],
          projectId: this.id,
        })
        .then(() => {
          this.$message.success('删除成功')
          this.pageFind()
        })
        .catch(() => {
          this.$message.error('删除失败')
        })
    },
    setConfig(row) {
      this.$router.push({
        name: 'subAppConfig',
        params: {
          id: this.id,
        },
        query: {
          subAppId: row.subAppId,
          name: row.subAppName,
        },
      })
    },
  },
}
</script>
