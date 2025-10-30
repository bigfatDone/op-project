<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="1000px"
    v-el-drag-dialog
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <op-select-personnel v-model="selectData"></op-select-personnel>
    <div slot="footer">
      <el-button @click="handleClose">取 消</el-button>
      <el-button type="primary" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
export default {
  props: {
    title: {
      type: String,
      default: '',
    },
    data: {
      type: Array,
      default: null,
    },
  },

  data() {
    return {
      selectData: [],
      dialogVisible: false,
    }
  },
  created() {
    this.selectData = Array.isArray(this.data) ? this.data : []
    this.dialogVisible = true
  },
  methods: {
    handleClose() {
      this.dialogVisible = false
      this.$emit('close')
    },
    submit() {
      this.$emit('returnValue', this.selectData)
      this.handleClose()
    },
  },
}
</script>
