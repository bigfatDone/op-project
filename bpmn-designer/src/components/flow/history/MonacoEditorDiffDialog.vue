<template>
  <el-dialog
    title="定义流程配置修改历史记录"
    :visible.sync="dialogVisible"
    fullscreen
    append-to-body
    @opened="initMonacoEditor"
  >
    <div class="title">
      <div style="display: flex;justify-content: center; align-items: center;">
        <span>
           <el-tooltip v-if="isLocal" class="item" effect="light" content="离线版本是指：当前打开的定义配置版本，即是历史列表中最新的版本 。" placement="top-start">
             <div style="display: flex; justify-content: center; align-items: center;padding-left: 10px;">
               <i class="el-icon-warning" style="font-size: 20px;padding-right: 5px;"></i>
               <span>离线版本:</span>
             </div>
          </el-tooltip>
          <template v-else>{{`上一版本：${dateFormat(detail.preCreateDt)}`}}</template>
        </span>
        <el-button :type="isLocal?'primary':'warning'"
                   style="margin-left: 10px;"
                   size="mini"
                   @click="switchVersion" plain>{{isLocal? '切换到上一版本' : '切换到离线版本'}}</el-button>
      </div>
      <span>{{`当前版本：(${detail.createDt})`}}  </span>
    </div>
    <MonacoEditor ref="monacoEditor" language="json" height="85vh" isShowDiff/>
    <template #footer>
      <el-button @click="navigate('previous')" icon="el-icon-arrow-up">上一行</el-button>
      <el-button @click="navigate('next')" class="mr-6" icon="el-icon-arrow-down">下一行</el-button>
      <el-button type="danger" @click="handleSubmit">同步当前配置到流程定义</el-button>
      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </el-dialog>
</template>

<script>
import MonacoEditor from "@/components/common/MonacoEditor";
import { dateFormat } from "@/helper";
export default {
  name: "MonacoEditorDiffDialog.vue",
  components: {
    MonacoEditor
  },
  data() {
    return {
      dialogVisible: false,
      isLocal: false,
      detail: {},
    }
  },
  methods: {
    dateFormat,
    async show(detail) {
      this.dialogVisible = true;
      this.detail = detail;
    },
    async initMonacoEditor() {
      this.isLoading = true;
      this.$refs.monacoEditor.init(this.detail.original, this.detail.modified);
      this.isLoading = false;
    },
    handleSubmit() {
      this.__WarningConfirm( "【同步到当前定义的流程配置】", async () => {
        const value = this.$refs.monacoEditor.getModifiedValue();
        try {
          this.$emit('on-update', typeof value === 'string'? JSON.parse(value) : value);
          this.dialogVisible = false;
        } catch (_) {
          this.__Error('数据异常，请检查JSON格式是否错粗！')
        }
      });
    },
    navigate(type) {
      this.$refs.monacoEditor[type]()
    },
    switchVersion() {
      const original = this.isLocal ? this.detail.original : this.detail.local;
      this.isLocal = !this.isLocal;
      this.$refs.monacoEditor.setOriginal(original, this.detail.modified);
    }
  }
}
</script>

<style scoped>
::v-deep .el-dialog__body{
  padding: 0 0 5px;
}
.title{
  display: flex;
  justify-content: space-around;
  align-items: center;
  padding: 5px 0;
}
.title span{
  font-weight: 600;
}
</style>
