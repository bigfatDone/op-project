<template>
  <el-dialog
    title="添加外部表"
    :visible.sync="dialogVisible"
    width="60%"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig"> </SchemaForm>
    <div>
      <el-table
        v-loading="loading"
        :data="row.bizEntityFieldList"
        v-if="row.bizEntityFieldList && row.bizEntityFieldList.length > 0"
        style="width: 100%"
        :max-height="500"
      >
        <el-table-column label="序号" fixed align="center" type="index"></el-table-column>
        <el-table-column prop="name" label="名称" fixed align="center"></el-table-column>
        <el-table-column prop="description" label="注释" align="center"> </el-table-column>
        <el-table-column label="数据类型" align="center">
          <el-table-column prop="dataType" label="类型" align="center"></el-table-column>
        </el-table-column>
        <el-table-column label="属性长度" align="center">
          <el-table-column prop="name" label="整数长度" align="center">
            <template slot-scope="scope">
              <span v-if="scope.row.length != 0">{{ scope.row.length }}</span>
            </template>
          </el-table-column>
          <el-table-column label="小数长度" align="center">
            <template slot-scope="scope">
              <span v-if="scope.row.dataType == 'NUMBER'">{{ scope.row.dataDecimal }}</span>
            </template>
          </el-table-column>
        </el-table-column>
        <el-table-column prop="defaultValue" label="默认值" align="center"></el-table-column>
      </el-table>
    </div>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import formCenter from '@/api/formCenter'
export default {
  components: {
    SchemaForm,
  },
  props: ['data', 'boList'],
  data() {
    return {
      dialogVisible: true,
      loading: false,
      form: {
        description: '',
        name: '',
        instance: '',
        source: '',
        outsideForm: '',
      },
      row: {},
      sourceInstList: [],
      dataSourceList: [],
      tableList: [],
    }
  },
  computed: {
    formConfig() {
      return {
        labelWidth: '180px',
        row: {},
        formItemList: [
          [
            {
              type: 'select',
              label: '实例',
              key: 'instance',
              change: this.sourceInstChange,
              options: this.sourceInstList,
              span: 10,
            },
            {
              type: 'select',
              label: '数据源',
              key: 'source',
              change: this.getTableMeta,
              options: this.dataSourceList,
              span: 10,
              filterable: true,
            },
            {
              type: 'select',
              label: '外部表',
              key: 'outsideForm',
              change: this.getColMeta,
              options: this.tableList,
              span: 10,
              filterable: true,
            },
            {
              type: 'input',
              label: '描述',
              key: 'description',
              placeholder: '请输入描述',
              disabled: true,
              span: 10,
            },
            {
              type: 'input',
              label: '名称',
              key: 'name',
              placeholder: '请输入名称',
              disabled: true,
              span: 10,
            },
          ],
        ],
      }
    },
  },
  created() {
    this.getDataSource()
  },
  methods: {
    // 数据源实例
    getDataSource() {
      formCenter.getDataSourceInst().then((res) => {
        this.sourceInstList = res.map((item) => ({ label: item, value: item }))
        this.form.instance = undefined
        this.form.source = undefined
        this.form.outsideForm = undefined
        this.row = {}
        this.dataSourceList = []
        this.tableList = []
        this.form.description = null
        this.form.name = null
      })
    },
    // 数据源
    sourceInstChange() {
      formCenter.getDataSource(this.form.instance).then((res) => {
        this.dataSourceList = res.map((item) => ({ label: item, value: item }))
        this.form.source = undefined
        this.form.outsideForm = undefined
        this.row = {}
        this.tableList = []
        this.form.description = null
        this.form.name = null
      })
    },
    // 表信息
    getTableMeta() {
      let params = {
        dataSourceInstanceId: this.form.instance,
        dataSource: this.form.source,
      }
      formCenter.getTableMeta(params).then((res) => {
        this.tableList = res.map((item) => ({ label: item.name, value: item.name, ...item }))
        this.form.outsideForm = undefined
        this.row = {}
        this.form.description = null
        this.form.name = null
      })
    },
    // 字段信息
    getColMeta() {
      this.tableList.forEach((item) => {
        if (item.value === this.form.outsideForm) {
          this.form.description = item.description
          this.form.name = item.name
        }
      })
      let params = {
        dataSourceInstanceId: this.form.instance,
        dataSource: this.form.source,
        tableName: this.form.outsideForm,
      }
      this.loading = true
      formCenter.getColMeta(params).then((res) => {
        this.row = {
          name: this.form.name,
          description: this.form.description,
          bizEntityFieldList: res,
        }
        this.loading = false
      })
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      if (!this.row.bizEntityFieldList || this.row.bizEntityFieldList.length === 0) {
        this.$message.error('请选择外部表!')
        return
      }
      this.$refs.schemaForm.validate().then(() => {
        this.$emit(
          'returnValue',
          Object.assign(this.row, {
            name: this.form.name,
            description: this.form.description,
          })
        )
        this.handleClose()
      })
    },
  },
}
</script>
