<template>
  <el-form data-vv-scope="field" size="small" inline label-position="left">
    <el-tabs
      class="property-tabs"
      v-model="activeTabName"
      type="card"
      @tab-click="handleClick"
    >
      <el-tab-pane label="字段属性" name="field">
        <div class="businessProperty">
          <el-switch
            v-if="field.options.canHide"
            v-model="field.options.hideCtrl"
            active-text="表单隐藏此字段"
            active-color="gray"
            inactive-text="表单显示此字段"
            inactive-color="orange"
            :disabled="isView"
          >
          </el-switch>
        </div>
        <el-collapse
          v-if="field && !field.isLayout"
          accordion
          v-model="avtiveCollapseName"
        >
          <el-collapse-item title="基础属性" name="basic">
            <template v-if="!field.isLayout && !field.noBasics">
              <!--  自定义字段允许编辑字段标题 -->
              <ht-form-item
                label="字段标题"
                label-width="100px"
                v-if="!field.noTitle && isEntityFiled"
              >
                <ht-input v-model="field.desc" style="width: 220px" />
              </ht-form-item>
              <ht-form-item label="控件类型" label-width="100px">
                <el-select
                  v-model="field.ctrlType"
                  @change="isChangeWatch"
                  disabled
                >
                  <el-option-group label="基础字段">
                    <el-option
                      v-for="item in basicComponents"
                      :key="item.ctrlType"
                      :label="item.desc"
                      :value="item.ctrlType"
                    />
                  </el-option-group>
                </el-select>
              </ht-form-item>
              <!-- <ht-form-item
                label="是否必填"
                v-show="field.options.validateType != undefined"
              >
                <el-select
                  v-model="isRequired"
                  @change="onValidateChange"
                  :disabled="
                    (!isEntityFiled && !field.options.canEdit) || isView
                  "
                >
                  <el-option label="是" :value="1">是</el-option>
                  <el-option label="否" :value="0">否</el-option>
                </el-select>
              </ht-form-item> -->
              <ht-form-item label-width="100px" v-if="!field.noPlaceholder">
                <template slot="label">
                  <el-tooltip content="字段没有内容时显示的文本（placeholder）">
                    <i class="property-tip icon-question" />
                  </el-tooltip>
                  <span>填写说明</span>
                </template>
                <el-input
                  :disabled="
                    (!isEntityFiled && !field.options.canEdit) || isView
                  "
                  v-model="field.options.placeholder"
                  placeholder=""
                  style="width: 220px"
                >
                </el-input>
              </ht-form-item>
              <ht-form-item
                label="提示信息(tooltip)"
                label-width="100px"
                v-if="!field.noTooltip"
              >
                <template slot="label">
                  <el-tooltip content="字段的提示信息（tooltip）">
                    <i class="property-tip icon-question" />
                  </el-tooltip>
                  <label>提示信息</label>
                </template>
                <el-input
                  :disabled="isEntityFiled || isView"
                  v-model="field.options.tip"
                  type="texteara"
                  :max-length="50"
                  placeholder=""
                  style="width: 220px"
                ></el-input>
              </ht-form-item>
              <!-- <ht-form-item
                label="标题字体样式"
                label-width="100px"
                v-if="!field.noTitle">
                <div>
                  <el-switch
                    v-model="field.options.boldLable"
                    active-text="加粗"
                  ></el-switch>
                  <el-switch
                    v-if="!data.parentNodeType"
                    v-model="field.options.hideLabel"
                    active-text="隐藏"
                    style="margin-left: 10px"
                  ></el-switch>
                </div>
                <div style="height: 0px; margin-top: 10px; margin-bottom: 20px">
                  <el-color-picker
                    v-model="field.options.lableColor"
                    v-show="
                      field.options.lableColor
                        ? (field.options.lableColor = field.options.lableColor)
                        : (field.options.lableColor = '#100A0A')
                    "
                    size="mini"
                  ></el-color-picker>
                </div>
              </ht-form-item>

              <ht-form-item label="标题宽度" label-width v-if="!field.noTitle">
                <el-input
                  v-model="field.options.labelstyleWidth"
                  placeholder="宽度：100%"
                  style="width: 150px; float: left"
                />
              </ht-form-item>
              <ht-form-item
                label="隐藏域"
                label-width
                v-if="field.options.showFlag !== undefined">
                <el-switch
                  v-model="field.options.showFlag"
                  active-color="#13ce66"
                  inactive-color="#ff4949"
                >
                </el-switch>
              </ht-form-item>
              <ht-form-item
                label="自定义控件宽高"
                label-width
                v-if="field.options.isWidth">
                <template slot="label">
                  <el-tooltip content="是否设置控件的宽度 如 80%">
                    <i class="property-tip icon-question" />
                  </el-tooltip>
                  <label>自定义控件宽度</label>
                </template>
                <el-input
                  v-model="field.options.width"
                  placeholder="宽度：100%"
                  style="float: left"
                />
              </ht-form-item> -->
            </template>
            <!-- </el-collapse-item>
          <el-collapse-item
            title="高级属性"
            name="advanced"
            v-if="!field.noAdvanced"
          > -->
            <!-- 对应某些控件是基础属性 但又不是所有控件的基础属性放入BasicsProperty组件中 -->
            <BasicsProperty
              :data="field"
              :isEntityFiled="isEntityFiled"
              :main-bo-fields="tableFields"
              :all-bo-data="allBoData"
              :bo-def-data="boDefData"
              :disabled="(!isEntityFiled && !field.options.canEdit) || isView"
            />
            <!-- <AdvancedProperty
              :data.sync="field"
              :main-bo-fields="tableFields"
              :all-bo-data="allBoData"
              :boDefData="boDefData"
            /> -->
          </el-collapse-item>
        </el-collapse>
        <!-- <template v-else-if="field && field.isLayout">
          <LayoutProperty
            :data.sync="field"
            :sub-tables="subTables"
            :tablefields="tableFields"
          />
        </template> -->
        <div v-else class="field-empty">选择一个字段进行属性设置</div>
      </el-tab-pane>
    </el-tabs>
    <i18n-message-edit
      ref="i18nMessageEdit"
      :messageKey="i18nMessageKey"
      @after-save="afterSaveI18n"
    />
  </el-form>
