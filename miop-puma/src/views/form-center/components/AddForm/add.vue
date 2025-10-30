<template>
  <el-dialog
    title="新增表单"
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
      <el-form-item label="选择建模" required class="my-2">
        <BoSelector v-model="form.bos"></BoSelector>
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
import BoSelector from '@/views/form-center/components/BoSelector'
import TagSelector from '@/components/selector/TagSelector.vue'
import { mapActions } from 'vuex'
export default {
  components: {
    SchemaForm,
    BoSelector,
    TagSelector,
  },
  props: ['data', 'boList'],
  data() {
    return {
      dialogVisible: true,
      form: {
        name: '',
        formKey: '',
        description: '',
        bos: [],
        appCode: '',
      },
      appListAll: [],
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
              label: '表单名称',
              key: 'name',
              rules: [{ required: true, message: '请输入表单名称' }],
              span: 24,
            },
            {
              type: 'input',
              label: '表单别名',
              key: 'formKey',
              rules: [{ required: true, message: '请输入表单别名' }],
              span: 24,
            },
            {
              type: 'select',
              label: '应用码',
              key: 'appCode',
              rules: [{ required: true, message: '请选择应用码' }],
              options: this.appListAll,
              span: 24,
              filterable: true,
            },
            {
              type: 'input',
              label: '描述',
              key: 'description',
              span: 24,
            },
          ],
        ],
      }
    },
  },
  created() {
    this.form = Object.assign(this.form, this.data)
    if (this.boList && this.boList.length > 0) {
      this.form.bos = [...this.boList]
    }
    this.getAppListAll()
  },
  methods: {
    ...mapActions({
      getAppCodeList: 'appCenter/getAppCodeList',
    }),
    async getAppListAll() {
      this.appListAll = await this.getAppCodeList()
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
