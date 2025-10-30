<template>
  <div class="navbar-default box-shadow flex">
    <el-page-header @back="$emit('close-dialog')">
      <template v-slot:content>表单设计({{ formData.name }})</template>
    </el-page-header>
    <span>
      <el-button
        v-if="formId && widgetForm && widgetForm.list"
        @click="collapseConfig()"
        >折叠面板配置</el-button
      >
      <el-button @click="previewJSON">配置JSON</el-button>
      <el-button
        icon="icon-technology"
        v-if="formId"
        @click="includdingFile('html')"
        >表单html</el-button
      >
      <el-button
        icon="icon-technology"
        v-if="formId"
        @click="includdingFile('diyjs')"
        >引入脚本</el-button
      >
      <el-button
        type="primary"
        @click="save(getPostData())"
        v-if="widgetForm && widgetForm.list"
        >保存</el-button
      >
      <el-button
        @click="newVersion"
        v-if="formId && widgetForm && widgetForm.list"
        >发布新版</el-button
      >
      <el-button
        v-if="formId && widgetForm && widgetForm.list"
        @click="previewForm()"
      >
        <el-tooltip content="先(保存|发布)再预览">
          <i class="icon-question" style="margin-right: 8px" /> </el-tooltip
        >预览
      </el-button>
    </span>
    <!-- 脚本配置 -->
    <el-dialog
      title="引入脚本"
      :visible.sync="dialogDiyjs"
      append-to-body
      class="urgent-text"
      :close-on-click-modal="false"
      fullscreen
    >
      <el-row style="height: 100%">
        <el-col :span="8" style="padding: 5px; height: 100%">
          <div class="mb-2">
            <el-button @click="dialogHtml = true">查看html</el-button>
          </div>
          <BoDataSelectTree :boDefData="boDefData">
            <template v-slot:expand="{ expand: { data, node } }">
              <span class="bo-text" v-if="data.nodeType === 'field'">
                <el-button type="text" @click="addFieldData(data, node)"
                  >数据</el-button
                >
                <el-button type="text" @click="addFieldPermission(data, node)"
                  >权限</el-button
                >
              </span>
            </template>
          </BoDataSelectTree>
          <DiyJsFunction
            height="25vh"
            @node-click="addFunction"
          ></DiyJsFunction>
        </el-col>
        <el-col :span="16" style="padding: 5px">
          <span style="color: red"
            >编辑的脚本内容会直接填充到【script】里面；如需使用到表单BO数据例：data.实体表名.实体表字段</span
          >
          <div v-if="dialogDiyjs" style="height: 80vh">
            <MonacoEditor
              language="javascript"
              v-model="includeFiles.diyJs"
              :extra-lib="extraLibStr"
              ref="codeEditor"
            ></MonacoEditor>
          </div>
        </el-col>
      </el-row>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="includeFilesOk">确 定</el-button>
        <el-button
          @click="
            dialogDiyjs = false;
            includeFiles.diyJs = '';
          "
          >取 消</el-button
        >
      </div>
    </el-dialog>
    <!-- 配置template -->
    <el-dialog
      title="表单html"
      :visible.sync="dialogHtml"
      append-to-body
      :close-on-click-modal="false"
      fullscreen
    >
      <el-row class="relative">
        <el-col :span="24">
          <div v-if="dialogHtml" style="height: 82vh">
            <MonacoEditor language="html" v-model="formHtml"></MonacoEditor>
          </div>
        </el-col>
      </el-row>
      <div slot="footer" class="text-center">
        <el-button type="primary" @click="includeFilesOk">确 定</el-button>
        <el-button @click="dialogHtml = false">取 消</el-button>
      </div>
    </el-dialog>
    <el-dialog
      v-if="formId && widgetForm && widgetForm.list"
      title="折叠面板显隐配置"
      :visible.sync="dialogCollapseConfig"
      width="500px"
      appendToBody
    >
      <el-row style="color: #999">
        暂时仅支持基础字段、栅格布局字段，其他字段结构若不一致，建议手动配置
      </el-row>
      <el-row type="flex" justify="end" style="padding: 5px 0">
        <el-button type="primary" @click="setAllAccordionConfig()"
          >一键生成配置</el-button
        >
      </el-row>
      <el-row
        v-for="(item, index) in widgetForm.list"
        :key="index"
        type="flex"
        justify="space-between"
        style="padding: 5px 0"
      >
        <template v-if="item.ctrlType === 'accordion'">
          <div>{{ item.columns[0].span }}</div>
          <div>
            <el-button
              type="primary"
              @click="setAccordionConfig(item.columns[0])"
              >生成配置</el-button
            >
          </div>
        </template>
      </el-row>
    </el-dialog>
  </div>
