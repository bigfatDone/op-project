<template>
  <el-dialog
    title="修改模板文件"
    :visible.sync="dialogVisible"
    width="80%"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <SchemaForm ref="schemaForm" v-model="form" :formConfig="formConfig">
      <el-row>
        <el-col :span="24">
          <div style="height: 60vh">
            <MonacoEditor language="freemarker2" v-model="form.templateContent"></MonacoEditor>
          </div>
        </el-col>
      </el-row>
    </SchemaForm>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import SchemaForm from '@/components/form/SchemaForm'
import { defineComponent, ref, toRefs } from 'vue'
import MonacoEditor from '@/components/common/MonocoEditor'
export default defineComponent({
  components: {
    SchemaForm,
    MonacoEditor,
  },
  props: {
    data: {
      type: Object,
      default: () => {},
    },
  },
  setup(props, { emit }) {
    const { data } = toRefs(props)
    const dialogVisible = ref(true)
    const form = ref({
      description: data.value.description,
      templateContent: data.value.templateContent,
      templateName: data.value.templateName,
      templateType: data.value.templateType,
    })
    const formConfig = {
      labelWidth: '120px',
      formItemList: [
        [
          {
            type: 'input',
            label: '模板描述',
            key: 'description',
            rules: [{ required: true, message: '请输入模板描述' }],
            span: 12,
          },
          {
            type: 'input',
            label: '模板别名',
            key: 'templateName',
            disabled: true,
            span: 12,
          },
        ],
      ],
    }

    const handleClose = () => {
      dialogVisible.value = false
      emit('close')
    }

    const submit = () => {
      emit('returnValue', form.value)
      handleClose()
    }
    return {
      dialogVisible,
      form,
      formConfig,

      handleClose,
      submit,
    }
  },
})
</script>
