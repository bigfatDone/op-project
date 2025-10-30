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
    type: {
      type: String,
      default: 'add',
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
      permissionNodeKey: '',
      desc: '',
    })
    const formConfig = ref({
      labelWidth: '120px',
      formItemList: [
        [
          {
            type: 'input',
            label: '标签',
            key: 'permissionNodeKey',
            rules: [{ required: true, message: '请输入权限标签, 只允许输入应为和数字', pattern: /^[a-zA-Z0-9_]+$/ }],
            span: 12,
            disabled: props.type === 'edit',
          },
          {
            type: 'input',
            label: '描述',
            key: 'description',
            rules: [{ required: true, message: '请输入标签描述' }],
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
