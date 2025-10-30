<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="800px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
      <el-form-item
        class="mt-3"
        label="配置参数"
        prop="configParams"
        :rules="[{ required: true, message: '请输入配置参数' }]"
      >
        <div class="h-40 w-full">
          <MonacoEditor v-model="form.configParams" language="json"> </MonacoEditor>
        </div>
      </el-form-item>
      <el-form-item class="mt-3" label="拓展参数" prop="expandParams">
        <div class="h-40 w-full">
          <MonacoEditor v-model="form.expandParams" language="json"> </MonacoEditor>
        </div>
      </el-form-item>
    </SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import MonacoEditor from '@/components/common/MonocoEditor'
import { trimJSON } from '@/helper/util'
import SchemaForm from '@/components/form/SchemaForm'
import { booleanOptions } from '@/helper/constant'
export default {
  components: {
    SchemaForm,
    MonacoEditor,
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
        configType: '',
        configParams: '',
        configDesc: '',
        enable: '',
      },
      configTypeList: [],
    }
  },
  computed: {
    formConfig({ configTypeList }) {
      return {
        labelWidth: '80px',
        formItemList: [
          [
            {
              type: 'input',
              label: '配置描述',
              key: 'configDesc',
              rules: [{ required: true, message: '请输入配置描述' }],
              span: 8,
            },
            {
              type: 'select',
              label: '配置类型',
              key: 'configType',
              options: configTypeList,
              rules: [{ required: true, message: '请输入应用名称' }],
              span: 8,
            },
            {
              type: 'select',
              label: '是否启用',
              options: booleanOptions,
              key: 'enable',
              span: 8,
            },
          ],
        ],
      }
    },
  },
  created() {
    this.$store.dispatch('appCenter/getConfigTypeList').then((res) => {
      this.configTypeList = res
    })
    this.form = Object.assign(this.form, this.data)
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$refs.schemaForm.validate().then(() => {
        this.form.configParams = trimJSON(this.form.configParams)
        this.$emit('returnValue', this.form)
        this.handleClose()
      })
    },
  },
}
</script>
