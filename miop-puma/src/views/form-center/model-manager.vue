<template>
  <el-container class="business-container">
    <op-aside-tree @node-click="handleNodeClick" :default-expanded-keys="[0]" />
    <el-main style="overflow: hidden">
      <TableSearch>
        <template #simple>
          <el-form label-width="0px">
            <el-col :span="6">
              <el-form-item>
                <el-input v-model="params.name" placeholder="请输入关键字" clearable></el-input>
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
import BusinessObjDialog from './components/BusinessObjDialog'
import { modelStatus } from './components/config'
import { getLabelInOptions } from '@/helper/tool'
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
        name: '',
        appCode: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '序号', width: 50, type: 'index' },
        {
          name: '业务对象名称',
          key: 'name',
          template: (h, props) => {
            return (
              <el-link
                type="primary"
                onClick={() => {
                  this.edit(props.row)
                }}
              >
                {props.row.name}
              </el-link>
            )
          },
        },
        { name: '描述', key: 'description' },
        { name: '数据源', key: 'dataBase' },
        {
          name: '状态',
          key: 'statusDesc',
          template: (h, props) => {
            let value = getLabelInOptions(props.row.statusDesc, modelStatus)
            return h('span', value)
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
      const { appCode, code } = node
      this.params.appCode = appCode
      if (code) {
        this.params.category = code
      } else {
        this.params.category = ''
      }
      this.pageFind()
    },
    add() {
      BusinessObjDialog({
        dataView: {
          type: 'add',
        },
      }).then(() => {
        this.pageFind()
      })
    },
    edit(row) {
      const { id } = row
      BusinessObjDialog({
        dataView: {
          id,
          type: 'edit',
        },
      }).then(() => {
        this.pageFind()
      })
    },
    pageFind() {
      this.loading = true
      formCenterApi
        .getModeList({ ...this.params })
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
<style lang="scss" scoped>
.business-container {
  height: 100%;
  overflow: hidden;
}
</style>
