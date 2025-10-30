<template>
  <el-dialog title="配置JSON" :visible.sync="dialogConfigJSON" append-to-body :close-on-click-modal="false" fullscreen>
    <el-row class="relative" :gutter="10">
      <el-col :span="18">
        <span>当前配置json</span>
        <div style="height: 79vh">
          <MonacoEditor language="json" v-model="currentJSONStr" ref="jsonEditor"></MonacoEditor>
        </div>
      </el-col>
      <el-col :span="6">
        <span>导入对比后的增量控件</span>
        <div style="height: 79vh">
          <MonacoEditor language="json" v-model="newConfig" ref="newConfig"></MonacoEditor>
        </div>
      </el-col>
    </el-row>
    <div slot="footer" class="text-center">
      <el-button type="warning" size="mini" @click="addkey">添加key值</el-button>
      <el-button type="danger" size="mini" @click="exportJSON">下载JSON</el-button>
      <el-upload
        action=""
        :show-file-list="false"
        :auto-upload="false"
        :on-change="importJSON"
        class="inline-block mx-2 mr-6"
      >
        <el-button slot="trigger" size="mini" type="danger">导入JSON</el-button>
      </el-upload>
      <el-button type="danger" size="mini" @click="exportXlsx">下载XLSX</el-button>
      <el-upload
        action=""
        :show-file-list="false"
        :auto-upload="false"
        :on-change="importXlsx"
        class="inline-block mx-2 mr-6"
      >
        <el-button slot="trigger" size="mini" type="danger">导入XLSX</el-button>
      </el-upload>
      <el-button type="primary" @click="handleSubmit">确 定</el-button>
      <el-button @click="dialogConfigJSON = false">取 消</el-button>
    </div>
  </el-dialog>
</template>
<script>
import MonacoEditor from '@/components/common/MonocoEditor'
import DiffFormConfigJSON from '../DiffFormConfigJSON/index'
import { updateConfigJSON } from './update'
import { exportJSONtoXlsx, importJSONfromXlsx } from './xlsx'
import common from '@/api/common'
export default {
  props: {
    configJSON: {
      type: String,
      default: '',
    },
    name: {
      type: String,
      default: '表单配置',
    },
  },
  components: {
    MonacoEditor,
  },
  data() {
    return {
      currentJSONStr: '',
      dialogConfigJSON: true,
      activeName: 'config',
      newConfig: '',
    }
  },
  created() {
    this.currentJSONStr = this.configJSON
  },
  methods: {
    handleClose() {
      this.dialogConfigJSON = false
      this.$emit('close')
    },
    handleSubmit() {
      this.$emit('returnValue', this.currentJSONStr)
      this.handleClose()
    },
    addkey() {
      const key = Date.parse(new Date()) + '_' + Math.ceil(Math.random() * 99999)
      this.$refs.jsonEditor.insertText(key)
    },
    exportJSON() {
      const text = this.currentJSONStr
      this.jsonFileName = this.name
      const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(text)}`
      const eleLink = document.createElement('a')
      eleLink.download = `${this.jsonFileName}-${new Date().valueOf()}.json`
      eleLink.style.display = 'none'
      eleLink.setAttribute('href', dataStr)
      // 触发点击
      document.body.appendChild(eleLink)
      eleLink.click()
      // 然后移除
      document.body.removeChild(eleLink)
    },
    importJSON(file) {
      const _file = file.raw
      const that = this
      const reader = new FileReader()
      reader.readAsText(_file)
      reader.onload = function () {
        const jsonObj = JSON.parse(this.result)
        const currentObj = JSON.parse(that.currentJSONStr)
        const { list, newConfig } = updateConfigJSON(currentObj.list, jsonObj.list)
        jsonObj.list = list
        const jsonStr = JSON.stringify(jsonObj, null, 4)
        const orginalStr = JSON.stringify(currentObj, null, 4)
        DiffFormConfigJSON({
          original: orginalStr,
          modified: jsonStr,
        }).then((json) => {
          if (newConfig) {
            that.$refs.newConfig.setValue(JSON.stringify(newConfig, null, 4))
          }
          that.$refs.jsonEditor.setValue(json)
          that.$message.success('比对更新成功')
        })
      }
    },
    exportXlsx() {
      const currentObj = JSON.parse(this.currentJSONStr)
      exportJSONtoXlsx(currentObj.list)
    },
    async importXlsx(file) {
      const raw = file.raw
      const data = await common.importExcel(raw)
      const currentObj = JSON.parse(this.currentJSONStr)
      importJSONfromXlsx(data, currentObj.list)
      this.$refs.jsonEditor.setValue(JSON.stringify(currentObj, null, 4))
      this.$message.success('导入成功')
    },
  },
}
</script>
