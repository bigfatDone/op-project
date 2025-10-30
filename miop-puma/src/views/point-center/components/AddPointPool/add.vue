<template>
  <el-dialog
    :title="title"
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
import { pointsCategoryList } from '../config'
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
    appCodeList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: true,
      isEdit: false,
      form: {
        name: '',
        pointsCategory: '',
        appCode: '',
        totalPointLimit: '',
        description: '',
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [],
      },
    }
  },
  created() {
    this.form = Object.assign(this.form, this.data)
    if (this.data && this.data.id) {
      this.isEdit = true
    }
    this.formConfig = {
      labelWidth: '160px',
      formItemList: [
        [
          {
            type: 'input',
            label: '名称',
            clearable: true,
            key: 'name',
            rules: [{ required: true, message: '请输入名称' }],
            span: 12,
          },
          {
            type: 'select',
            label: '类型',
            key: 'pointsCategory',
            clearable: true,
            filterable: true,
            span: 12,
            rules: [{ required: true, message: '请选择类型' }],
            options: pointsCategoryList,
          },
          {
            type: 'select',
            label: '应用码',
            clearable: true,
            key: 'appCode',
            filterable: true,
            options: this.appCodeList,
            rules: [{ required: true, message: '请选择应用码' }],
            span: 12,
          },
          {
            type: 'input',
            label: '总积分上限',
            clearable: true,
            disabled: this.isEdit,
            key: 'totalPointLimit',
            rules: [{ required: true, message: '请输入总积分上限' }],
            span: 12,
          },
          {
            type: 'input',
            label: '可发放积分总数上限',
            clearable: true,
            disabled: this.isEdit,
            hidden: !this.isEdit,
            key: 'remainPoint',
            span: 12,
          },
          {
            type: 'input',
            subtype: 'textarea',
            clearable: true,
            label: '描述',
            key: 'description',
            span: 24,
          },
          {
            type: 'datetime',
            label: '创建时间',
            disabled: this.isEdit,
            hidden: !this.isEdit,
            key: 'createDt',
            span: 12,
          },
          {
            type: 'input',
            label: '创建人',
            disabled: this.isEdit,
            hidden: !this.isEdit,
            key: 'creator',
            span: 12,
          },
        ],
      ],
    }
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.$emit('returnValue', {
          id: this.form.id,
          name: this.form.name,
          appCode: this.form.appCode,
          pointsCategory: this.form.pointsCategory,
          description: this.form.description,
        })
        this.handleClose()
      })
    },
  },
}
</script>
