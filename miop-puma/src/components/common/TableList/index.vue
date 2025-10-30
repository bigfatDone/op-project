<template>
  <div>
    <el-row :gutter="10">
      <el-card shadow="never" class="my-3 mx-1">
        <SchemaForm ref="schemaForm" v-model="form" :formConfig="SearchConfig.formConfig" :resource="Resource">
          <template #row>
            <el-col :span="6" class="pt-2 ml-4">
              <el-button plain type="primary" @click="search">搜索</el-button>
            </el-col>
          </template>
        </SchemaForm>
      </el-card>
      <div class="flex justify-between mx-1 mt-1">
        <div class="button">
          <el-button plain type="primary" v-if="Resource.import" @click="handleImport">{{
            Resource.import.alias || '导入'
          }}</el-button>
          <el-button plain type="primary" v-if="Resource.export" @click="exports">{{
            Resource.export.alias || '导出'
          }}</el-button>
          <el-button plain type="primary" v-if="Resource.template" @click="downTemplate">{{
            Resource.template.alias || '下载模板'
          }}</el-button>
          <el-button plain type="primary" v-if="Resource.create" @click="add">{{
            Resource.create.alias || '新增'
          }}</el-button>
          <el-button
            plain
            type="primary"
            v-for="btn of Buttons"
            :key="btn.alias"
            :disabled="controlButtonDisable(btn)"
            @click="handleControlButtonClick(btn)"
            >{{ btn.alias }}</el-button
          >
        </div>
        <op-table-header-config class="ml-2" :table-id="tableId"></op-table-header-config>
      </div>
    </el-row>
    <op-table
      :data="TableConfig.data"
      :table-id="tableId"
      :loading="loading"
      :updateToFix="TableConfig.updateToFix"
      :bottomOffset="TableConfig.bottomOffset"
      :maxHeight="TableConfig.maxHeight"
      @search="search"
      @selection-change="handleSelectionChange"
      class="mt-2"
    >
      <op-column
        v-for="(column, index) of tableHeader"
        @selection-change="handleSelectionChange"
        :key="column.key || '' + index"
        :type="column.type"
        :width="column.width"
        :min-width="column.minWidth"
        :label="column.name"
        :template="column.template"
        :tooltipTemplate="column.tooltipTemplate"
        :prop="column.key"
        :showTooltip="column.showTooltip"
      ></op-column>
      <op-column
        label="操作"
        fixed="right"
        :width="operate ? operate.width : 140"
        v-if="Resource.update || Resource.read || Resource.delete"
      >
        <template slot-scope="scope">
          <div>
            <el-button type="text" class="mr-2" v-if="Resource.update" @click="edit(scope.row, true)">{{
              Resource.update.alias || '编辑'
            }}</el-button>
            <el-button type="text" class="mr-2" v-if="Resource.read" @click="edit(scope.row, false)">{{
              Resource.read.alias || '查看'
            }}</el-button>
            <el-popconfirm title="确定删除吗？" v-if="Resource.delete" @confirm="handleDelete(scope.row)">
              <el-button slot="reference" type="text" class="mx-2">{{ Resource.delete.alias || '删除' }}</el-button>
            </el-popconfirm>
            <el-button
              type="text"
              class="mr-2"
              v-for="btn of operate.list"
              :key="btn.alias"
              @click="handleRowClick(btn, scope.row)"
              >{{ btn.alias }}</el-button
            >
          </div>
        </template>
      </op-column>
    </op-table>
    <div class="text-right pt-2">
      <el-pagination
        @current-change="handleCurrentChange"
        @size-change="handleSizeChange"
        :current-page="params.pageNo"
        :page-sizes="[10, 20, 50]"
        :page-size="params.pageSize"
        layout="total, sizes, prev, pager, next"
        :total="total"
      ></el-pagination>
    </div>
  </div>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { CreateVueFuncAdd, CreateVueFuncImport } from '@/components/common/TableList/components'
import getData from '@/api/tableList.js'
import { getBlobData, importBlobData } from '@/api/tableList.js'
import { downloadBlob } from '@/helper/tool'

