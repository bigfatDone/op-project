<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="800px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig"></SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { dataBaseList, systemList, dataCornItem } from '../config'
export default {
  components: {
    SchemaForm,
  },
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Object,
      default: () => {},
    },
    disabled: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        sysPlatform: '',
        businessType: '',
        dataSource: '',
        bizCron: '',
        remark: '',
        bizSql: '',
      },
      formConfig: {
        disabled: this.disabled,
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'select',
              label: '系统',
              key: 'sysPlatform',
              span: 12,
              rules: [{ required: true, message: '请选择系统' }],
              options: systemList,
            },
            {
              type: 'input',
              label: '模块',
              key: 'businessType',
              rules: [{ required: true, message: '请输入模块' }],
              span: 12,
            },
            {
              type: 'select',
              label: '数据库',
              key: 'dataSource',
              rules: [{ required: true, message: '请选择数据库' }],
              span: 12,
              options: dataBaseList,
            },
            {
              type: 'select',
              label: '执行频率',
              key: 'bizCron',
              rules: [{ required: true, message: '请选择执行频率' }],
              span: 12,
              options: dataCornItem,
            },
            {
              type: 'input',
              label: '功能说明',
              key: 'remark',
              rules: [{ required: true, message: '请输入功能说明' }],
              span: 12,
            },
            {
              type: 'input',
              subtype: 'textarea',
              label: '监控sql',
              key: 'bizSql',
              rules: [{ required: true, message: '请输入监控sql' }],
              span: 24,
            },
          ],
        ],
      },
    }
  },
  created() {
    this.form = Object.assign(this.form, this.data)
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
  },
}
</script>
