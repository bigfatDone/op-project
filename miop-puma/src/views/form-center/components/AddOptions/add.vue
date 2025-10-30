<template>
  <el-dialog
    title="新增选项"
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
  data() {
    return {
      dialogVisible: true,
      form: {
        option: '',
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
              label: '选项',
              key: 'option',
              rules: [{ required: true, message: '请输入选项' }],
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
