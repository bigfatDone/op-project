<template>
  <el-dialog
    title="复制表单"
    :visible.sync="dialogVisible"
    width="500px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
      <el-form-item label="选择分类" required class="my-2">
        <TagSelector v-model="form.category"></TagSelector>
      </el-form-item>
    </SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import TagSelector from '@/components/selector/TagSelector.vue'
export default {
  components: {
    SchemaForm,
    TagSelector,
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        formKey: '',
      },
    }
  },
  computed: {
    formConfig() {
      return {
        labelWidth: '130px',
        formItemList: [
          [
            {
              type: 'input',
              label: '表单名称',
              key: 'name',
              rules: [{ required: true, message: '请输入表单名称' }],
              span: 24,
            },
            {
              type: 'input',
              label: '关键字(formKey)',
              key: 'formKey',
              rules: [{ required: true, message: '关键字(formKey)' }],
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
