<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="800px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig"> </SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { trimJSON } from '@/helper/util'
import MonacoEditor from '@/components/common/MonocoEditor'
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
        name: '',
        merchantType: '',
        merchantNo: '',
        configParams: '',
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: 'k3组织编码',
              key: 'k3OrgCode',
              span: 12,
              rules: [{ required: true, message: '请输入k3组织编码' }],
            },
            {
              type: 'input',
              label: 'k3组织id',
              key: 'k3OrgId',
              span: 12,
              rules: [{ required: true, message: '请输入k3组织id' }],
            },
            {
              type: 'input',
              label: 'k3组织名称',
              key: 'k3OrgName',
              rules: [{ required: true, message: '请输入商户号' }],
              span: 12,
            },
            {
              type: 'input',
              label: '营销线编码',
              key: 'classifyNo',
              rules: [{ required: true, message: '请输入所属银行支行' }],
              span: 12,
            },
            {
              type: 'input',
              label: '客户所属营销线',
              key: 'classifyName',
              rules: [{ required: true, message: '请输入客户所属营销线' }],
              span: 12,
            },
            {
              type: 'input',
              label: '财务审核人工号',
              key: 'accPersonNo',
              rules: [{ required: true, message: '请输入财务审核人工号' }],
              span: 12,
            },
            {
              type: 'input',
              label: '财务审核人名称',
              key: 'accPersonName',
              rules: [{ required: true, message: '请输入财务审核人工号' }],
              span: 12,
            },
            {
              type: 'input',
              label: '线别所属OA部门编码',
              key: 'belongDepartmentCode',
              rules: [{ required: false, message: '请输入线别所属OA部门编码' }],
              span: 12,
            },
            {
              type: 'input',
              label: '线别所属OA部门名称',
              key: 'belongDepartmentName',
              rules: [{ required: false, message: '请输入线别所属OA部门名称' }],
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
        this.form.configParams = trimJSON(this.form.configParams)
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
  },
}
</script>
