<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="900px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig" :resource="resource"> </SchemaForm>
    <div slot="footer" v-if="!formConfig.disabled">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import getData from '@/api/tableList.js'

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
      default: null,
    },
    formConfig: {
      type: Object,
      default: () => {},
    },
    resource: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      dialogVisible: false,
      form: {},
    }
  },
  created() {
    this.dialogVisible = true
    if (this.data) {
      this.getDetail()
    }
  },
  methods: {
    getDetail() {
      getData(this.resource.read.api, this.resource.read.methods, { id: this.data.id }).then((res) => {
        this.formConfig.formItemList.forEach((item) => {
          item.forEach((it) => {
            this.form[it.key] = res[it.key]
            // 编辑时候不可写
            if (it.editDisabled) {
              it.disabled = true
            }
          })
        })
      })
    },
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
