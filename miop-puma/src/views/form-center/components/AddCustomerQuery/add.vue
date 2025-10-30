<template>
  <el-dialog
    title="关联查询"
    :visible.sync="dialogVisible"
    width="1000px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
      <el-col :span="24">
        <el-form-item label="参数配置" class="mt-2">
          <el-tabs v-model="activeName" addable @edit="addConfig">
            <el-tab-pane label="条件字段" name="condition">
              <OpTable :data="conditionFieldList" :maxHeight="400">
                <OpColumn
                  v-for="column in conditionHeader"
                  :key="column.key"
                  :type="column.type"
                  :width="column.width"
                  :label="column.name"
                  :prop="column.key"
                  :template="column.template"
                ></OpColumn>
                <OpColumn label="操作" fixed="right" :width="80">
                  <template slot-scope="scope">
                    <div>
                      <el-button type="text" @click="removeCondition(scope)">删除</el-button>
                    </div>
                  </template>
                </OpColumn>
              </OpTable>
            </el-tab-pane>
            <el-tab-pane label="返回字段" name="result">
              <OpTable :data="resultFieldList" :maxHeight="400">
                <OpColumn
                  v-for="column in resultHeader"
                  :key="column.key"
                  :type="column.type"
                  :width="column.width"
                  :label="column.name"
                  :prop="column.key"
                  :template="column.template"
                ></OpColumn>
                <OpColumn label="操作" fixed="right" :width="80">
                  <template slot-scope="scope">
                    <div>
                      <el-button type="text" @click="removeResult(scope)">删除</el-button>
                    </div>
                  </template>
                </OpColumn>
              </OpTable>
            </el-tab-pane>
          </el-tabs>
        </el-form-item>
      </el-col>
    </SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { OpTable, OpColumn } from '@/components/common/TableWrap'
export default {
  components: {
    SchemaForm,
    OpTable,
    OpColumn,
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
        alias: '',
        requestType: '',
        requestUrl: '',
        conditionField: '',
        resultField: '',
      },
      activeName: 'condition',
      formConfig: {
        labelWidth: '80px',
        formItemList: [
          [
            {
              type: 'input',
              label: '名称',
              key: 'name',
              rules: [{ required: true, message: '请输入名称' }],
              span: 8,
            },
            {
              type: 'input',
              label: '别名',
              key: 'alias',
              rules: [{ required: true, message: '请输入别名' }],
              span: 8,
            },
            {
              type: 'input',
              label: '备注',
              key: 'description',
              span: 8,
            },
            {
              type: 'select',
              label: '组件类型',
              key: 'componentType',
              rules: [{ required: true, message: '请输入组件类型' }],
              options: [
                { label: '多选框', value: 'SELECT' },
                { label: '对话框', value: 'DIALOG' },
              ],
              span: 8,
            },
            {
              type: 'input',
              label: '请求地址',
              rules: [{ required: true, message: '请输入请求地址' }],
              key: 'requestUrl',
              span: 8,
            },
            {
              type: 'radio',
              label: '请求类型',
              key: 'requestType',
              span: 8,
              rules: [{ required: true, message: '请选择请求类型' }],
              options: [
                {
                  label: 'POST',
                  value: 'POST',
                },
                {
                  label: 'GET',
                  value: 'GET',
                },
              ],
            },
          ],
        ],
      },
      conditionFieldList: [],
      resultFieldList: [],
      conditionHeader: [
        {
          name: '字段',
          key: 'field',
          template: (h, props) => {
            return <el-input v-model={props.row.field} disabled={props.row.flag} clearable></el-input>
          },
        },
        {
          name: '注释',
          key: 'comments',
          template: (h, props) => {
            return <el-input v-model={props.row.comments} clearable></el-input>
          },
        },
        {
          name: '类型',
          key: 'type',
          template: (h, props) => {
            return (
              <el-select v-model={props.row.type}>
                <el-option label="参数传入" value="1"></el-option>
                <el-option label="固定值" value="2"></el-option>
              </el-select>
            )
          },
        },
        {
          name: '值类型',
          key: 'valueType',
          template: (h, props) => {
            return (
              <el-select v-model={props.row.valueType}>
                <el-option label="数组" value="array"></el-option>
                <el-option label="字符串" value="string"></el-option>
              </el-select>
            )
          },
        },
        {
          name: '默认值',
          key: 'defaultValue',
          template: (h, props) => {
            return <el-input v-model={props.row.defaultValue} clearable></el-input>
          },
        },
      ],
      resultHeader: [
        {
          name: '字段',
          key: 'field',
          template: (h, props) => {
            return <el-input v-model={props.row.field} disabled={props.row.flag} clearable></el-input>
          },
        },
        {
          name: '注释',
          key: 'comments',
          template: (h, props) => {
            return <el-input v-model={props.row.comments}></el-input>
          },
        },
      ],
    }
  },
  created() {
    this.form = Object.assign(this.form, this.data)
    this.initConfig()
  },
  methods: {
    initConfig() {
      const { conditionField, resultField } = this.form
      if (conditionField) {
        const _list = JSON.parse(conditionField)
        this.conditionFieldList = _list.map((item) => {
          return item
        })
      }
      if (resultField) {
        const _list = JSON.parse(resultField)
        this.resultFieldList = _list.map((item) => {
          return item
        })
      }
    },
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.form.conditionField = JSON.stringify(this.conditionFieldList)
        this.form.resultField = JSON.stringify(this.resultFieldList)
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
    addConfig() {
      if (this.activeName === 'condition') {
        const conditionObj = {
          field: '',
          comments: '',
          type: '', // 1: 参数传入， 2: 固定值
          valueType: '', // array|string
          defaultValue: '', // 固定值时的默认值
          controlType: 1, // 保留字段，用于后续拓展控件类型
        }
        this.conditionFieldList.push(conditionObj)
      } else if (this.activeName === 'result') {
        const resultObj = {
          field: '',
          comments: '',
        }
        this.resultFieldList.push(resultObj)
      }
    },
    removeCondition(scope) {
      const { $index: index } = scope
      this.conditionFieldList.splice(index, 1)
    },
    removeResult(scope) {
      const { $index: index } = scope
      this.resultFieldList.splice(index, 1)
    },
  },
}
</script>
