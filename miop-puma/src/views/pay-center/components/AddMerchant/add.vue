<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="800px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
      <el-form-item
        class="mt-3"
        label="渠道配置参数"
        prop="configParams"
        :rules="[{ required: true, message: '请输入配置参数' }]"
      >
        <div class="h-96 w-full">
          <MonacoEditor v-model="form.configParams" language="json"> </MonacoEditor>
        </div>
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
import { trimJSON } from '@/helper/util'
import MonacoEditor from '@/components/common/MonocoEditor'
import { businessChannelTypeList } from '../config'
export default {
  components: {
    SchemaForm,
    MonacoEditor,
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
              label: '商户名称',
              key: 'name',
              span: 12,
              rules: [{ required: true, message: '请输入商户名称' }],
            },
            {
              type: 'select',
              label: '商户类型',
              key: 'merchantType',
              rules: [{ required: true, message: '请选择商户类型' }],
              options: businessChannelTypeList,
              span: 12,
            },
            {
              type: 'input',
              label: '商户号',
              key: 'merchantNo',
              rules: [{ required: true, message: '请输入商户号' }],
              span: 12,
            },
            {
              type: 'input',
              label: '商场组织id',
              key: 'orgId',
              rules: [{ required: false, message: '请输入商场组织id' }],
              span: 12,
            },
            {
              type: 'input',
              label: '所属银行支行',
              key: 'bankBranchName',
              rules: [{ required: false, message: '请输入所属银行支行' }],
              span: 12,
            },
            {
              type: 'input',
              label: '所属银行',
              key: 'bankName',
              rules: [{ required: false, message: '请输入所属银行' }],
              span: 12,
            },
            {
              type: 'input',
              label: '银行卡号',
              key: 'bankNo',
              rules: [{ required: false, message: '请输入银行卡号' }],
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
