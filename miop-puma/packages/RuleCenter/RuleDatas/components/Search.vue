<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="700px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig"> </SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose" size="mini">取 消</el-button>
      <el-button type="primary" size="mini" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { changeControlType, generateTableFieldName } from '../../control'
export default {
  components: {
    SchemaForm,
  },
  props: {
    title: {
      type: String,
      default: '查询规则',
    },
    ruleKeyList: {
      type: Array,
      default: () => [],
    },
    dictTypeList: {
      type: Array,
      default: () => [],
    },
  },
  data() {
    return {
      dialogVisible: true,
      form: {},
      formConfig: {
        labelWidth: '140px',
        formItemList: [[]],
      },
    }
  },
  created() {
    this.dialogVisible = true
    this.ruleKeyList.forEach((item) => {
      this.$set(this.form, generateTableFieldName(item), !!item.mutiple && item.ctrl_type === 'select' ? [] : '')
      this.formConfig.formItemList[0].push({
        type: changeControlType(
          item.ctrl_type === 'range' ? 'input' : item.ctrl_type === 'daterange' ? 'datetime' : item.ctrl_type
        ),
        label: item.field_desc,
        span: 24,
        key: generateTableFieldName(item),
        options: this.filterDicOptions(item),
      })
    })
  },
  methods: {
    // 额外处理uc字典的选项
    filterDicOptions(data) {
      let options
      // 配置uc字典的下拉框选项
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
    handleClose() {
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm
        .validate()
        .then(() => {
          this.$emit('returnValue', {
            ...this.filterNullForm(this.form),
          })
          this.handleClose()
        })
        .catch((e) => {
          console.log(e)
        })
    },
    filterNullForm(form) {
      let formC = {}
      for (const key in form) {
        if (
          form[key] == '' ||
          form[key] === null ||
          form[key] === undefined ||
          (Array.isArray(form[key]) && form[key].length === 0)
        ) {
          formC[key] = undefined
        } else {
          formC[key] = form[key]
        }
      }
      return formC
    },
  },
}
</script>