export default {
  components: { SchemaForm },
  props: {
    reportKey: {
      type: String,
      default: '',
    },
    SearchConfig: {
      type: Object,
      default: () => {
        return {
          formConfig: {
            labelWidth: '120px',
            formItemList: [],
          },
        }
      },
    },
    TableConfig: {
      type: Object,
      default: () => {
        return {
          data: [],
          tableHeader: [],
        }
      },
    },
    Resource: {
      type: Object,
      default: () => {},
    },
    FormConfig: {
      type: Object,
      default: () => {},
    },
    extraFormItem: {
      type: Array,
      default: () => [],
    },
    Buttons: {
      type: Array,
      default: () => [],
    },
  },
  computed: {
    tableId() {
      return 'activitytable' + this.reportKey
    },
    tableHeader() {
      const tableHeader = this.TableConfig.tableHeader
      tableHeader.unshift({
        type: 'selection',
      })
      return tableHeader
    },
    operate() {
      return this.TableConfig.operate
    },
  },
  data() {
    return {
      form: {},
      loading: false,
      total: 0,
      params: {
        pageNo: 1,
        pageSize: 20,
      },
      selectionRow: [],
      selectionIds: [],
    }
  },
  mounted() {
    this.search()
  },
  methods: {
    handleRowClick(config, row) {
      this.$message('点击了' + config.alias)
    },
    handleControlButtonClick(config) {
      const { type } = config
      if (type === 'batch') {
        this.handleBatch(config)
      }
    },
    handleBatch(config) {
      const { api, methods, alias } = config
      if (api) {
        getData(api, methods, {
          ids: [...this.selectionIds],
        }).then((res) => {
          this.$message.success(alias + '成功')
          this.search()
        })
      }
      console.log(this.selectionIds)
    },
    handleSelectionChange(val) {
      this.selectionIds = val.map((item) => item.id)
      this.selectionRow = val
    },
    controlButtonDisable(config) {
      const { type } = config
      if (type === 'batch') {
        return this.selectionIds.length === 0
      }
      return true
    },
    add() {
      CreateVueFuncAdd({
        type: 'add',
        title: this.Resource.create.alias,
        formConfig: this.FormConfig,
        resource: this.Resource,
      }).then((res) => {
        getData(this.Resource.create.api, this.Resource.create.methods, { ...res }).then((res) => {
          this.$message.success(this.Resource.create.alias + '成功')
          this.search()
        })
      })
    },
    edit(row, isEdit) {
      const formConfig = JSON.parse(JSON.stringify(this.FormConfig))
      formConfig.disabled = !isEdit
      formConfig.formItemList.forEach((item) => {
        if (this.extraFormItem && this.extraFormItem.length > 0) {
          item.push(...this.extraFormItem)
        }
      })
      CreateVueFuncAdd({
        type: 'view',
        title: isEdit ? '编辑' : '查看',
        data: row,
        resource: this.Resource,
        formConfig,
      }).then((res) => {
        getData(this.Resource.update.api, this.Resource.update.methods, { ...res, id: row.id }).then((res) => {
          this.$message.success(this.Resource.update.alias + '成功')
          this.search()
        })
      })
    },
    handleDelete(row) {
      getData(this.Resource.delete.api, this.Resource.delete.methods, { id: row.id }).then((res) => {
        this.$message.success(this.Resource.delete.alisa + '成功')
        this.search()
      })
    },
    handleImport() {
      CreateVueFuncImport({}).then((res) => {
        importBlobData(this.Resource.import.api, this.Resource.import.methods, { file: res.fileList[0].file }).then(
          (res) => {
            this.$message.success(this.Resource.import.alias + '成功')
            this.search()
          }
        )
      })
    },
    exports() {
      getBlobData(this.Resource.export.api, this.Resource.export.methods, { ...this.params, ...this.form }).then(
        (res) => {
          const date = new Date().getFullYear() + '' + (new Date().getMonth() + 1) + '' + new Date().getDate()
          const fileName = this.Resource.export.alias + date + '.xlsx'
          downloadBlob(res, fileName)
        }
      )
    },
    downTemplate() {
      getBlobData(this.Resource.template.url, this.Resource.template.methods, {}).then((res) => {
        const date = new Date().getFullYear() + '' + (new Date().getMonth() + 1) + '' + new Date().getDate()
        const fileName = this.Resource.template.alias + date + '.xlsx'
        downloadBlob(res, fileName)
      })
    },
    pageFind() {
      this.loading = true
      getData(this.Resource.list.url, this.Resource.list.methods, { ...this.params, ...this.form })
        .then((res) => {
          this.loading = false
          this.TableConfig.data = res.records || []
          this.total = Number(res.total)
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
      this.$refs.schemaForm.validate().then(() => {
        this.pageFind()
        this.params.pageNo = 1
      })
    },
  },
}
</script>
