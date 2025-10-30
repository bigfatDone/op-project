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
import { notifyType } from '../config'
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
        serviceName: '',
        notifyWay: '',
        secret: '',
        payNotifyUrl: '',
        refundNotifyUrl: '',
        spPayNotifyUrl: '',
        spRefundNotifyUrl: '',
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: '应用名称',
              key: 'serviceName',
              span: 12,
              rules: [{ required: true, message: '请输入应用名称' }],
            },
            {
              type: 'select',
              label: '通知方式',
              key: 'notifyWay',
              rules: [{ required: true, message: '请选择通知方式' }],
              options: notifyType,
              span: 12,
            },
            {
              type: 'input',
              label: '通信秘钥',
              key: 'secret',
              rules: [{ required: true, message: '请输入通信秘钥' }],
              span: 24,
            },
            {
              type: 'input',
              label: '支付回调地址',
              key: 'payNotifyUrl',
              rules: [{ required: true, message: '请输入默认回调地址' }],
              span: 24,
            },
            {
              type: 'input',
              label: '退款回调地址',
              key: 'refundNotifyUrl',
              rules: [{ required: true, message: '请输入退款回调地址' }],
              span: 24,
            },
            {
              type: 'input',
              label: '商户支付回调地址',
              key: 'spPayNotifyUrl',
              rules: [{ required: true, message: '请输入商户支付回调地址' }],
              span: 24,
            },
            {
              type: 'input',
              label: '商户退款回调地址',
              key: 'spRefundNotifyUrl',
              rules: [{ required: true, message: '请输入商户退款回调地址' }],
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
