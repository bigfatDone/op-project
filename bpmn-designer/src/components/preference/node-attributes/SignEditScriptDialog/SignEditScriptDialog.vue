<template>
  <el-dialog
    :title="title"
    :width="width"
    top="10vh"
    :visible.sync="visibleDialog"
    append-to-body
    style="border-radius: 12px;"
    destroy-on-close
    @opened="$refs.monacoEditor.init()"
    :close-on-click-modal="false"
  >
  <el-row :gutter="20">
    <el-col :span="5">
      <el-tree
        :data="treeData"
        :props="{
          children: 'children',
          label: 'desc',
          value: 'name',
        }"
        default-expand-all
        @node-click="handleNodeClick"
      ></el-tree>
    </el-col>
    <el-col :span="18">
      <monaco-editor ref="monacoEditor" v-model="scriptStrValue" :language="language" height="calc(100vh - 400px)"/>
    </el-col>
  </el-row>
  
    <template #footer>
      <el-button type="info" plain @click="visibleDialog=false">关闭</el-button>
      <el-button type="primary" ref="copyBtn" @click="confirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import { DefineConfig } from '@/api'
import MonacoEditor from '@/components/common/MonacoEditor';
export default {
  name: "SignEditScriptDialog",
  components: { MonacoEditor },
  props: {
    title: {
      type: String,
      default: '预览'
    },
    width: {
      type: String,
      default: '80%'
    },
    language: {
      type: String,
      default: 'javascript'
    },
    id: {
      type: [String, Number],
      default: ''
    },
    scriptStr: {
      type: String,
      default: null
    },
    callback: {
      type: Function,
      default: null
    }
  },
  data() {
    return {
      visibleDialog: false,
      scriptStrValue: '',
      treeData: [],
    }
  },
  mounted() {
    this.show()
    this.getOption()
  },
  methods: {
    show(id, scriptStr, callback=null) {
      this.visibleDialog = true
      this.scriptStrValue = this.scriptStr
    },
    async getOption() {
      const { status, data } = await this.$request()
        .get(DefineConfig.getTreeMultiInstance, {})
        this.treeData = [data]
    },
    confirm() {
      if (!this.id) return this.__Error("数据异常，刷新页面重试, 缺少id索引！")
      if (this.callback && typeof this.callback == 'function') {
        const isCan = this.callback(this.scriptStrValue);
        if (!isCan) return ;
      }
      // this.$emit('on-confirm', this.id, this.scriptStrValue)
      this.$emit('returnValue', {id: this.id, [this.id]: this.scriptStrValue})
      this.visibleDialog = false
    },
    handleNodeClick(data) {
      let str = '${'+ data.name +'}'
      this.insert(str)
    },
    //统计函数相关配置
    async insert(myValue) {
      if (myValue) {
        this.$refs.monacoEditor.insertText(myValue)
      }
    },
  }
}
</script>

<style scoped>

</style>
