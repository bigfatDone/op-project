<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="45%"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig"> </SchemaForm>
    <div slot="footer">
      <el-button type="primary" @click="submit">确 定</el-button>
      <el-button @click="handleClose">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
export default {
  components: {
    SchemaForm,
  },
  props: ['data'],
  data() {
    return {
      dialogVisible: true,
      title: '新增流水号',
      form: {
        name: '',
        alias: '',
        regulation: '',
        genType: 'AUTO_INCR',
        noLength: '',
        initValue: '',
        step: '',
      },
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
              label: '名称',
              key: 'name',
              maxlength: 64,
              rules: [{ required: true, message: '请输入名称' }],
              span: 24,
            },
            {
              type: 'input',
              label: '别名',
              key: 'alias',
              disabled: !!this.data,
              rules: [
                { required: true, message: '请输入别名' },
                { pattern: /^[0-9a-zA-Z_]*$/g, message: '只能输入由数字、26个英文字母或者下划线' },
              ],
              span: 24,
            },
            {
              type: 'input',
              label: '规则',
              key: 'regulation',
              rules: [{ required: true, message: '请输入规则' }],
              span: 24,
              tips: '{yyyy}{MM}{dd}{NO}<br>{yyyy}:表示年份<br>{yy}:表示年份后两位，2021则取21<br>{MM} :表示月份，如果月份小于10，则加零补齐，如1月份表示为01。<br>{mm} :表示月份，月份不补齐，如1月份表示为1。<br>{DD} :表示日，如果小于10号，则加零补齐，如1号表示为01。<br>{dd} :表示日，日期不补齐，如1号表示为1。<br>{NO} :表示流水号，前面补零。<br>{no} :表示流水号，后面补零。<br>{xx.xxx} :表示表单中的字符，xx为数据建模别名，xxx为字段名称。例如：{student.name}',
            },
            {
              type: 'radio',
              label: '生成类型',
              key: 'genType',
              rules: [{ required: true, message: '请选择生成类型' }],
              span: 24,
              options: [
                {
                  label: '每天生成',
                  value: 'REPEAT_BY_DAY',
                },
                {
                  label: '递增',
                  value: 'AUTO_INCR',
                },
              ],
            },
            {
              type: 'input',
              label: '流水号长度',
              key: 'noLength',
              rules: [{ required: true, message: '请输入流水号长度' }],
              span: 24,
              tips: '这个长度表示当前流水号的长度数，只包括流水号部分{NO},如果长度为5，当前流水号为5，则在流水号前补4个0，表示为00005。<br>{no}如果长度为5，当前流水号为501，则在流水号后面补5个0，表示为50100000。</br>',
            },
            {
              type: 'input',
              label: '初始值',
              key: 'initValue',
              rules: [{ required: true, message: '请输入初始值' }],
              span: 24,
              tips: '这个初始值表示流水号部分{NO}的初始值。如 2015102700001,初始值为1，则流水号部分的初始值为00001',
            },
            {
              type: 'input',
              label: '步长',
              key: 'step',
              rules: [{ required: true, message: '请输入步长' }],
              span: 24,
              tips: '流水号每次递加的数字，默认步长为1。比如步长为2，则每次获取流水号则在原来的基础上加2。',
            },
          ],
        ],
      }
    },
  },
  created() {
    if (this.data) {
      this.title = '编辑流水号'
      for (const key in this.form) {
        this.form[key] = this.data[key]
      }
      this.form['id'] = this.data.id
    }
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
