<template>
  <el-dialog
    title="关联渠道"
    :visible.sync="dialogVisible"
    width="800px"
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
import payCneterApi from '@/api/payCneter'
import { ref, computed } from 'vue'
export default {
  components: {
    SchemaForm,
  },
  props: ['channelId'],
  setup() {
    const merchantIdList = ref([])
    const formConfig = computed(() => {
      return {
        labelWidth: '120px',
        formItemList: [
          [
            {
              type: 'select',
              label: '商户配置',
              key: 'merchantId',
              rules: [{ required: true, message: '请选择商户配置' }],
              options: merchantIdList.value,
              span: 12,
            },
            {
              type: 'input',
              label: '经销商ID',
              key: 'orgId',
              span: 12,
              rules: [{ required: true, message: '请输入经销商ID' }],
            },
          ],
        ],
      }
    })

    payCneterApi
      .getMerchantList({
        pageNo: 1,
        pageSize: 50,
      })
      .then((res) => {
        merchantIdList.value = res.records.map((item) => ({
          label: item.name,
          value: item.id,
        }))
      })
    return {
      formConfig,
    }
  },
  data() {
    return {
      dialogVisible: true,
      form: {
        merchantId: '',
        orgId: '',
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
