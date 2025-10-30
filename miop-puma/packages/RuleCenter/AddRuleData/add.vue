<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="700px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
      <CompareForm ref="schemaFormChild" :formConfig="compareFormConfig" :value="compareFormVal"></CompareForm>
    </SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose" size="mini">取 消</el-button>
      <el-button type="primary" size="mini" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import CompareForm from './CompareForm.vue'
import { changeControlType, generateTableFieldName } from '../control'
import { addRuleData, modifyRuleData } from '@/api/ruleCenter'
// import { uuid } from '@/helper/tool'
export default {
  components: {
    SchemaForm,
    CompareForm,
  },
  props: {
    title: {
      type: String,
      default: '添加规则',
    },
    ruleKeyList: {
      type: Array,
      default: () => [],
    },
    compareKey: {
      type: Array,
      default: () => [],
    },
    data: {
      type: Object,
      default: () => {},
    },
    dictTypeList: {
      type: Array,
      default: () => [],
    },
    fieldOptions: {
      type: Array,
    },
    type: {
      type: String,
    },
    ruleId: {
      type: String,
    },
    projectId: {
      type: String,
    },
    formInstId: {
      type: String,
    },
    currentDef: {
      type: Object,
      default: () => {},
    },
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        // front_uuid: uuid(),
      },
      compareFormVal: {},
      formConfig: {
        labelWidth: '140px',
        formItemList: [[]],
      },
      compareFormConfig: [],
      extraRules: {},
    }
  },
  computed: {
    apiType() {
      if (this.projectId) {
        return 'assp'
      } else {
        return 'rule'
      }
    },
  },
  created() {
    this.dialogVisible = true
    const rangeList = []
    this.ruleKeyList.forEach((item) => {
      if (item.ctrl_type.indexOf('range') !== -1) rangeList.push(generateTableFieldName(item))
      this.$set(
        this.form,
        generateTableFieldName(item),
        item.ctrl_type.indexOf('range') !== -1
          ? { type: '', val: [] }
          : !!item.mutiple && item.ctrl_type === 'select'
          ? []
          : ''
      )
      this.formConfig.formItemList[0].push({
        type: changeControlType(item.ctrl_type),
        label: `${item.field_desc}${item.append ? item.append : ''}`,
        span: 24,
        key: generateTableFieldName(item),
        options: this.filterDicOptions(item),
        rules: this.filterRules(item),
        mutiple: !!item.mutiple,
        clearable: true,
      })
    })
    this.compareKey.forEach((item) => {
      this.$set(this.compareFormVal, generateTableFieldName(item), {
        type: '',
        val: [],
      })
      this.compareFormConfig.push({
        type: changeControlType(item.ctrl_type),
        label: `${item.field_desc}${item.append ? item.append : ''}`,
        key: generateTableFieldName(item),
        options: item.options ? item.options.map((i) => ({ label: i, value: i })) : [],
        rules: { required: !!item.required, message: item.field_desc + '必填' },
      })
    })

    if (this.data) {
      const _data = JSON.parse(JSON.stringify(this.data))
      for (let key in _data) {
        if (_data[key].type && !rangeList.includes(key)) {
          this.compareFormVal[key] = _data[key]
        } else {
          this.form[key] = _data[key]
          this.ruleKeyList.map((item) => {
            // 不是多选，但是数据却是数组
            if (generateTableFieldName(item) === key && item.ctrl_type === 'select') {
              if (Array.isArray(_data[key]) && !item.mutiple) {
                this.form[key] = _data[key].join(',')
              }
            }
          })
        }
      }
    }
  },
  methods: {
    // 处理校验规则
    filterRules(data) {
      let rules = [{ required: !!data.required, message: data.field_desc + '必填' }]
      if (data.required && data.ctrl_type === 'number') {
        rules.push({
          pattern: data.required && data.ctrl_type === 'number' ? /(^[1-9]+(\.[0-9]*)?)|(^[0]\.\d*)$/ : undefined,
          message: data.field_desc + '需大于0',
        })
      }
      if (data.required && data.ctrl_type.indexOf('range') !== -1) {
        rules.push({
          validator: (rule, value, callback) => {
            this.validateRange(rule, value, callback, data)
          },
          trigger: 'blur',
        })
      }
      return rules
    },
    // 处理range规则
    validateRange(rule, value, callback, data) {
      if (!value.type.length) {
        callback(new Error(data.field_desc + '必填'))
      } else if (value.type.length < 4 && this.isNull(value.val[0])) {
        callback(new Error(data.field_desc + '必填'))
      } else if (value.type.length >= 4 && (this.isNull(value.val[0]) || this.isNull(value.val[1]))) {
        callback(new Error(data.field_desc + '必填'))
      } else {
        callback()
      }
    },
    isNull(data) {
      return data === null || data === undefined || data === ''
    },
    // 额外处理uc字典的选项
    filterDicOptions(data) {
      let options
      // 先处理fieldOptions的值
      if (this.fieldOptions && Array.isArray(this.fieldOptions) && this.fieldOptions.length > 0) {
        const _filedOptions = this.fieldOptions.filter(
          (x) => x.field === data.field_name.split('#')[1] && x.table === data.table_name
        )
        if (_filedOptions.length > 0) {
          return _filedOptions[0].options
        }
      }
      // 配置uc字典的下拉框
      if (data.ctrl_type === 'select' && data.dict_type) {
        let dic = data.dict_type.split(',')
        options = this.dictTypeList.filter((item) => {
          return dic.some((i) => item.code.indexOf(i) != -1)
        })
      } else {
        options = data.options ? data.options.map((i) => ({ label: i, value: i })) : []
      }
      return options
    },
    /**
     * 处理单选下拉框的数据不为数组
     * @param {*} rule 提交表单
     * @param {*} key key值
     * @param {*} form 原始数据
     */
    handlerSelectData(rule, key, form) {
      rule[key] = form[key]
      // 出来单选下拉框的数据为字符串
      let ruleKeyList = [...this.currentDef.condition_fields, ...this.currentDef.callback_fields]
      ruleKeyList.map((item) => {
        // 不是多选，数据为字符串，需要转为数组存储形式
        if (
          generateTableFieldName(item) === key &&
          item.ctrl_type === 'select' &&
          !item.mutiple &&
          !Array.isArray(form[key])
        ) {
          rule[key] = form[key] === '' || form[key] === null ? [] : [].concat(form[key])
        }
      })
    },
    handleClose() {
      this.$emit('close')
    },
    update(form) {
      const rule = {}
      for (const key in form) {
        if (key !== 'id') {
          this.handlerSelectData(rule, key, form)
        }
      }
      modifyRuleData(
        {
          projectId: this.projectId,
          id: this.data.id,
          content: JSON.stringify({
            name: this.ruleId,
            rule,
          }),
        },
        this.apiType
      ).then(() => {
        this.$emit('returnValue')
        this.handleClose()
      })
    },
    add(form) {
      const rule = {}
      for (const key in form) {
        this.handlerSelectData(rule, key, form)
      }
      addRuleData(
        {
          projectId: this.projectId,
          formInstanceId: this.formInstId,
          content: JSON.stringify({
            name: this.ruleId,
            rule,
          }),
        },
        this.apiType
      ).then(() => {
        this.$emit('returnValue')
        this.handleClose()
      })
    },
    submit() {
      Promise.all([this.$refs.schemaForm.validate(), this.$refs.schemaFormChild.validate()])
        .then(() => {
          const form = {
            ...this.form,
            ...this.compareFormVal,
          }
          if (this.type === 'edit') {
            this.update(form)
          } else if (this.type === 'add') {
            this.add(form)
          }
        })
        .catch((e) => {
          console.log(e)
        })
    },
  },
}
</script>
