<template>
  <el-dialog
    class="model-dialog"
    :visible.sync="dialogVisible"
    :before-close="handleDialogClose"
    :show-close="false"
    width="100%"
    append-to-body
    fullscreen
    v-loading="loading"
  >
    <template slot="title">
      <div class="flex" style="justify-content: space-between">
        <el-page-header @back="handleDialogClose" :content="title"></el-page-header>
        <el-button-group>
          <el-button type="primary" @click="save()">保 存</el-button>
          <el-button @click="handleDialogClose">取 消</el-button>
        </el-button-group>
      </div>
    </template>
    <el-form :model="formData" data-vv-scope="form">
      <el-container>
        <el-header style="height: 7vh">
          <el-row>
            <el-col :span="5">
              <ht-form-item label="报表名称" label-width="120px">
                <ht-input autocomplete="off" v-model="formData.reportName" :validate="{ required: true }"></ht-input>
              </ht-form-item>
            </el-col>
            <el-col :span="5">
              <ht-form-item label="报表key" label-width="120px">
                <ht-input
                  autocomplete="off"
                  v-model="formData.reportKey"
                  :validate="{ required: true }"
                  :disabled="dataView.type !== 'add'"
                ></ht-input>
              </ht-form-item>
            </el-col>
            <el-col :span="5">
              <ht-form-item label="应用码" label-width="120px">
                <el-select
                  v-model="formData.appCode"
                  placeholder="请选择应用"
                  @change="onAppCode"
                  filterable
                  v-validate="'required'"
                  :disabled="dataView.type !== 'add'"
                >
                  <el-option
                    v-for="item in appList"
                    :key="item.appCode"
                    :label="`${item.appName}（${item.appCode}）`"
                    :value="item.appCode"
                  >
                  </el-option>
                </el-select>
              </ht-form-item>
            </el-col>
            <el-col :span="5">
              <ht-form-item label="分类" label-width="120px">
                <el-select
                  v-model="formData.category"
                  placeholder="请选择分类"
                  filterable
                  v-validate="'required'"
                  :disabled="dataView.type !== 'add'"
                >
                  <el-option v-for="item in currentTags" :key="item.code" :label="item.name" :value="item.code">
                  </el-option>
                </el-select>
              </ht-form-item>
            </el-col>
          </el-row>
        </el-header>
        <div style="height: 80vh">
          <div style="padding: 10px">
            <span>配置数据</span>
            <el-button class="ml-10" type="primary" size="small" @click="showBaseView()">base64转换</el-button>
          </div>
          <MonacoEditor language="json" v-model="formData.configData" ref="jsonEditor"></MonacoEditor>
        </div>
      </el-container>
    </el-form>
    <base64-translate ref="base64Translate"></base64-translate>
  </el-dialog>
</template>

