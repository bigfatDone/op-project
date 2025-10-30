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
import appCenterApi from '@/api/appCenter'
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
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        errCode: '',
        codeDesc: '',
        serviceName: '',
        serviceDesc: '',
        errRemark: '',
      },
      serviceList: [],
    }
  },
  computed: {
    formConfig({ serviceList }) {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '错误码',
              key: 'errCode',
              rules: [{ required: true, message: '请输入错误码' }],
              span: 12,
            },
            {
              type: 'input',
              label: '错误码描述',
              key: 'codeDesc',
              rules: [{ required: true, message: '请输入错误码描述' }],
              span: 12,
            },
            {
              type: 'select',
              label: '服务名称',
              key: 'serviceName',
              span: 12,
              clearable: true,
              filterable: true,
              options: serviceList,
            },
            {
              type: 'input',
              label: '服务描述',
              key: 'serviceDesc',
              rules: [{ required: true, message: '请选择服务描述' }],
              span: 12,
            },
          ],
        ],
      }
    },
  },
  created() {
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
      appCenterApi.getServerList().then((res) => {
        this.serviceList = res.map((item) => ({ label: item, value: item }))
      })
    },
  },
}
</script>
