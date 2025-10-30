<template>
  <el-dialog
      title="预览"
      width="80%"
      top="10vh"
      :visible.sync="previewConfigVisible"
      append-to-body
      style="border-radius: 12px;"
      destroy-on-close
      @opened="initMonacoEditor"
      v-loading="isLoading"
  >
    <monaco-editor ref="monacoEditor" v-model="jsonStr" :language="languageType" height="calc(100vh - 300px)" />
    <a style="display: none;" href="" id="downloadElem"></a>
    <!-- 用于打开本地文件-->
    <input
        type="file"
        id="files"
        ref="refFile"
        style="display: none"
        accept=".json"
        @change="importLocalFile"
    />
    <template #footer>
      <el-tooltip content="将配置同步到流程配置，以及面板交互！" placement="top">
        <el-button type="danger" @click="updateToModel">同步到流程</el-button>
      </el-tooltip>
      <el-tooltip content="点击选择导入json后缀文件！" placement="top">
        <el-button type="primary" plain @click="$refs.refFile.click()">导入</el-button>
      </el-tooltip>
      <el-tooltip content="点击下载，请耐心等待下载完成！" placement="top">
        <el-button type="success" plain @click="downloadJson">下载</el-button>
      </el-tooltip>
      <el-tooltip content="还原任何操作和修改到编辑器内！" placement="top">
        <el-button type="danger" plain @click="reset">重置</el-button>
      </el-tooltip>
      <el-button type="info" plain @click="previewConfigVisible=false">关闭</el-button>
      <el-button type="primary" ref="copyBtn" @click="handleClipboard">复制</el-button>
    </template>
  </el-dialog>
</template>

<script>
import bpmnInject from '@/components/mixins/bpmnInject';
import { isArray } from 'min-dash';
import MonacoEditor from '@/components/common/MonacoEditor';
import { Clipboard } from './clipboard';
import {__Confirm, __WarningConfirm} from "@/helper/show";

export default {
  name: 'OpHighlightjsDialog',
  mixins: [bpmnInject],
  props: {
    visible: {
      type: Boolean,
      default: false,
    },
    language: {
      type: String,
      default: 'json',
    },
    previewResult: {
      type: String,
      default: '{}',
    },
  },
  components: { MonacoEditor },
  data() {
    return {
      previewType: 'json',
      rawJsonStr: '',
      isLoading: false,
      jsonFileName: new Date().valueOf(),
    };
  },
  mounted() {
    this.previewType = this.language;
    this.rawJsonStr = this.previewResult;
  },
  watch: {
    language: {
      deep: true,
      handler(val) {
        if (val) this.previewType = val;
      },
    },
    jsonStr: {
      deep: true,
      handler(val) {
        this.rawJsonStr = val;
      },
    },
    previewResult: {
      deep: true,
      handler(val) {
        if (val) this.rawJsonStr = val;
      },
    },
  },
  computed: {
    languageType: {
      get() {
        return this.previewType;
      },
      set(val) {
        this.previewType = val;
      },
    },
    jsonStr: {
      get() {
        return this.rawJsonStr;
      },
      set(val) {
        this.rawJsonStr = val;
      },
    },
    previewConfigVisible: {
      get() {
        return this.visible;
      },
      set(val) {
        this.$emit('update:visible', val);
      },
    },
  },
  methods: {
    async initMonacoEditor() {
      this.isLoading = true
      await this.$refs.monacoEditor.init()
      this.isLoading = false
    },
    reset() {
      // this.jsonStr = this.previewResult
      this.$refs.monacoEditor.updateContent(this.previewResult)
    },
    handleClipboard() {
      let text = this.previewResult;
      if (this.language === 'json') {
        text = Clipboard.copy(JSON.stringify(JSON.parse(this.previewResult || '{}')));
      } else {
        text = Clipboard.copy(this.previewResult);
      }
      if (text) this.__Success( '已经复制到剪切板了！');
    },
    downloadJson() {
      const text = this.previewResult;
      const name = this?.flowConfigData?.name || '';
      const version = this?.flowConfigData?.version || 0;
      const key = this?.configDataRootKey || 0;
      this.jsonFileName = `${name}-${version}-${key}`;
      const dataStr = `data:text/json;charset=utf-8,${encodeURIComponent(text)}`;
      const downloadElem = document.getElementById('downloadElem');
      downloadElem.setAttribute('href', dataStr);
      downloadElem.setAttribute('download', `${this.jsonFileName}-${new Date().valueOf()}.json`);
      downloadElem.click();
    },
    importLocalFile() {
      const that = this;
      const file = this.$refs.refFile.files[0];
      const fileInfo = file.name.split('-');
      let oldName; let
        oldRootKey;
      if (fileInfo && isArray(fileInfo)) {
        oldName = fileInfo[0];
        oldRootKey = fileInfo[2];
      }
      const reader = new FileReader();
      reader.readAsText(file);
      reader.onload = function () {
        const jsonObj = JSON.parse(this.result);
        if (jsonObj) {
          for (const jsonObjKey in jsonObj) {
            if (jsonObjKey === oldRootKey) {
              jsonObj[that.configDataRootKey] = jsonObj[jsonObjKey];
              // delete jsonObj[jsonObjKey];
            }
          }
        }
        const jsonStr = JSON.stringify(jsonObj, null, 100);
        that.$refs.refFile.value = ''
        that.$refs.monacoEditor.updateContent(jsonStr)
      };
    },
    async updateToModel() {
      if (!this.jsonStr) return this.__Warning('请先导入配置！');
      let jsonStr;
      try {
        jsonStr = JSON.parse(this.jsonStr);
        const configData = this?.flowConfigData || null;
        const currentNodeIds = Object.keys(this.defConfigData || {});
        const newNodeIds = Object.keys(jsonStr);
        const diffIds = []
        // 缺失节点
        for (let i = 0; i < currentNodeIds.length; i++) {
          if (!newNodeIds.includes(currentNodeIds[i])) {
            diffIds.push(currentNodeIds[i])
          }
        }
        // 不匹配
        newNodeIds.map(id => {
          if (!currentNodeIds.includes(id)) {
            !diffIds.includes(id) && diffIds.push(id)
          }
        })
        if (diffIds.length) {
          const confirm =  await this.__Confirm(`同步流程节点配置，这些节点ID与流程图不匹配/缺失:${diffIds.join('、')}`)
          if (confirm !== 'confirm') return ;
        }

        if (configData) {
          configData.defConfigData = jsonStr;
          this.$confirm('此操作将替换当前模型的配置[ConfigData], 是否继续?', '提示', {
            confirmButtonText: '确定',
            cancelButtonText: '取消',
            type: 'warning',
          }).then(() => {
            this.flowConfigData = configData;
            this.previewConfigVisible = false;
          }).catch(() => {});
        }
      } catch (e) {
        console.log(e)
        return this.__Warning('导入数据异常，请检查！');
      }
    },
  },
};
</script>

<style lang="scss" scoped>
::v-deep {
  .el-dialog__body{
    padding: 10px 20px;
    font-family: Consolas, Monaco, monospace;
  }
}
</style>
