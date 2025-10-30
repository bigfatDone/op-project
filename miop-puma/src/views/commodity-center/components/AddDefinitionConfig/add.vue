<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="900px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig"></SchemaForm>
    <template v-if="data"> </template>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { OpTable, OpColumn } from '@/components/common/TableWrap'
import SchemaForm from '@/components/form/SchemaForm'
import { datasourceSystemList } from '../config'
import commodityCenterApi from '@/api/commodityCenter'
import handleSearchSetup from '@/setup/views/handleSearch'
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
      default: null,
    },
    attributeCategory: {
      type: String,
      default: 'STANDARD',
    },
  },
  setup(props) {
    if (!props.data) return
    const tableHeader = [
      { name: '标签值', key: 'value', edit: true },
      { name: '标签值代码', key: 'valueCode', edit: true },
      { name: '标签值状态', key: 'status', width: 220 },
    ]
    const searchSetup = handleSearchSetup(
      {
        tagCode: props.data.code,
      },
      commodityCenterApi.getValueTagList
    )
    searchSetup.search()
    return {
      tableHeader,
      ...searchSetup,
    }
  },
  data() {
    return {
      dialogVisible: false,
      form: {
        id: null,
        applicableSystem: 'OPPEIN',
        code: '',
        name: '',
        inputType: 'TEXT',
        attributeCategory: 'STANDARD',
        datasourceSystem: '',
        datasourceCode: '',
        customOptions: '',
        sort: '',
      },
      uniqueKeyTypeList: [],
      applicableSystemList: [
        { label: '欧派产品', value: 'OPPEIN' },
        { label: '外部产品', value: 'EXTERNAL' },
      ],
      attributeCategoryList: [
        { label: '标准品', value: 'STANDARD' },
        { label: '辅材', value: 'MATERIALS' },
        { label: '定制品', value: 'CUSTOMIZED' },
        { label: '卡券', value: 'COUPON' },
        { label: '小样品', value: 'SAMPLE' },
      ],
      inputTypeList: [
        { label: '文本输入框', value: 'TEXT' },
        { label: '数字文本输入框', value: 'NUMBER' },
        { label: '多选框', value: 'CHECKBOX' },
        { label: '单选框', value: 'RADIO' },
        { label: '附件', value: 'ATTACHMENT' },
        { label: '下拉选项', value: 'SELECT' },
      ],
      datasourceSystems: datasourceSystemList,
    }
  },
  computed: {
    formConfig({ applicableSystemList, inputTypeList, datasourceSystems, attributeCategoryList }) {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'input',
              label: 'ID',
              key: 'id',
              placeholder: '',
              span: 12,
            },
            {
              type: 'select',
              label: '适用系统',
              key: 'applicableSystem',
              span: 12,
              multiple: false,
              clearable: true,
              placeholder: 'OPPEIN：欧派产品  EXTERNAL：外部产品',
              options: applicableSystemList,
            },
            {
              type: 'input',
              label: '属性代码',
              key: 'code',
              placeholder: '',
              span: 12,
            },
            {
              type: 'input',
              label: '属性名称',
              key: 'name',
              placeholder: '',
              span: 12,
            },
            {
              type: 'select',
              label: '录入方式',
              key: 'inputType',
              span: 12,
              multiple: false,
              clearable: true,
              options: inputTypeList,
            },
            {
              type: 'select',
              label: '属性分类',
              key: 'attributeCategory',
              span: 12,
              multiple: false,
              clearable: true,
              options: attributeCategoryList,
            },
            {
              type: 'select',
              label: '数据来源系统',
              key: 'datasourceSystem',
              span: 12,
              multiple: false,
              clearable: true,
              options: datasourceSystems,
            },
            {
              type: 'input',
              label: '数据来源编码',
              key: 'datasourceCode',
              placeholder: '',
              span: 12,
            },
            {
              type: 'input',
              label: '自定义选项',
              key: 'customOptions',
              placeholder: '多个值时用逗号隔开',
              span: 12,
            },
            {
              type: 'input',
              label: '排序',
              key: 'sort',
              placeholder: '多个值时用逗号隔开',
              span: 12,
            },
          ],
        ],
      }
    },
  },
  created() {
    this.dialogVisible = true
    if (this.data) {
      this.getDefinitionDetailData(this.data.id)
    } else {
      //this.form.inputType = inputType[0].value
    }

    if (this.attributeCategory) {
      this.form.attributeCategory = this.attributeCategory
    }
    this.initOptions()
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
    initOptions() {
      commodityCenterApi.getUniqueKeyTypeList().then((res) => {
        this.uniqueKeyTypeList = res.map((item) => ({ label: item.name, value: item.code }))
      })
    },
    getDefinitionDetailData(id) {
      commodityCenterApi.getDefinitionDetail(id).then((res) => {
        Object.keys(this.form).forEach((key) => {
          this.form[key] = res[key]
        })
      })
    },
    removeTag(index) {
      this.form.tagValues.splice(index, 1)
    },
    addTag() {
      this.form.tagValues.push({ value: '', valueCode: '' })
    },
    addValueBtn() {
      if ((this.tableData[0] && this.tableData[0].id) || this.tableData.length === 0) {
        this.tableData.unshift({
          tagId: this.data.id,
          valueCode: null,
          value: null,
          status: 'ENABLE',
          isEdit: true,
          isAdd: true,
        })
      }
    },
    addValue(data) {
      let params = {
        tagId: data.tagId,
        tagValues: [
          {
            valueCode: data.valueCode,
            value: data.value,
            status: data.status,
          },
        ],
      }
      if (!data.value || !data.valueCode) {
        this.$message.error('标签值和标签值代码不允许为空!')
        return
      }
      commodityCenterApi.addValueTag(params).then(() => {
        this.$message.success('新增标签值成功')
        this.search()
      })
    },
    saveValue(data) {
      let params = {
        tagValueId: data.id,
        valueCode: data.valueCode,
        value: data.value,
        status: data.status,
      }
      commodityCenterApi.modifyValueTag(params).then(() => {
        this.$message.success('编辑标签值成功')
        this.search()
      })
    },
    deleteValue(data) {
      commodityCenterApi.deleteDefinition({ id: data.id }).then(() => {
        this.$message.success('删除标签值成功')
        this.search()
      })
    },
  },
}
</script>
