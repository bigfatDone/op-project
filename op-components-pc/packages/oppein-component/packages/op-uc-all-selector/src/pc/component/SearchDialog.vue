<template>
  <div>
    <el-button type="primary" @click="dialogVisible = true">{{ buttonTxt }}</el-button>
    <el-dialog :title="title" :visible.sync="dialogVisible" width="360" :close-on-click-modal="false" :modal="false">
      <div v-if="tips" style="font-size: 14px">{{ tips }}</div>
      <el-input v-model="multipleText" type="textarea" :autosize="{ minRows: 8, maxRows: 16 }" :placeholder="placeholder"></el-input>
      <span slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleSubmit">确 定</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
export default {
  name: 'MultipleSearchDialog',
  props: {
    title: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: ''
    },
    buttonTxt: {
      type: String,
      default: '批量查询'
    },
    tips: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      dialogVisible: false,
      multipleText: ''
    }
  },
  methods: {
    handleSubmit() {
      this.$emit('submit', this.multipleText, () => {
        this.dialogVisible = false
      })
    }
  }
}
</script>
