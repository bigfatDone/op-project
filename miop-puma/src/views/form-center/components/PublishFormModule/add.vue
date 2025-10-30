<template>
  <el-dialog
    title="发布新版"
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
        updateAll: false,
      },
    }
  },
  computed: {
    formConfig() {
      return {
        labelWidth: '150px',
        formItemList: [
          [
            {
              type: 'switch',
              label: '是否更新所有',
              key: 'updateAll',
              rules: [{ required: true, message: '请选择是否更新所有' }],
              span: 12,
              options: [
                { value: true, label: '是' },
                { value: false, label: '否' },
              ],
            },
          ],
        ],
      }
    },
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
