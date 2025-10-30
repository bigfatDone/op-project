<template>
  <el-container class="business-container">
    <op-aside-tree @node-click="handleNodeClick" :default-expanded-keys="[0]" />
    <el-main style="overflow: hidden">
      <TableSearch>
        <template #simple>
          <el-form label-width="0px">
            <el-col :span="6">
              <el-form-item>
                <el-input v-model="params.reportName" placeholder="请输入关键字" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-button plain type="primary" @click="search">搜索</el-button>
            </el-col>
          </el-form>
        </template>
        <template #topControl>
          <div class="text-right mr-2">
            <el-button type="primary" @click="add">添加</el-button>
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
    </el-main>
  </el-container>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import formCenterApi from '@/api/formCenter'
import BusinessReportDialog from './components/BusinessReportDialog'
export default {
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      dataView: { id: '', type: '' },
      loading: false,
      params: {
        pageNo: 1,
        pageSize: 20,
        reportName: '',
        appCode: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        {
          name: '报表名称',
          key: 'reportName',
          template: (h, props) => {
            return (
              <el-link
                type="primary"
                onClick={() => {
                  this.view(props.row)
                }}
              >
                {props.row.reportName}
              </el-link>
            )
          },
        },
        { name: '报表key', key: 'reportKey' },
        {
          name: '操作',
          key: 'edit',
          width: '220',
          template: (h, props) => {
            return (
              <div>
                <el-button
                  type="text"
                  onClick={() => {
                    this.edit(props.row)
                  }}
                >
                  编辑
                </el-button>
                <el-popconfirm
                  title={`确定删除${props.row.reportName}？`}
                  onConfirm={() => {
                    this.delete(props.row)
                  }}
                >
                  <el-button slot="reference" type="text" class="ml-3">
                    删除
                  </el-button>
                </el-popconfirm>
              </div>
            )
          },
        },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    // 左侧分类选中监听
    handleNodeClick(node) {
      this.params.appCode = node.appCode
      this.pageFind()
    },
    add() {
      BusinessReportDialog({
        dataView: {
          type: 'add',
        },
      }).then(() => {
        this.pageFind()
      })
    },
    edit(row) {
      const { reportKey } = row
      BusinessReportDialog({
        dataView: {
          id: reportKey,
          type: 'edit',
        },
      }).then(() => {
        this.pageFind()
      })
    },
    delete(row) {
      const { id } = row
      formCenterApi.reportDelete({ id }).then(() => {
        this.$message.success('删除成功！')
        this.pageFind()
      })
    },
    view(row) {
      this.$router.push({
        name: 'businessReportView',
        params: {
          reportKey: row.reportKey,
        },
      })
    },
    pageFind() {
      this.loading = true
      formCenterApi
        .reportList({ ...this.params })
        .then((res) => {
          this.loading = false
          if (res) {
            this.tableData = res.records || []
            this.total = res.total
          } else {
            this.total = 0
            this.tableData = []
          }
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
<style lang="scss" scoped>
.business-container {
  height: 100%;
  overflow: hidden;
}
</style>