<script>
import formCenter from '@/api/formCenter'
import MonacoEditor from '@/components/common/MonocoEditor'
import base64Translate from './base64Translate.vue'
export default {
  props: ['dataView'],
  components: {
    MonacoEditor,
    base64Translate,
  },
  data() {
    return {
      loading: false,
      appList: [],
      currentTags: [],
      title: '',
      formData: {
        configData: '',
        reportName: '',
        reportKey: '',
        appCode: '',
        category: '',
      },
      dialogVisible: false,
    }
  },
  created() {
    this.handleOpen()
    this.getAppListAll()
  },
  methods: {
    showBaseView() {
      this.$refs.base64Translate.showView()
    },
    getAppListAll() {
      formCenter
        .listBySystemPlatformQry({
          systemPlatform: 'miop-workflow',
        })
        .then((res) => {
          this.appList = res
          if (this.formData.appCode) {
            const currentApp = this.appList.find((item) => this.formData.appCode === item.appCode)
            this.currentTags = currentApp.children || []
          }
        })
    },
    // 监听选中应用
    onAppCode(appCode) {
      const currentApp = this.appList.find((item) => appCode === item.appCode)
      this.currentTags = currentApp.children || []
      this.formData.category = ''
    },
    // 建模对话框
    handleOpen() {
      this.dialogVisible = true
      this.title = '新建业务数据'
      if (this.dataView.id) {
        this.title = '编辑业务数据'
        this.getFormData()
      }
    },
    // 关闭建模对话框
    handleDialogClose() {
      this.$emit('close')
    },
    // 获取详情
    getFormData() {
      this.loading = true
      formCenter
        .reportDetail({
          id: this.dataView.id,
        })
        .then((res) => {
          this.formData.id = res.id
          Object.keys(this.formData).forEach((key) => {
            this.formData[key] = res[key]
            if (key == 'configData') {
              this.formData[key] = JSON.stringify(res[key])
              this.$refs.jsonEditor.setValue(this.formData[key])
            }
          })
        })
        .finally(() => {
          this.loading = false
        })
    },
    //保存
    save() {
      let pattern = new RegExp('^[0-9a-zA-Z_]{1,50}$')
      if (!this.formData.reportName) {
        this.$message({ message: '请输入报表名称', type: 'warning' })
        return false
      } else if (!pattern.test(this.formData.reportKey)) {
        this.$message({
          message: '请输入报表key，并且只能输入由数字、26个英文字母或者下划线组成的字符串，限50个字符',
          type: 'warning',
        })
        return false
      } else if (!this.formData.appCode) {
        this.$message({ message: '请选择应用码', type: 'warning' })
        return false
      } else if (!this.formData.category) {
        this.$message({ message: '请选择分类', type: 'warning' })
        return false
      } else if (!this.formData.configData) {
        this.$message({ message: '请输入配置数据', type: 'warning' })
        return false
      }
      this.loading = true
      if (this.dataView?.id) {
        formCenter
          .reportUpdate({
            ...this.formData,
          })
          .then(() => {
            this.$message({ message: '编辑成功', type: 'success' })
            this.$emit('returnValue')
            this.handleDialogClose()
          })
          .finally(() => {
            this.loading = false
          })
      } else {
        formCenter
          .reportCreate({
            ...this.formData,
          })
          .then(() => {
            this.$message({ message: '新增成功', type: 'success' })
            this.$emit('returnValue')
            this.handleDialogClose()
          })
          .finally(() => {
            this.loading = false
          })
      }
    },
  },
}
</script>

<style lang="scss" scoped>
::v-deep .el-aside {
  overflow: hidden;
}
.model-dialog ::v-deep .el-dialog__header {
  background-color: #ffffff;
}
.labelTitle {
  width: 56px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(28, 28, 28, 1);
  line-height: 48px;
}
.labelTitle2 {
  width: 43px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(145, 145, 145, 1);
  line-height: 30px;
}
.labelTitle3 {
  width: 43px;
  height: 15px;
  font-size: 14px;
  font-family: Microsoft YaHei;
  font-weight: 400;
  color: rgba(255, 255, 255, 1);
  line-height: 24px;
}
.checkTitle {
  width: 280px;
  height: 30px;
  background: rgba(91, 157, 255, 1);
  border: 1px solid rgba(91, 157, 255, 1);
}
.defaultTitle {
  width: 280px;
  height: 30px;
  background: rgba(244, 244, 245, 1);
  border: 1px solid rgba(236, 237, 241, 1);
}
.el-icon-delete-solid2 {
  color: white;
  width: 12px;
  height: 12px;
}
.el-icon-delete-solid2:before {
  content: '\E7C9';
}
.checkBorder {
  width: 281px;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(91, 157, 255, 1);
  margin-bottom: 10px;
  margin-left: 10px;
}
.defaultBorder {
  width: 281px;
  background: rgba(255, 255, 255, 1);
  border: 1px solid rgba(236, 237, 241, 1);
  margin-bottom: 10px;
  margin-left: 10px;
}
.el-scrollbar__wrap {
  overflow-x: hidden;
}
.el-divider--horizontal {
  margin-bottom: 15px;
  margin-top: 10px;
}
::v-deep td .el-form-item__error {
  top: 100%;
}
::v-deep .el-dialog__body {
  overflow-y: hidden;
}
</style>
