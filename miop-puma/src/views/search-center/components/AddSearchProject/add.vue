<template>
  <el-dialog
    title="新增项目"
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
export default {
  components: {
    SchemaForm,
  },
  data() {
    const checkBusinessCode = (rule, value, callback) => {
      console.log(value)
      const reg = /^\w+$/
      if (!reg.test(value)) {
        return callback(new Error('业务编码只能输入数字、英文或者下划线的组合'))
      } else {
        callback()
      }
    }
    return {
      dialogVisible: true,
      form: {
        name: '',
        bizId: '',
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '项目名称',
              key: 'name',
              rules: [{ required: true, message: '请输入项目名称' }],
              span: 24,
            },
            {
              type: 'input',
              label: '业务编码',
              key: 'bizId',
              rules: [
                { required: true, message: '请输入业务编码' },
                { validator: checkBusinessCode, trigger: 'blur' },
              ],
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
