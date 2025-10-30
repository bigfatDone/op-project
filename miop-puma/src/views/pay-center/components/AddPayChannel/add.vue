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
import { channelTypeList, channelStatus } from '../config'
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
        channelType: '',
        status: '',
        extendParams: '',
        appCode: '',
        subAppCode: '',
        merchantId: '',
        validTimes: '',
        remark: '',
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'select',
              label: '渠道类型',
              key: 'channelType',
              span: 12,
              rules: [{ required: true, message: '请输入渠道类型' }],
              options: channelTypeList,
            },
            {
              type: 'select',
              label: '渠道状态',
              key: 'status',
              options: channelStatus,
              span: 12,
            },
            {
              type: 'input',
              label: '配置参数',
              key: 'extendParams',
              span: 12,
            },
            {
              type: 'input',
              label: '应用码',
              key: 'appCode',
              rules: [{ required: true, message: '请输入应用码' }],
              span: 12,
            },
            {
              type: 'input',
              label: '子应用码',
              key: 'subAppCode',
              rules: [{ required: true, message: '请输入子应用码' }],
              span: 12,
            },
            {
              type: 'input',
              label: '商场id',
              key: 'orgId',
              rules: [{ required: false, message: '请输入商场id' }],
              span: 12,
            },
            {
              type: 'input',
              label: '商户配置ID',
              key: 'merchantId',
              rules: [{ required: true, message: '请输入商户配置ID' }],
              span: 12,
            },
            {
              type: 'input',
              label: '订单有效时长(秒)',
              key: 'validTimes',
              rules: [{ required: true, message: '请输入订单有效时长(秒)' }],
              span: 12,
            },
            {
              type: 'input',
              subType: 'textarea',
              label: '备注',
              key: 'remark',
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
