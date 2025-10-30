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
        rechargeScore: '',
        remainScoreBeforeRecharge: '',
        remainScoreAfterRecharge: '',
        description: '',
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [],
      },
    }
  },
  watch: {
    form: {
      deep: true,
      handler(val) {
        this.form.remainScoreAfterRecharge = Number(val.remainScoreBeforeRecharge) + Number(val.rechargeScore)
      },
    },
  },
  created() {
    this.form.id = this.data.id
    this.form.remainScoreBeforeRecharge = this.data.remainPoint
    this.form.description = this.data.description
    this.formConfig = {
      labelWidth: '260px',
      formItemList: [
        [
          {
            type: 'input',
            label: '充值积分数',
            clearable: true,
            key: 'rechargeScore',
            rules: [{ required: true, message: '请输入充值积分数' }],
            span: 22,
          },
          {
            type: 'input',
            label: '充值前规则积分池的可发放积分总数',
            disabled: true,
            key: 'remainScoreBeforeRecharge',
            span: 22,
          },
          {
            type: 'input',
            label: '充值后规则积分池的可发放积分总数',
            disabled: true,
            key: 'remainScoreAfterRecharge',
            span: 22,
          },
          {
            type: 'input',
            subtype: 'textarea',
            clearable: true,
            label: '描述',
            key: 'description',
            span: 22,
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
          score: this.form.rechargeScore,
          description: this.form.description,
        })
        this.handleClose()
      })
    },
  },
}
</script>
