<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="100px">
          <el-col :span="6">
            <el-form-item label="子应用编码">
              <el-input v-model="params.subAppCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="子应用名称">
              <el-input v-model="params.subAppName" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="2">
            <el-button plain type="primary" @click="search">搜索</el-button>
          </el-col>
        </el-form>
      </template>
      <template #control>
        <div>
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
      <OpColumn label="操作" fixed="right" :width="260">
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="relateConfig(scope.row)">关联配置</el-button>
            <el-button type="text" @click="toArchive(scope.row)">建档配置</el-button>
            <el-button type="text" @click="toCategory(scope.row)">归属品牌品类</el-button>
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
import appCenterApi from '@/api/appCenter'
import addSubApp from './components/AddSubApp'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  props: ['subAppId'],
  data() {
    return {
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        subAppCode: '',
        subAppName: '',
        appId: this.subAppId,
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        { name: '子应用编码', key: 'subAppCode' },
        { name: '子应用名称', key: 'subAppName' },
      ],
    }
  },
  created() {
    this.$store.commit('tagsView/UPDATE_VISITED_NAME', {
      path: this.$route.path,
      title: this.$route.query.name,
    })
    this.search()
  },
  methods: {
    relateConfig(val) {
      this.$router.push({
        name: 'queryConfigListManage',
        query: {
          id: val.id,
        },
      })
    },
    toArchive(val) {
      this.$router.push({
        name: 'queryFilingListManage',
        query: {
          id: val.id,
          name: val.subAppName,
        },
      })
    },
    toCategory(val) {
      this.$router.push({
        name: 'queryCategoryListManage',
        query: {
          id: val.id,
          name: val.subAppName,
        },
      })
    },
    add() {
      addSubApp({ data: { appId: this.subAppId } }).then((res) => {
        appCenterApi.createSubApp(res).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(val) {
      addSubApp({
        type: 'edit',
        data: val,
      }).then((res) => {
        appCenterApi.modifySubApp(res).then(() => {
          this.$message.success('编辑成功')
          this.pageFind()
        })
      })
    },
    pageFind() {
      this.loading = true
      appCenterApi
        .getSubAppList({ ...this.params })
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
