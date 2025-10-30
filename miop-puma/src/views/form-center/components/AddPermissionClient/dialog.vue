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
import { defineComponent, ref } from 'vue'
export default defineComponent({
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
  setup(props, { emit }) {
    const schemaForm = ref(null)
    const dialogVisible = ref(true)
    const form = ref({
      name: '',
      permissionKey: '',
      formKey: '',
    })
    const formConfig = ref({
      labelWidth: '120px',
      formItemList: [
        [
          {
            type: 'input',
            label: '应用名称',
            key: 'name',
            rules: [{ required: true, message: '请输入应用名称' }],
            span: 12,
          },
          {
            type: 'input',
            label: '应用key',
            key: 'permissionKey',
            rules: [{ required: true, message: '请输入应用key' }],
            span: 12,
          },
          {
            // TODO: 表单key通过列表选择
            type: 'input',
            label: '表单key',
            key: 'formKey',
            rules: [{ required: true, message: '请输入表单key' }],
            span: 12,
          },
        ],
      ],
    })
    const handleClose = () => {
      dialogVisible.value = false
      emit('close')
    }
    const submit = () => {
      schemaForm.value.validate().then(() => {
        emit('returnValue', form.value)
        handleClose()
      })
    }
    Object.assign(form.value, props.data)
    return {
      schemaForm,
      dialogVisible,
      form,
      formConfig,

      handleClose,
      submit,
    }
  },
})
</script>
