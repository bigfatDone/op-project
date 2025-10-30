<template>
  <el-dialog
    title="规则数据"
    :visible.sync="dialogVisible"
    width="700px"
    :close-on-click-modal="false"
    :fullscreen="true"
    @close="handleClose"
  >
    <data-view :ruleDef="ruleDef" ref="data_view" :formKey="formKey" :formInstanceId="formInstanceId"></data-view>
    <div slot="footer">
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import DataView from './DataView.vue'
export default {
  components: {
    DataView,
  },
  props: {
    ruleDef: {
      type: Object,
      default: () => {},
    },
    formKey: {
      type: String,
      default: '',
    },
    formInstanceId: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      dialogVisible: true,
    }
  },
  created() {},
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      // const params = this.$refs.data_view.allRuleData
      // const id = this.$refs.data_view.ruleDefId
      this.$emit('returnValue')
      this.handleClose()
    },
  },
}
</script>
