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
        appCode: '',
        appName: '',
        businessOwner: '',
        productOwner: '',
        technicalOwner: '',
        selectedTreeNode: false,
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '应用编码',
              key: 'appCode',
              rules: [{ required: true, message: '请输入应用编码' }],
              span: 12,
            },
            {
              type: 'input',
              label: '应用名称',
              key: 'appName',
              rules: [{ required: true, message: '请输入应用名称' }],
              span: 12,
            },
            {
              type: 'input',
              label: '业务负责人',
              key: 'businessOwner',
              span: 12,
            },
            {
              type: 'input',
              label: '产品负责人',
              key: 'productOwner',
              span: 12,
            },
            {
              type: 'input',
              label: '技术负责人',
              key: 'technicalOwner',
              span: 12,
            },
            {
              type: 'switch',
              label: '是否显示树节点',
              key: 'selectedTreeNode',
              span: 12,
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
