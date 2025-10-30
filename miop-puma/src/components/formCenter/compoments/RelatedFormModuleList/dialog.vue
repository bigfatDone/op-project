<template>
  <el-dialog
    title="关联表单模块"
    :visible.sync="dialogVisible"
    append-to-body
    :close-on-click-modal="false"
    width="40%"
    @close="handleClose"
  >
    <el-main style="overflow: hidden">
      <TableSearch>
        <template #simple>
          <el-form label-width="0px">
            <el-col :span="6">
              <el-form-item>
                <el-input v-model="params.name" placeholder="请输入关键字" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item>
                <el-input v-model="params.moduleKey" placeholder="请输入表单Key" clearable></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="2">
              <el-button plain type="primary" @click="search">搜索</el-button>
            </el-col>
          </el-form>
        </template>
      </TableSearch>
      <OpTable
        ref="tableRef"
        :data="tableData"
        :loading="loading"
        :maxHeight="400"
        row-key="moduleKey"
        @selection-change="handleSelectionChange"
      >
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
    <div slot="footer" class="text-center">
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn, TableSearch } from '@/components/common/TableWrap'
import formCenterApi from '@/api/formCenter'
export default {
  props: {},
  components: {
    OpTable,
    OpColumn,
    TableSearch,
  },
  data() {
    return {
      dialogVisible: true,
      loading: false,
      selecteds: [],
      params: {
        pageNo: 1,
        pageSize: 20,
        appCode: '',
        moduleKey: '',
        name: '',
      },
      total: 0,
      tableData: [],
      tableHeader: [
        { name: '', width: 50, type: 'selection' },
        { name: '序号', width: 50, type: 'index' },
        {
          name: '名称',
          key: 'name',
        },
        { name: '关键字', key: 'moduleKey' },
      ],
    }
  },
  created() {
    this.search()
  },
  methods: {
    handleSelectionChange(val) {
      this.selecteds = val
    },
    pageFind() {
      this.loading = true
      formCenterApi
        .getFormModuleList({ ...this.params })
        .then((res) => {
          this.loading = false
          this.tableData = res.records || []
          this.total = res.total
          // setTimeout(() => {
          //   this.$refs.tableRef.$refs.myTable.toggleRowSelection(this.tableData[0], true)
          // })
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
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    handleSubmit() {
      this.$emit('returnValue', this.selecteds)
      this.handleClose()
    },
  },
}
</script>
<style lang="scss" scoped>
::v-deep .el-dialog__body {
  padding-top: 0px !important;
}
</style>
