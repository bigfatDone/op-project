<template>
  <el-dialog
    :title="title"
    :visible.sync="dialogVisible"
    width="500px"
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <mp-upload ref="upload" :fileList.sync="fileList" :limit="limit" :acceptType="acceptType"> </mp-upload>
    <div slot="footer">
      <el-button @click="handleClose" size="mini">取 消</el-button>
      <el-button type="primary" size="mini" @click="submit">确 定</el-button>
    </div>
  </el-dialog>
</template>
<script>
import MpUpload from '@/components/common/Upload'
import { importRuleData } from '@/api/ruleCenter'
export default {
  components: {
    MpUpload,
  },
  props: {
    title: {
      type: String,
      default: '导入规则',
    },
  },
  data() {
    return {
      dialogVisible: true,
      fileList: [],
      limit: 1,
      acceptType: ['xlsx', 'xls'],
    }
  },
  created() {
    this.dialogVisible = true
  },
  methods: {
    handleClose() {
      this.$emit('close')
    },
    submit() {
      if (this.fileList.length > 0) {
        this.$emit('returnValue', {
          fileList: this.fileList,
        })
        this.handleClose()
      } else {
        this.$message.warning('请上传导入规则')
      }
    },
  },
}
</script>