</template>
<script>
import request from "@/request.js";
import utils from "hotent-ui/src/utils.js";
import { mapState } from "vuex";
import { Base64 } from "js-base64";
import controlsApi from "@/api/controlsConfig.js";
import formCenterApi from "@/api/form";
import { getCookie } from "@/helper/cookieExpand";
import MonacoEditor from "@/components/common/MonocoEditor";
import UpdateConfigJSON from "@/components/form/components/UpdateConfigJSON/index.js";
import BoDataSelectTree from "@/components/form/components/BoDataSelectTree.vue";
import DiyJsFunction from "@/components/form/components/DiyJsFunction/index.vue";
import handleBoDataType from "@/components/common/MonocoEditor/codeCompletion/handler/bo-data-type";
import {
  handlePermissionType,
  handleTableControlPermissionType
} from "@/components/common/MonocoEditor/codeCompletion/handler/permission-type";
export default {
  props: ["widgetForm", "formData", "formId", "boDefData", "isMain"],
  components: {
    MonacoEditor,
    BoDataSelectTree,
    DiyJsFunction
  },
  computed: {
    ...mapState({
      currentUser: state => state.login.currentUser
    })
  },
  data() {
    return {
      formHtml: "",
      dialogHtml: false,
      dialogDiyjs: false,
      dialogCollapseConfig: false,
      includeFiles: { diyFile: "", diyCss: "", diyJs: "" }, //引入脚本和样式对象
      extraLibStr: "",
      configJSONStr: ""
    };
  },
  watch: {
    boDefData: {
      handler(val) {
        if (val) {
          const dataTypeStr = handleBoDataType(this.boDefData.children);
          const permissionStr = handlePermissionType(this.boDefData.children);
          const tablePermissionStr = handleTableControlPermissionType(
            this.boDefData.children
          );
          this.extraLibStr = [
            dataTypeStr,
            permissionStr,
            tablePermissionStr
          ].join("\n");
        }
      },
      deep: true
    }
  },
  methods: {
    setAllAccordionConfig() {
      this.widgetForm.list.forEach(item => {
        if (item.ctrlType === "accordion") {
          this.setAccordionConfig(item.columns[0], true);
        }
      });
      this.$message.success("一键生成配置成功");
      this.dialogCollapseConfig = false;
    },
    setAccordionConfig(item, noToast) {
      if (!item.list.length) {
        this.$message("当前折叠面板没有配置字段，无法生成配置");
        return;
      }
      let accordionConfig = [];
      item.list.forEach(list => {
        if (list.columns && list.columns.length) {
          list.columns.forEach(column => {
            column.list.forEach(ilist => {
              if (ilist.tableName && ilist.name) {
                accordionConfig.push(
                  `permission.fields.${ilist.tableName}.${ilist.name} !== 'n'`
                );
              }
            });
          });
        } else {
          if (list.tableName && list.name) {
            accordionConfig.push(
              `permission.fields.${list.tableName}.${list.name} !== 'n'`
            );
          }
        }
      });
      item.showflag = accordionConfig.join(" || ");
      if (!noToast) {
        this.$message.success("生成配置成功");
      }
    },
    collapseConfig() {
      this.dialogCollapseConfig = true;
    },
    previewJSON() {
      this.configJSONStr = this.getPostData().bpmFormDef.expand;
      UpdateConfigJSON({
        configJSON: this.configJSONStr,
        name: `${this.formData.name}_${this.versionId}`
      }).then(json => {
        this.$set(this.widgetForm, "list", JSON.parse(json).list);
        this.$message.success("配置json更新成功");
      });
    },
    async insert(myValue) {
      if (myValue) {
        this.$refs.codeEditor.insertText(myValue);
      }
    },
    addFieldData(data, treeNode) {
      let isMain = treeNode.parent.data.nodeType == "main";
      let path = "_me.data." + data.path + "." + data.name;

      if (!isMain) {
        path = "item." + data.name;
      }
      this.insert(path);
    },
    addFieldPermission(data, treeNode) {
      let isMain = treeNode.parent.data.nodeType == "main";
      let path = "";
      if (isMain) {
        path = "_me.permission.fields." + data.path + "." + data.name;
      } else {
        const subTable = data.path.split(".")[1].replace(/^sub_/, "");
        path = "_me.permission.fields." + subTable + "." + data.name;
      }
      this.insert(path);
    },
    addFunction(data, treeNode) {
      this.insert(data.value);
    },
    includdingFile(visibleKey) {
      formCenterApi.getPreviewDesignVue(this.formData.id).then(res => {
        if (visibleKey === "html") {
          this.dialogHtml = true;
        } else if (visibleKey === "diyjs") {
          this.dialogDiyjs = true;
        }
        this.includeFiles = this.formData.includeFiles
          ? Base64.decode(this.formData.includeFiles, "utf-8")
          : { diyFile: " ", diyCss: " ", diyJs: " " };
        this.formHtml = res.bpmForm.formHtml;
        this.includeFiles.diyJs = res.bpmForm.diyJs;
      });
    },
    includeFilesOk() {
      if (!this.formHtml) {
        this.$message.warning("模板HTML不能为空！");
        return;
      }
      this.dialogDiyjs = false;
      formCenterApi
        .saveFormJs({
          formId: this.formData.id,
          diyJs: Base64.encode(this.includeFiles.diyJs, "utf-8"),
          formHtml: Base64.encode(this.formHtml, "utf-8")
        })
        .then(resp => {
          if (resp.state) {
            this.$message.success(resp.message);
          }
        });
    },
    //布局字段中嵌入了布局字段的情况
    isSave(list) {
      //不需要绑定表单属性的控件
      let ctrlTypeList = [
        "grid",
        "text",
        "accordion",
        "tab",
        "button",
        "immediate-single",
        "immediate-textarea",
        "image",
        "iframe"
      ];
      for (let i = 0; i < list.length; i++) {
        if (
          list[i].ctrlType == "grid" ||
          list[i].ctrlType == "accordion" ||
          list[i].ctrlType == "tab"
        ) {
          for (let j = 0; j < list[i].columns.length; j++) {
            if (list[i].columns[j].list.length > 0) {
              for (let k = 0; k < list[i].columns[j].list.length; k++) {
                if (
                  list[i].columns[j].list[k].name == "" &&
                  ctrlTypeList.indexOf(list[i].columns[j].list[k].ctrlType) ==
                    -1
                ) {
                  this.$message.error(
                    "【" +
                      list[i].desc +
                      "中的" +
                      list[i].columns[j].list[k].desc +
                      "】未绑定表单属性"
                  );
                  return;
                }
              }
            }
          }
        }
      }
    },
    getPostData() {
      if (this.widgetForm.list.length == 0) {
        this.$message.error("请拖拽表单控件");
        return;
      }
      //不需要绑定表单属性的控件
      let ctrlTypeList = [
        "grid",
        "text",
        "accordion",
        "tab",
        "button",
        "immediate-single",
        "immediate-textarea",
        "image",
        "button",
        "iframe"
      ];
      for (let i = 0; i < this.widgetForm.list.length; i++) {
        if (
          this.widgetForm.list[i].ctrlType == "grid" ||
          this.widgetForm.list[i].ctrlType == "accordion" ||
          this.widgetForm.list[i].ctrlType == "tab"
        ) {
          for (let j = 0; j < this.widgetForm.list[i].columns.length; j++) {
            if (this.widgetForm.list[i].columns[j].list.length > 0) {
              for (
                let k = 0;
                k < this.widgetForm.list[i].columns[j].list.length;
                k++
              ) {
                //判断布局字段中是否嵌入了布局字段
                if (
                  this.widgetForm.list[i].columns[j].list[k].name == "" &&
                  (this.widgetForm.list[i].columns[j].list[k].ctrlType ==
                    "grid" ||
                    this.widgetForm.list[i].columns[j].list[k].ctrlType ==
                      "accordion" ||
                    this.widgetForm.list[i].columns[j].list[k].ctrlType ==
                      "tab")
                ) {
                  this.isSave(this.widgetForm.list[i].columns[j].list); //布局字段中嵌入了布局字段
                } else if (
                  this.widgetForm.list[i].columns[j].list[k].name == "" &&
                  ctrlTypeList.indexOf(
                    this.widgetForm.list[i].columns[j].list[k].ctrlType
                  ) == -1
                ) {
                  this.$message.error(
                    "【" +
                      this.widgetForm.list[i].desc +
                      "中的" +
                      this.widgetForm.list[i].columns[j].list[k].desc +
                      "】未绑定表单属性"
                  );
                  return;
                }
              }
            }
          }
        }
      }
      var resp = this.judgeWidgetFormList(this.widgetForm.list);
      if (resp) {
        const formDef = {
          expand: JSON.stringify(this.widgetForm),
          rev: this.formData.rev
        };
        formDef.name = this.formData.name;
        formDef.key = this.formData.formKey;
        formDef.type = this.formData.typeName;
        formDef.typeId = this.formData.typeId;
        if (this.formData.defId) {
          formDef.id = this.formData.defId;
        }
        let bpmFormVo = {
          bpmFormDef: formDef,
          bpmForm: this.formData
        };
        return bpmFormVo;
      }
    },
    newVersion() {
      let bpmFormVo = this.getPostData();
      bpmFormVo.newForm = "newForm";
      this.save(bpmFormVo);
    },
    save(params) {
      if (!params.bpmForm.stage) {
        const stage = this.$route.meta && this.$route.meta.stage;
        if (stage) {
          params.bpmForm.stage = typeof stage === "string" ? stage : stage[0];
        }
      }
      if (params) {
        if (params.bpmFormDef.expand) {
          params.bpmFormDef.expand = Base64.encode(
            params.bpmFormDef.expand,
            "utf-8"
          );
        }
        request.post("${form}/form/form/v1/saveForm", params).then(
          response => {
            this.$message.success(response.data.message);
            this.$emit("close-dialog", response.data.value);
            this.PCFormToMoForm(params, response.data.value);
          },
          error => {
            this.$message.error("表单保存失败！请检查表单模板是否正确");
          }
        );
      }
    },
    PCFormToMoForm(params, backVal) {
      if (
        !backVal ||
        !backVal.formData ||
        params.bpmForm.formType == "mobile" ||
        this.isMain == "N" ||
        ["5", "6", 5, 6].includes(params.bpmForm.stage)
      )
        return;
      var url, text, queryType;
      if (params.bpmFormDef.id) {
        url = "${form}/form/form/v1/updateMobileFormByPCForm?formId=";
        text = "是否同步更新手机表单";
        queryType = "get";
      } else {
        url = "${form}/form/form/v1/pcForm2MobileForm?formId=";
        text = "是否同步生成手机表单";
        queryType = "post";
      }
      this.$confirm(text, "提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        url += backVal.formData.id;
        request[queryType](url).then(response => {
          this.$message.success(response.data.message);
        }),
          error => {
            this.$message.error("同步手机表单失败！请重新尝试");
          };
      });
    },
    previewForm() {
      if (this.currentUser && this.currentUser.account) {
        let url = "";
        if (this.formData.formType == "pc") {
          url =
            window.context.front +
            "/previewForm/" +
            this.formId +
            "?token=" +
            Base64.encode(this.currentUser.account);
        } else {
          url =
            window.context.mobile +
            "/previewForm/" +
            this.formId +
            "?token=" +
            getCookie("Oauth2-AccessToken");
        }
        window.open(url, "_blank");
      }
    },
    genHtml() {
      request
        .post("${form}/form/form/v1/generateFrom", this.getPostData())
        .then(response => {
          this.$message.success(response.data.message);
          this.$emit("close-dialog");
        });
    },
    editHtml() {},

    judgeWidgetFormList(widgetFormList) {
      // 判断表单当中，有必须绑定属性的控件没有绑定属性
      let resultVal = true;
      let fieldList = [];
      for (var i = 0; i < widgetFormList.length; i++) {
        var listValue = this.widgetForm.list[i];
        if (listValue.columns) {
          // 栅格布局的字段保存  tab 折叠
          for (var j = 0; j < listValue.columns.length; j++) {
            var listValue1 = [];
            //非布局字段
            var fieldListValue1 = listValue.columns[j].list.filter(c => {
              !controlsApi.isLayoutComponents(c.ctrlType) &&
                !c.options.noBindModel;
            });

            listValue1 = listValue1.concat(fieldListValue1);
            //栅格布局
            var gridListValue1 = listValue.columns[j].list.filter(
              c => c.ctrlType == "grid"
            );
            for (let k = 0; k < gridListValue1.length; k++) {
              var columnsObj = gridListValue1[k].columns;
              for (let l = 0; l < columnsObj.length; l++) {
                var list = columnsObj[l].list;
                list = list.filter(c => {
                  !c.options.noBindModel;
                });
                listValue1 = listValue1.concat(list);
              }
            }
            fieldList = fieldList.concat(listValue1);
            //子表布局
            var subtableListValue1 = listValue.columns[j].list.filter(
              c => c.ctrlType == "subtable"
            );

            for (let k = 0; k < subtableListValue1.length; k++) {
              var subObj = subtableListValue1[k];
              if (subObj.list) {
                if (!subObj.options.boSubEntity) {
                  this.$message.error("请绑定子表");
                  return false;
                }
                if (subObj.list.length == 0) {
                  this.$message.error("请至少绑定一个子表字段");
                  return false;
                }
                // 子表布局
                resultVal = this.validateFields(subObj.list);
                if (!resultVal) {
                  return false;
                }
              }
            }
            resultVal = this.validateFields(listValue1);
            if (!resultVal) {
              return false;
            }
          }
        } else if (listValue.list) {
          if (listValue.ctrlType === "flex") {
            return true;
          }
          if (!listValue.options.boSubEntity) {
            this.$message.error("请绑定子表");
            return false;
          }
          if (listValue.list.length == 0) {
            this.$message.error("请至少绑定一个子表字段");
            return false;
          }
          // 子表布局
          resultVal = this.validateFields(listValue.list);
        } else if (!listValue.options.noBindModel) {
          fieldList.push(listValue);
          // 不使用布局
          resultVal = this.validateField(listValue);
        }
      }
      var obj = this.unique(fieldList);
      if (obj) {
        let repeatArray = fieldList.filter(item => {
          return item.fieldPath === obj.fieldPath;
        });
        var desc = "";
        var title = repeatArray[0].title;
        if (!title) {
          title = repeatArray[0].fieldPath;
        }
        repeatArray.forEach(item => {
          desc = desc + item.desc + ",";
        });
        this.$message.error(
          "属性【" + title + "】,绑定了多个控件【" + desc + "】,只能绑定一个"
        );
        return false;
      }
      return resultVal;
    },

    unique(arr) {
      var hash = {};
      for (let i = 0; i < arr.length; i++) {
        if (hash[arr[i].fieldPath]) {
          return arr[i];
        }
        hash[arr[i].fieldPath] = true;
      }
      return false;
    },
    validateFields(fields) {
      let resultVal = true;
      for (var k = 0; k < fields.length; k++) {
        resultVal = this.validateField(fields[k]);
        if (!resultVal) {
          return false;
        }
      }
      return true;
    },
    validateField(field) {
      if (!field.options.noBindModel && field.name == "") {
        this.$message.error("请绑定表单属性");
        return false;
      }
      if (field.ctrlType == "selector" && !field.options.selector.type.alias) {
        this.$message.error("选择器控件请绑定选择器");
        return false;
      }
      return true;
    }
  }
};
</script>
<style lang="scss" scoped>
.bo-text {
  margin-left: 5px;
}
.navbar-default {
  height: 100%;
  background-image: none;
  background: #fff;
  border-radius: 0px;
  box-shadow: 0px 2px 5px rgba(86, 96, 117, 0.15);
  border-bottom: 1px solid #ededed;
  justify-content: space-between;
  padding: 0 10px;
}

.navbar-default span {
  color: #666;
  font-size: 14px;
  line-height: 48px;
  font-weight: bold;
  margin-left: 20px;
}

.navbar-default button {
  margin-right: 10px;
}
</style>
