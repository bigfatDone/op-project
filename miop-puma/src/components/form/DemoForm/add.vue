<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="700px"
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
  },
  data() {
    return {
      dialogVisible: false,
      form: {
        actionType: '',
        actionCode: '',
        actionTitle: '',
        actionDescTemplate: '',
        actionScore: '',
        calcTimes: '',
        calcSubjectType: '',
        isCalcByApp: '',
        isCalcBySubApp: '',
        isCalcByDate: '',
        calcDateType: '',
        isMore: '',
      },
      formConfig: {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'select',
              label: '行为类型',
              key: 'actionType',
              rules: [{ required: true, message: '请选择行为类型' }],
              span: 12,
              options: [
                { value: 'INTERACTION', label: '互动类' },
                { value: 'FOLLOW', label: '跟进类' },
                { value: 'SERVICE_PROCESS', label: '流程跟进类' },
              ],
            },
            {
              type: 'input',
              label: '行为标题',
              key: 'actionTitle',
              rules: [{ required: true, message: '请输入行为标题' }],
              span: 12,
            },
            {
              type: 'input',
              label: '行为编码',
              key: 'actionCode',
              rules: [{ required: true, message: '请输入行为编码' }],
              span: 12,
            },
            {
              type: 'input',
              label: '行为分值',
              key: 'actionScore',
              rules: [{ required: true, message: '请输入行为分值' }],
              span: 12,
            },
            {
              type: 'input',
              label: '行为描述模板',
              key: 'actionDescTemplate',
              rules: [{ required: true, message: '请输入行为描述模板' }],
              span: 24,
              subtype: 'textarea',
            },
            {
              type: 'input',
              label: '计算次数',
              key: 'calcTimes',
              rules: [{ required: true, message: '请输入计算次数' }],
              span: 12,
            },
            {
              type: 'select',
              label: '统计主体类型',
              key: 'calcSubjectType',
              rules: [{ required: true, message: '请选择统计主体类型' }],
              span: 12,
              options: [
                { value: 'IDENTITY', label: '应用身份' },
                { value: 'POTENTIAL', label: '潜客' },
                { value: 'CUSTOMER', label: '客户身份' },
                { value: 'SERVICE', label: '服务号' },
              ],
            },
            {
              type: 'select',
              label: '是否区分应用',
              key: 'isCalcByApp',
              rules: [{ required: true, message: '请选择是否区分应用' }],
              span: 12,
              options: [
                { value: '1', label: '是' },
                { value: '2', label: '否' },
              ],
            },
            {
              type: 'select',
              label: '是否区分子应用',
              key: 'isCalcBySubApp',
              rules: [{ required: true, message: '请选择是否区分子应用' }],
              span: 12,
              options: [
                { value: '1', label: '是' },
                { value: '2', label: '否' },
              ],
            },
            {
              type: 'select',
              label: '是否区分日期',
              key: 'isCalcByDate',
              rules: [{ required: true, message: '请选择是否区日期' }],
              span: 12,
              options: [
                { value: '1', label: '是' },
                { value: '2', label: '否' },
              ],
            },
            {
              type: 'select',
              label: '统计类型周期',
              key: 'calcDateType',
              rules: [{ required: true, message: '请选择统计类型周期' }],
              span: 12,
              options: [
                { value: 'DAY', label: '日' },
                { value: 'MONTH', label: '月' },
                { value: 'YEAR', label: '年' },
              ],
            },
            {
              type: 'select',
              label: '是否展示更多',
              key: 'isMore',
              rules: [{ required: true, message: '请选择是否区日期' }],
              span: 12,
              options: [
                { value: '1', label: '是' },
                { value: '2', label: '否' },
              ],
            },
          ],
        ],
      },
    }
  },
  created() {
    this.dialogVisible = true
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
