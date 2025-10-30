<template>
  <div>
    <TableSearch>
      <template #simple>
        <el-form label-width="80px">
          <el-col :span="6">
            <el-form-item label="应用编码">
              <el-input v-model="params.appCode" clearable></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="6">
            <el-form-item label="应用名称">
              <el-input v-model="params.appName" clearable></el-input>
            </el-form-item>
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
    <OpTable :data="tableData" :loading="loading" tableId="appManage">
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
      <OpColumn label="操作" fixed="right" :width="150" initDisplayedColumn>
        <template slot-scope="scope">
          <div>
            <el-button type="text" @click="toSubApp(scope.row)">管理子应用</el-button>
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
import AddApp from './components/AddApp'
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
        { name: '应用编码', key: 'appCode' },
        { name: '应用名称', key: 'appName' },
        { name: '业务负责人', key: 'businessOwner' },
        { name: '产品负责人', key: 'productOwner' },
        { name: '技术负责人', key: 'technicalOwner' },
        { name: '是否显示为树节点', key: 'selectedTreeNodeLabel', width: 120 },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    add() {
      AddApp({
        title: '新增应用',
      }).then((res) => {
        res.selectedTreeNode = res.selectedTreeNode ? 'DISPLAY' : 'HIDE'
        appCenterApi.createApp(res).then(() => {
          this.$message.success('新增成功')
          this.search()
        })
      })
    },
    edit(val) {
      val.selectedTreeNode = val.selectedTreeNode === 'DISPLAY'
      AddApp({
        title: '修改应用',
        data: val,
      }).then((res) => {
        res.selectedTreeNode = res.selectedTreeNode ? 'DISPLAY' : 'HIDE'
        appCenterApi.modifyApp(res).then(() => {
          this.$message.success('编辑成功')
          this.pageFind()
        })
      })
    },
    toSubApp(val) {
      this.$router.push({
        name: 'childAppManage',
        params: {
          subAppId: val.id,
        },
        query: {
          name: val.appName,
        },
      })
    },
    pageFind() {
      this.loading = true
      appCenterApi
        .getAppList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData =
            res.records.map((item) => {
              item.selectedTreeNodeLabel = item.selectedTreeNode === 'DISPLAY' ? '显示' : '隐藏'
              return item
            }) || []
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
