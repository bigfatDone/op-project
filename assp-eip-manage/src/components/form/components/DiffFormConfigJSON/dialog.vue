<template>
  <el-dialog title="diff" :visible.sync="dialogConfigJSON" append-to-body :close-on-click-modal="false" fullscreen custom-class="diffElDialog">
    <el-row>
      <el-col :span="12" style="padding-bottom: 2px">
        <span style="padding-right: 5px">执行人：<el-tag v-if="originalNode.auditorName">{{originalNode.auditorName}}</el-tag></span>
        <span style="padding-right: 5px">审批节点：<el-tag v-if="originalNode.taskName">{{originalNode.taskName}}</el-tag></span>
        <span>操作时间：{{originalNode.completeTime}}</span>
      </el-col>
      <el-col :span="12" style="padding-bottom: 2px">
        <span style="padding-right: 5px">执行人：<el-tag v-if="modifiedNode.auditorName">{{modifiedNode.auditorName}}</el-tag></span>
        <span style="padding-right: 5px">审批节点：<el-tag v-if="modifiedNode.taskName">{{modifiedNode.taskName}}</el-tag></span>
        <span>操作时间：{{modifiedNode.completeTime}}</span>
      </el-col>
    </el-row>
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
<!--      <el-button type="primary" @click="handleSubmit">确 定</el-button>-->
      <el-button @click="dialogConfigJSON = false">返回</el-button>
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
    originalNode: {
      type: Object,
      default: () => {},
    },
    modifiedNode: {
      type: Object,
      default: () => {},
    }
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
    // console.log(this.originalText, this.modifiedText)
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
<style>
.diffElDialog .el-dialog__body {
  padding-top: 10px;
}
</style>