</template>
<script>
import { Base64 } from "js-base64";
import deepmerge from "deepmerge";
import formCenterApi from "@/api/form";
import {
  basicComponents,
  layoutComponents,
  advanceComponents
} from "@/components/form/controlsConfig";
// import LayoutProperty from "@/components/form/LayoutProperty.vue";
import ValidataProperty from "@/components/form/ValidataProperty.vue";
// import AdvancedProperty from "@/components/form/AdvancedProperty.vue";
import BasicsProperty from "@/components/form/BasicsProperty.vue";
import htEditor from "@/components/form/HtEditor.vue";
import i18nMessageEdit from "@/components/system/I18nMessageEdit.vue";
import WidgetFormBus from "@/components/form/bus/WidgetFormBus.js";
export default {
  name: "property-panel",
  props: [
    "isView",
    "data",
    "boDefData",
    "formData",
    "mainBoFields",
    "subTables",
    "widgetForm"
  ],
  components: {
    BasicsProperty,
    htEditor,
    i18nMessageEdit,
    ValidataProperty
  },
  computed: {
    isEntityFiled() {
      if (this.widgetForm && this.widgetForm.entityField) {
        const index = this.widgetForm.entityField.findIndex(item => {
          return item.name === this.data.name;
        });
        return index > -1;
      }
      return false;
    }
  },
  data() {
    return {
      basicComponents,
      layoutComponents,
      advanceComponents,
      activeTabName: "field",
      avtiveCollapseName: "basic",
      field: this.data,
      isRequired: null, // 是否必填
      formObj: this.formData,
      tooltip: "",
      formHtmlUrl: "", //获取表单HTML url
      formHtml: "",
      isWatch: false,
      includeFiles: {
        diyFile: "",
        diyCss: "",
        diyJs: ""
      }, //引入脚本和样式对象
      btnActions: {
        add: {
          name: "提交",
          url: ""
        },
        deleted: {
          name: "取消",
          url: ""
        },
        modify: {
          name: "保存",
          url: ""
        }
      },
      tableFields: [],
      filterListType: ["number", "currency", "date"],
      allBoData: [],
      cmOptions: {
        value: "",
        mode: "vue",
        readOnly: false,
        smartIndent: true,
        tabSize: 2,
        theme: "base16-light",
        lineNumbers: true,
        line: true
      },
      cmOptions2: {
        value: "",
        mode: "javascript",
        readOnly: false,
        smartIndent: true,
        tabSize: 2,
        theme: "base16-light",
        lineNumbers: false,
        line: true
      },
      i18nMessageKey: "",
      createKeyMap: {
        text: true,
        image: true,
        "immediate-single": true,
        "immediate-textarea": true
      },
      fieldIndexData: {}
    };
  },
  methods: {
    onValidateChange(val) {
      const index = this.field.options.validateList.findIndex(_ => {
        return _.key === "required";
      });
      if (val && index < 0) {
        this.field.options.validateList.push({
          key: "required",
          name: "必填"
        });
      } else if (!val && index > -1) {
        this.field.options.validateList.splice(1, index);
      }
    },
    formulasDialog() {
      if (!this.field.fieldPath) {
        this.$message("请选择需要修改的组件或绑定属性");
        return;
      }
      this.$refs.formulasDialog.handleOpen();
    },
    filterFields(obj) {
      if (this.filterListType.indexOf(this.field.ctrlType) > -1) {
        return obj.dataType == this.field.options.dataType;
      } else {
        return true;
      }
    },
    //切换控件类型对应改变属性
    changeCtrlType(isClean) {
      const me_ = this;
      const selectObj = deepmerge({}, me_.field, { clone: true });
      basicComponents.forEach(item => {
        if (me_.field.ctrlType == item.ctrlType) {
          me_.field = deepmerge({}, item, { clone: true });
          me_.field.parentNodeType = me_.data.parentNodeType;
          me_.field.boSubEntity = me_.data.boSubEntity;
          me_.field.key = me_.data.key;
          if (!isClean) {
            me_.field.boDefId = selectObj.boDefId;
            me_.field.target = selectObj.target;
            me_.field.boAttrId = selectObj.boAttrId;
            me_.field.fieldPath = selectObj.fieldPath;
            me_.field.name = selectObj.name;
            me_.field.desc = selectObj.desc;
            me_.field.title = selectObj.desc;
            me_.field.entId = selectObj.entId;
            me_.field.tableName = selectObj.tableName;
            me_.field.columnType = selectObj.columnType;
            me_.field.options.format = selectObj.format;
            me_.field.options.inputFormat = selectObj.format;
            me_.field.options.maxDecimalDigits = selectObj.decimalLen;
          }
          WidgetFormBus.$emit("changeCtrlType", me_.field);
        }
      });
      advanceComponents.forEach(item => {
        if (me_.field.ctrlType == item.ctrlType) {
          me_.field = deepmerge({}, item, { clone: true });
          me_.field.parentNodeType = me_.data.parentNodeType;
          me_.field.boSubEntity = me_.data.boSubEntity;
          me_.field.key = me_.data.key;
          if (!isClean) {
            me_.field.boDefId = selectObj.boDefId;
            me_.field.target = selectObj.target;
            me_.field.boAttrId = selectObj.boAttrId;
            me_.field.fieldPath = selectObj.fieldPath;
            me_.field.name = selectObj.name;
            me_.field.desc = selectObj.desc;
            me_.field.title = selectObj.desc;
            me_.field.entId = selectObj.entId;
            me_.field.tableName = selectObj.tableName;
            me_.field.columnType = selectObj.columnType;
            me_.field.options.format = selectObj.format;
            me_.field.options.inputFormat = selectObj.format;
            me_.field.options.maxDecimalDigits = selectObj.decimalLen;
          }
          WidgetFormBus.$emit("changeCtrlType", me_.field);
        }
      });
      me_.$emit("update:data", me_.field);
    },
    variablesClick(data) {
      this.includeFiles.diyJs += data.value;
    },
    includdingFile(visibleKey) {
      formCenterApi.getFormInstByKey(this.formData.formKey).then(res => {
        this[visibleKey] = true;
        this.includeFiles = this.formData.includeFiles
          ? Base64.decode(this.formData.includeFiles, "utf-8")
          : { diyFile: " ", diyCss: " ", diyJs: " " };
        this.formHtml = res.formHtml;
        this.includeFiles.diyJs = res.diyJs;
        if (res.btnActions) {
          this.btnActions.add = Object.assign(
            this.btnActions.add,
            res.btnActions.add
          );
          this.btnActions.deleted = Object.assign(
            this.btnActions.deleted,
            res.btnActions.deleted
          );
          this.btnActions.modify = Object.assign(
            this.btnActions.modify,
            res.btnActions.modify
          );
        }
      });
    },
    handleClick(tab, event) {
      console.info(tab);
    },
    // 改变绑定的字段 设置fieldPath
    change(value) {
      let selectObj = null;
      this.fieldIndexData = {};
      this.tableFields.forEach(boData => {
        boData.children.forEach((v, i) => {
          if (v.isRequired && v.name == value) {
            if (!this.fieldIndexData.fieldName) {
              this.fieldIndexData.fieldName = v.fieldName;
              this.fieldIndexData.index = i;
            }
          }
        });
        if (!selectObj) {
          selectObj = boData.children.find(opt => opt.name === value);
          if (selectObj) {
            selectObj.boDefAlias = boData.boDefAlias;
            selectObj.tableName = boData.name;
          }
        }
      });
      this.field.boDefId = selectObj.boDefId;
      this.field.boAttrId = selectObj.id;
      if (this.field.parentNodeType == "sub") {
        this.field.fieldPath = "item." + selectObj.name;
      } else {
        this.field.fieldPath = selectObj.path + "." + selectObj.name;
      }
      this.field.name = selectObj.name;
      this.field.desc = selectObj.desc;
      this.field.title = selectObj.desc;
      this.field.entId = selectObj.entId;
      this.field.tableName = selectObj.tableName;
      this.field.columnType = selectObj.columnType;
      if (selectObj.dataType == "date") {
        this.field.options.format = selectObj.format;
        this.field.options.inputFormat = selectObj.format;
      } else if (selectObj.dataType == "number") {
        this.field.options.maxDecimalDigits = selectObj.decimalLen;
      }
    },
    isChangeWatch() {
      this.isWatch = true;
    },
    // editI18nMessage(after) {
    //   this.i18nMessageKey = this.field.fieldPath || this.field.path;
    //   if (this.createKeyMap[this.field.ctrlType]) {
    //     this.i18nMessageKey =
    //       this.formData.formKey +
    //       "." +
    //       this.field.ctrlType +
    //       Math.random() * 5000;
    //   }
    //   if (this.i18nMessageKey && after) {
    //     this.i18nMessageKey += after;
    //   }
    //   this.$refs.i18nMessageEdit.handleOpen();
    // },
    afterSaveI18n(data) {
      data.key = data.key.replace("$", "#");
      if (data.prop.endsWith("placeholder")) {
        this.field.options.placeholder = data.key;
        this.field.options.placeholder_zh = data.desc;
      } else if (data.prop.endsWith("tip")) {
        this.tooltip = data.key;
      } else {
        this.field.desc = data.key;
        this.field.desc_zh = data.desc;
      }
    }
  },
  watch: {
    data(val) {
      this.field = val;
      if (!this.field.options.validateList) {
        this.field.options.validateList = [];
      }
      // 当tip字段不存在的时候，this.$set()
      if (!Reflect.has(this.field.options, "tip")) {
        this.$set(this.field.options, "tip", "");
      }
      this.isRequired = +this.field.options.validateList.some(_ => {
        return _.key.includes("required");
      });
      // this.fieldIndexData = {};
      // this.mainBoFields.forEach(boData => {
      //   boData.children.forEach((v, i) => {
      //     if (v.isRequired && v.name == val.target) {
      //       if (!this.fieldIndexData.fieldName) {
      //         this.fieldIndexData.fieldName = v.fieldName;
      //         this.fieldIndexData.index = i;
      //       }
      //     }
      //   });
      // });
    },
    field: {
      handler(val) {
        if (val.parentNodeType == "sub" && val.boSubEntity) {
          // this.tableFields = this.subTables.filter(
          //   item => item.name === val.boSubEntity
          // );
        } else {
          if (val && val.ctrlType == "time") {
            this.tableFields = JSON.parse(JSON.stringify(this.mainBoFields));
            this.tableFields.forEach(table => {
              if (table.children) {
                let newFileds = [];
                table.children = table.children.filter(
                  f => f.dataType != "date" && f.dataType != "number"
                );
              }
            });
          } else {
            this.mainBoFields.forEach(item => {
              for (let q = 0; q < item.children.length; q++) {
                for (let i = 0; i < item.children.length - 1 - q; i++) {
                  if (item.children[i].index > item.children[i + 1].index) {
                    let temp = item.children[i];
                    item.children[i] = item.children[i + 1];
                    item.children[i + 1] = temp;
                  }
                }
              }
            });
            this.tableFields = this.mainBoFields;
          }
        }
        // //合并数组对象
        // let allBoData = [];
        // this.mainBoFields.forEach(mainBoField => {
        //   allBoData.push({ ...mainBoField });
        // });
        // this.subTables.forEach(subTable => {
        //   allBoData.push({ ...subTable });
        // });
        // this.allBoData = allBoData;
        this.$emit("update:data", val);
      },
      deep: true
    },
    "field.ctrlType": {
      handler(newVal, oldVal) {
        if (oldVal == undefined || newVal == undefined || newVal == oldVal) {
          return;
        }
        if (!this.isWatch) {
          return;
        }
        if (oldVal == "number" || oldVal == "currency") {
          if (newVal == "date" || newVal == "time") {
            this.changeCtrlType(true);
          } else {
            this.changeCtrlType(false);
          }
        } else if (oldVal == "date" || oldVal == "time") {
          if (newVal == "number" || newVal == "currency") {
            this.changeCtrlType(true);
          } else {
            this.changeCtrlType(false);
          }
        } else {
          if (newVal == "number" || newVal == "currency") {
            if (this.field.columnType == "number") {
              this.changeCtrlType(false);
            } else {
              this.changeCtrlType(true);
            }
          } else if (newVal == "date" || newVal == "time") {
            if (this.field.columnType == "date") {
              this.changeCtrlType(false);
            } else {
              this.changeCtrlType(true);
            }
          } else {
            this.changeCtrlType(false);
          }
        }
        this.isWatch = false;
      }
    }
  },
  mounted() {
    // 声明
    this.$validator = this.$root.$validator;
  },
  destroyed() {}
};
</script>
<style lang="scss" scoped>
$main: orange;
::v-deep .el-dialog__body {
  padding: 5px !important;
  color: #606266;
  font-size: 14px;
  word-break: break-all;
}
::v-deep .el-dialog__footer {
  padding: 10px !important;
  text-align: right;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
}
.property-tabs {
  min-width: 300px;
}
.property-tabs ::v-deep .el-tabs__nav-scroll {
  padding: 10px 0 0 10px;
}
.btn-area {
  padding: 1em;
  .card {
    margin-bottom: 1em;
  }
}
.mycode ::v-deep .CodeMirror {
  font-family: monospace;
  height: 400px;
  color: black;
  direction: ltr;
}
.mycode2 ::v-deep .CodeMirror {
  font-family: monospace;
  height: 100%;
  color: black;
  direction: ltr;
}
.property-tabs ::v-deep .el-collapse-item__header {
  font-weight: bold;
  color: #999;
  padding-left: 10px;
}

.property-tabs ::v-deep .el-collapse-item__header:hover {
  color: $main;
}

.property-tabs ::v-deep .el-collapse-item__content {
  padding: 0 10px 10px;
}

.field-empty {
  text-align: center;
  width: 100%;
  margin-top: 150px;
  font-size: 16px;
  color: #ccc;
}

i.property-tip {
  color: #999;
  font-size: 14px;
  margin-right: 3px;
}

i.property-tip:hover {
  color: $main;
}

.el-aside {
  padding-top: 0px;
}

.el-main {
  padding-top: 0px;
  overflow: hidden;
}
.businessProperty {
  margin-bottom: 5px;
}
</style>
