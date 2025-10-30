<template>
  <el-container>
    <el-main>
      <ht-table
        @load="loadData"
        :data="data"
        :pageResult="pageResult"
        :selection="true"
        quick-search-props="appName,appKey,description"
        :default-querys="[{ property: 'isMain', value: 'Y' }]"
        :default-sorter="[{ direction: 'DESC', property: 'updateTime' }]"
        :show-export="false"
        ref="htTable"
      >
        <template v-slot:toolbar>
          <el-button-group>
            <el-button size="small" @click="openAddDailog()" icon="el-icon-plus"
              >添加</el-button
            >
            <ht-delete-button :url="formDeleteUrl" :htTable="$refs.htTable"
              >删除</ht-delete-button
            >
            <el-button size="small" @click="importForm" icon="el-icon-back"
              >导入</el-button
            >
            <el-button size="small" @click="handExport" icon="el-icon-right"
              >导出</el-button
            >
          </el-button-group>
        </template>
        <template>
          <ht-table-column
            type="index"
            width="50"
            align="center"
            label="序号"
          />
          <ht-table-column
            prop="appName"
            label="名称"
            :show-overflow-tooltip="true"
          >
            <template v-slot="{ row }">
              <el-link @click="openAddDailog(row)" type="primary">{{
                row.appName
              }}</el-link>
            </template>
          </ht-table-column>
          <ht-table-column prop="appKey" label="应用KEY" />
          <ht-table-column
            prop="description"
            label="应用描述"
            :show-overflow-tooltip="true"
          />
          <ht-table-column prop="formName" label="关联单表">
            <template v-slot="{ row }">
              <el-link type="primary">{{ row.formName }}</el-link>
            </template>
          </ht-table-column>
          <ht-table-column prop="updateBy" label="最后修改人" />
          <ht-table-column prop="updateTime" label="最后修改时间">
            <template v-slot="{ row }">
              {{ row.updateTime | dateformat("yyyy-MM-dd HH:mm:ss") }}
            </template>
          </ht-table-column>
          <ht-table-column prop="version" label="版本">
            <template v-slot="{ row }">
              <el-tag
                style="margin-left: 10px; cursor: pointer"
                title="查看表单的所有版本"
                @click="handleHistory(row)"
                >版本管理({{ row.version }})</el-tag
              >
            </template>
          </ht-table-column>
          <ht-table-column prop="formName" label="操作">
            <template v-slot="{ row }">
              <el-button size="mini" @click="copyData(row)">复制</el-button>
            </template>
          </ht-table-column>
        </template>
      </ht-table>
    </el-main>
    <appConfigDesigner
      ref="appConfigDesigner"
      @upDateList="upDateList"
    ></appConfigDesigner>
    <el-dialog
      title="导入应用"
      :visible.sync="importDialogVisible"
      width="40%"
      top="30vh"
      :close-on-click-modal="false"
      v-if="importDialogVisible"
    >
      <div style="height: 150px; padding-left: 20px">
        <el-upload
          style="display: inline-block"
          :action="imporCheckUrl"
          :on-success="hadleUploadResult"
          :on-error="hadleUploadResult"
          :headers="uploadHeaders"
          :on-exceed="onExceed"
          with-credentials
          accept=".zip"
          :before-upload="beforeUpload"
          :limit="1"
          :data="{ isCheck: true }"
          :auto-upload="false"
          ref="upload"
        >
          <el-button size="small" icon="el-icon-upload">选择应用</el-button>
        </el-upload>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          @click="submitImport"
          element-loading-text="拼命导入中"
          v-loading.fullscreen.lock="fullscreenLoading"
          >确 定</el-button
        >
        <el-button @click="importDialogVisible = false">取 消</el-button>
      </span>
    </el-dialog>
    <el-dialog
      title="复制应用"
      :visible.sync="copyDialogVisible"
      width="40%"
      top="30vh"
      :close-on-click-modal="false"
      v-if="copyDialogVisible"
    >
      <el-form ref="form" :model="form" label-width="100px" :rules="rules">
        <el-row>
          <el-col :span="12">
            <el-form-item label="原应用名称:">
              {{ oriData.appName }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新应用名称:" prop="appName">
              <el-input
                width="100%"
                v-model="form.appName"
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="原应用key:">
              {{ oriData.appKey }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新应用key:" prop="appKey">
              <ht-input
                v-model="form.appKey"
                v-pinyin="form.appName"
                autocomplete="off"
                :validate="{
                  required: true,
                  alpha_num: true,
                  isExist: '${form}/form/form/v1/checkKey?key='
                }"
                placeholder="请输入key"
              ></ht-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="原表单名称:">
              {{ oriData.formName }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新表单名称:" prop="formName">
              <el-input
                width="100%"
                v-model="form.formName"
                placeholder="请输入"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="原表单key:">
              {{ oriData.formKey }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新表单key:" prop="formKey">
              <ht-input
                v-model="form.formKey"
                v-pinyin="form.formName"
                autocomplete="off"
                :validate="{
                  required: true,
                  alpha_num: true,
                  isExist: '${form}/form/form/v1/checkKey?key='
                }"
                placeholder="请输入key"
              ></ht-input>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <span slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          @click="submitCopy"
          element-loading-text="拼命导入中"
          v-loading.fullscreen.lock="fullscreenLoading"
          >确 定</el-button
        >
        <el-button @click="closeCopy">取 消</el-button>
      </span>
    </el-dialog>
    <el-dialog
      :title="versionTitle"
      :visible.sync="historyDialogVisible"
      width="1200px"
      top="20vh"
      :close-on-click-modal="false"
      v-if="historyDialogVisible"
    >
      <VersionList
        v-if="historyDialogVisible"
        :basicInfo="oriData"
        :listPage="true"
        :handleEditVersion="openAddDailog"
      ></VersionList>
    </el-dialog>
  </el-container>
</template>

<script>
import req from "@/request";
import appConfigDesigner from "@/components/form/appConfig/appConfigDesigner";
import { mapState } from "vuex";
import { AuthParams } from "@/helper/constant.js";
const VersionList = () => import("@/components/form/appConfig/versionList.vue");
export default {
  name: "appConfig",
  components: {
    appConfigDesigner,
    VersionList
  },
  data() {
    return {
      data: [],
      pageResult: {
        page: 1,
        pageSize: 20,
        total: 0
      },
      oriData: {},
      form: {
        appName: "",
        appKey: "",
        formKey: "",
        formName: ""
      },
      rules: {
        appName: [{ required: true, message: "必填", trigger: "blur" }],
        appKey: [{ required: true, message: "必填", trigger: "blur" }],
        formKey: [{ required: true, message: "必填", trigger: "blur" }],
        formName: [{ required: true, message: "必填", trigger: "blur" }]
      },
      historyDialogVisible: false,
      versionTitle: "",
      fullscreenLoading: false,
      importDialogVisible: false,
      copyDialogVisible: false
    };
  },
  computed: {
    ...mapState({
      formDeleteUrl() {
        return `${window.context.form}/assp/commonFormAppRel/v1/remove`;
      },
      currentUser: state => state.login.currentUser,
      imporCheckUrl: function (mapState) {
        return (
          window.context.bpmModel +
          "/assp/commonFormAppRel/v1/importCheck?isCheck=true&typeId=&" +
          AuthParams
        );
      }
    })
  },
  methods: {
    hadleUploadResult(response, file, fileList) {
      var height =
        (document.documentElement.clientHeight || document.body.clientHeight) *
          0.85 +
        "px";
      this.fullscreenLoading = false;
      let this_ = this;
      if (response.state) {
        this_.handleImportSuccess();
      } else {
        if (
          response.message &&
          response.message.indexOf("是否继续为其新增版本") > 0
        ) {
          this.$confirm(
            '<div style="overflow-x:hidden;overflow-y:auto ;max-height:' +
              height +
              '">' +
              response.message +
              "</div>",
            "提示",
            {
              cancelButtonText: "取消",
              dangerouslyUseHTMLString: true,
              confirmButtonText: "确定",
              type: "warning",
              closeOnClickModal: false
            }
          )
            .then(() => {
              this_.fullscreenLoading = true;
              req
                .post(
                  req.getContext().bpmModel +
                    "/assp/commonFormAppRel/v1/importSave?cacheFileId=" +
                    response.value +
                    "&confirmImport=" +
                    true +
                    "&typeId="
                )
                .then(function (resp) {
                  this_.fullscreenLoading = false;
                  let data = resp.data;
                  if (data.state) {
                    this_.handleImportSuccess();
                  } else {
                    this_.$message.error(data.message);
                  }
                });
            })
            .catch(action => {
              req.post(
                req.getContext().bpmModel +
                  "/assp/commonFormAppRel/v1/importSave?cacheFileId=" +
                  response.value +
                  "&confirmImport=" +
                  false
              );
              this_.importDialogVisible = false;
              this.$refs.upload.clearFiles();
            });
        } else {
          this.$message.error(response.message || "应用导入失败");
        }
      }
    },
    handleImportSuccess() {
      this.$message.success("应用导入成功");
      this.importDialogVisible = false;
      this.$refs.htTable.load();
      this.$refs.upload.clearFiles();
    },
    beforeUpload(file) {
      if (!file.name.endsWith(".zip")) {
        this.$message.warning("只能导入zip文件!");
        return false;
      }
      this.imporActionUrl = this.imporCheckUrl;
      this.fullscreenLoading = true;
    },
    onExceed(file) {
      this.$message.warning("只能选择一个zip文件!");
    },
    submitImport() {
      if (
        !this.$refs.upload.uploadFiles ||
        this.$refs.upload.uploadFiles.length == 0
      ) {
        this.$message.warning("请选择要导入的应用!");
        return false;
      }
      this.$refs.upload.submit();
    },
    handExport() {
      let elTable = this.$refs.htTable;
      if (this.$refs.htTable.$refs && this.$refs.htTable.$refs.htTable) {
        elTable = this.$refs.htTable.$refs.htTable;
      }
      if (elTable && elTable.selection && elTable.selection.length == 0) {
        this.$message.warning("请选择至少一项记录");
        return;
      }

      let ids = [];

      for (let item of elTable.selection) {
        ids.push(item["id"]);
      }

      if (ids.length == 0) {
        this.$message.warning("请选择至少一项记录");
        return;
      }
      let url =
        req.getContext().bpmModel +
        "/assp/commonFormAppRel/v1/exportXml?appIds=" +
        ids;
      req.download(url, `${ids}.zip`);
    },
    importForm() {
      this.$confirm(
        `开发者${this.currentUser.fullname}你好，如果本次将要导入的是已存在的应用，请确保已与此应用的<span style="color:red;">最后修改人</span>沟通，是否可以直接导入覆盖旧版本，是否继续?`,
        "提示",
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          dangerouslyUseHTMLString: true,
          type: "warning"
        }
      )
        .then(() => {
          this.importDialogVisible = true;
          this.flowTypeSelectorCatName = "";
        })
        .catch(() => {});
    },
    upDateList() {
      this.$refs.htTable.load();
    },
    loadData(param, cb) {
      if (this.$route.query.formKey) {
        param.querys.push({
          property: "formKey",
          value: this.$route.query.formKey,
          group: "main",
          operation: "EQUAL",
          relation: "AND"
        });
      }
      req
        .post("${portal}/assp/commonFormAppRel/v1/listJson", param)
        .then(result => {
          const res = result.data;
          if (res.status) {
            this.data = res.data.rows;
            this.pageResult = {
              page: res.data.page,
              pageSize: res.data.pageSize,
              total: res.data.total
            };
          }
        })
        .finally(() => cb());
    },
    openAddDailog(data) {
      this.$refs.appConfigDesigner.showDialog(data);
    },
    copyData(data) {
      this.oriData = data;
      this.copyDialogVisible = true;
    },
    handleHistory(data) {
      this.oriData = data;
      this.versionTitle = `${data.appName}(${data.appKey }) 版本管理`;
      this.historyDialogVisible = true;
    },
    submitCopy() {
      this.$refs.form.validate(valid => {
        if (valid) {
          this.handleSubmitCopy();
        } else {
          return false;
        }
      });
    },
    handleSubmitCopy() {
      this.fullscreenLoading = true;
      let param = {
        source: [this.oriData],
        target: [this.form]
      };
      req
        .post("${portal}/assp/commonFormAppRel/v1/copy", param)
        .then(result => {
          const res = result.data;
          if (res.state) {
            this.$message.success(res.message);
            this.closeCopy();
            this.$refs.htTable.load();
          }
        })
        .finally(() => {
          this.fullscreenLoading = false;
        });
    },
    closeCopy() {
      this.form = {
        appName: "",
        appKey: "",
        formKey: "",
        formName: ""
      };
      this.copyDialogVisible = false;
    },
    handleCommand() {}
  }
};
</script>

<style scoped></style>
