<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="700px"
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
export default {
  components: {
    SchemaForm,
  },
  props: {
    type: {
      type: String,
      default: 'add',
    },
    data: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        appCode: '',
        appName: '',
        businessOwner: '',
        productOwner: '',
        technicalOwner: '',
      },
      platformList: [],
    }
  },
  computed: {
    title({ type }) {
      if (type === 'add') return '新增子应用'
      if (type === 'edit') return '编辑子应用'
      return ''
    },
    formConfig({ platformList }) {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '子应用编码',
              key: 'subAppCode',
              rules: [{ required: true, message: '请输入子应用编码' }],
              span: 12,
              disabled: this.type === 'edit',
            },
            {
              type: 'input',
              label: '子应用名称',
              key: 'subAppName',
              rules: [{ required: true, message: '请输入子应用名称' }],
              span: 12,
            },
            {
              type: 'select',
              label: '子应用平台',
              key: 'platform',
              rules: [{ required: true, message: '请选择子应用平台' }],
              span: 12,
              options: platformList,
            },
            {
              type: 'input',
              label: '应用ID',
              key: 'appId',
              span: 12,
              disabled: true,
            },
          ],
        ],
      }
    },
  },
  created() {
    console.log(this.data)
    this.form = Object.assign(this.form, this.data)
    this.initOptions()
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
    initOptions() {
      this.$store.dispatch('appCenter/getPlatformList').then((res) => {
        this.platformList = res
      })
    },
  },
}
</script>
