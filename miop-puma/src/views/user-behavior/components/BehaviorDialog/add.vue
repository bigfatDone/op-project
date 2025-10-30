<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="700px"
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
import { actionType, calcSubjectType, calcDateType, status } from '../config'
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
              clearable: true,
              options: actionType,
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
              label: '业务行为码',
              key: 'businessCode',
              rules: [{ required: true, message: '请输入业务行为码' }],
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
              label: '计算次数',
              key: 'calcTimes',
              rules: [{ required: true, message: '请输入计算次数' }],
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
              type: 'select',
              label: '统计主体类型',
              key: 'calcSubjectType',
              rules: [{ required: true, message: '请选择统计主体类型' }],
              span: 12,
              clearable: true,
              options: calcSubjectType,
            },
            {
              type: 'select',
              label: '是否区分应用',
              key: 'isCalcByApp',
              rules: [{ required: true, message: '请选择是否区分应用' }],
              span: 12,
              clearable: true,
              options: status,
            },
            {
              type: 'select',
              label: '是否区分子应用',
              key: 'isCalcBySubApp',
              rules: [{ required: true, message: '请选择是否区分子应用' }],
              span: 12,
              clearable: true,
              options: status,
            },
            {
              type: 'select',
              label: '是否区分日期',
              key: 'isCalcByDate',
              rules: [{ required: true, message: '请选择是否区日期' }],
              span: 12,
              clearable: true,
              options: status,
            },
            {
              type: 'select',
              label: '统计类型周期',
              key: 'calcDateType',
              rules: [{ required: true, message: '请选择统计类型周期' }],
              span: 12,
              clearable: true,
              options: calcDateType,
            },
            {
              type: 'select',
              label: '是否展示更多',
              key: 'isMore',
              rules: [{ required: true, message: '请选择是否区日期' }],
              span: 12,
              clearable: true,
              options: status,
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
