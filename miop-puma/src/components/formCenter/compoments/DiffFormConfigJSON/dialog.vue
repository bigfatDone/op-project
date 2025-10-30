<template>
  <el-dialog title="diff" :visible.sync="dialogConfigJSON" append-to-body :close-on-click-modal="false" fullscreen>
    <el-row class="relative">
      <el-col :span="24">
        <div style="height: 82vh">
          <DiffEditor language="json" :original="originalText" v-model="modifiedText" ref="diffEditor"></DiffEditor>
        </div>
      </el-col>
    </el-row>
    <div slot="footer" class="text-center">
      <el-button @click="navi('previous')">上一行</el-button>
      <el-button @click="navi('next')" class="mr-6">下一行</el-button>
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
      <el-button @click="dialogConfigJSON = false">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import { DiffEditor } from '@/components/common/MonocoEditor'
export default {
  props: {
    original: {
      type: String,
      default: '',
    },
    modified: {
      type: String,
      default: '',
    },
  },
  components: {
    DiffEditor,
  },
  data() {
    return {
      dialogConfigJSON: true,
      originalText: '',
      modifiedText: '',
    }
  },
  created() {
    this.originalText = this.original
    this.modifiedText = this.modified
  },
  methods: {
    handleClose() {
      this.dialogConfigJSON = false
      this.$emit('close')
    },
    handleSubmit() {
      this.$emit('returnValue', this.modifiedText)
      this.handleClose()
    },
    navi(type) {
      this.$refs.diffEditor[type]()
    },
  },
}
</script>
