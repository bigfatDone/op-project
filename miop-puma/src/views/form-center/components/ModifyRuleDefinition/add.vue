<template>
  <el-dialog
    title="修改定义"
    :visible.sync="dialogVisible"
    width="500px"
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
export default {
  components: {
    SchemaForm,
  },
  props: ['data', 'isEdited'],
  data() {
    return {
      dialogVisible: true,
      form: {
        name: '',
        desc: '',
      },
    }
  },
  computed: {
    formConfig() {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '规则id',
              key: 'name',
              rules: [{ required: true, message: '请输入规则id' }],
              span: 24,
              disabled: !this.isEdited,
            },
            {
              type: 'input',
              label: '规则名称',
              key: 'desc',
              rules: [{ required: true, message: '请输入规则名称' }],
              span: 24,
            },
          ],
        ],
      }
    },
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
