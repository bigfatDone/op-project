<template>
  <el-form data-vv-scope="field" size="small" inline label-position="left">
    <el-tabs
      class="property-tabs"
      v-model="activeTabName"
      type="card"
      @tab-click="handleClick"
    >
      <el-tab-pane label="字段属性" name="field">
        <el-collapse
          v-if="field && !field.isLayout"
          accordion
          v-model="avtiveCollapseName"
        >
          <el-collapse-item title="基础属性" name="basic">
            <template v-if="!field.isLayout && !field.noBasics">
              <ht-form-item
                label-width="100px"
                v-if="!field.options.noBindModel"
              >
                <template slot="label">
                  <el-tooltip content="请选择字段所绑定的业务对象属性">
                    <i class="property-tip icon-question" />
                  </el-tooltip>
                  <span>绑定属性</span>
                </template>
                <ht-select
                  validate="required"
                  v-model="field.fieldPath"
                  :options="tableFields"
                  :props="{ key: 'copyPathName', value: 'desc' }"
                  @change="change"
                  filterable
                >
                  <template slot-scope="{ options, propKey, propValue }">
                    <el-option-group
                      v-for="group in options"
                      :key="group.name"
                      :label="group.desc"
                    >
                      <el-option
                        v-for="item in group.children.filter(obj => {
                          return filterFields(obj);
                        })"
                        :key="item[propKey]"
                        :label="item[propValue]"
                        :value="item[propKey]"
                      ></el-option>
                    </el-option-group>
                  </template>
                </ht-select>
              </ht-form-item>
              <ht-form-item
                label="字段标题"
                label-width="100px"
                v-if="!field.noTitle"
              >
                <ht-input v-model="field.desc" style="width: 220px">
                  <el-button
                    icon="el-icon-search"
                    slot="append"
                    @click="editI18nMessage('')"
                    >i18n</el-button
                  >
                </ht-input>
              </ht-form-item>
              <ht-form-item label="控件类型" label-width="100px">
                <el-select v-model="field.ctrlType" @change="isChangeWatch">
                  <el-option-group label="基础字段">
                    <el-option
                      v-for="item in basicComponents"
                      :key="item.ctrlType"
                      :label="item.desc"
                      :value="item.ctrlType"
                    />
                  </el-option-group>
                  <el-option-group label="高级字段">
                    <el-option
                      v-for="item in advanceComponents"
                      :key="item.ctrlType"
                      :label="item.desc"
                      :value="item.ctrlType"
                    />
                  </el-option-group>
                </el-select>
              </ht-form-item>
              <ht-form-item
                label-width="160px"
                v-show="field.options.validateType != undefined"
              >
                <template slot="label">
                  <el-tooltip
                    content="进行校验时，会按照从上至下的顺序依次校验"
                  >
                    <i class="property-tip icon-question" />
                  </el-tooltip>
                  <span>字段校验</span>
                </template>
                <ValidataProperty
                  :data.sync="field"
                  :fieldIndexData.sync="fieldIndexData"
                  :boData.sync="mainBoFields"
                />
              </ht-form-item>
              <ht-form-item label-width="100px" v-if="!field.noPlaceholder">
                <template slot="label">
                  <el-tooltip content="字段没有内容时显示的文本（placeholder）">
                    <i class="property-tip icon-question" />
                  </el-tooltip>
                  <span>填写说明</span>
                </template>
                <ht-input
                  v-model="field.options.placeholder"
                  style="width: 220px"
                >
                  <el-button
                    icon="el-icon-search"
                    slot="append"
                    @click="editI18nMessage('placeholder')"
                    >i18n</el-button
                  >
                </ht-input>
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
                <el-button class="el-icon-edit" size="mini" @click="tipClick"
                  >编写内容</el-button
                >
                <el-button
                  type="primary"
                  icon="el-icon-search"
                  size="mini"
                  @click="editI18nMessage('tip')"
                  >i18n</el-button
                >
              </ht-form-item>
              <ht-form-item
                label="标题字体样式"
                label-width="100px"
                v-if="!field.noTitle"
              >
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
                <!-- config.labelWidth  -->
                <el-input
                  v-model="field.options.labelstyleWidth"
                  placeholder="宽度：100%"
                  style="width: 150px; float: left"
                />
              </ht-form-item>
              <ht-form-item
                label="隐藏域"
                label-width
                v-if="field.options.showFlag !== undefined"
              >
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
                v-if="field.options.isWidth"
              >
                <template slot="label">
                  <el-tooltip content="是否设置控件的宽度 如 80%">
                    <i class="property-tip icon-question" />
                  </el-tooltip>
                  <label>自定义控件宽度</label>
                </template>
                <!-- controlstyle -->
                <el-radio-group
                  v-model="field.options.width"
                  stlye="width: 100%;"
                >
                  <el-radio-button label="25%"></el-radio-button>
                  <el-radio-button label="33%"></el-radio-button>
                  <el-radio-button label="50%"></el-radio-button>
                  <el-radio-button label="100%"></el-radio-button>
                </el-radio-group>
                <el-input
                  v-model="field.options.width"
                  placeholder="自定义宽度"
                />
              </ht-form-item>
            </template>
          </el-collapse-item>
          <el-collapse-item
            title="高级属性"
            name="advanced"
            v-if="!field.noAdvanced"
          >
            <!-- 对应某些控件是基础属性 但又不是所有控件的基础属性放入BasicsProperty组件中 -->
            <BasicsProperty
              :data="field"
              :main-bo-fields="tableFields"
              :all-bo-data="allBoData"
              :bo-def-data="boDefData"
            />
            <AdvancedProperty
              :data.sync="field"
              :main-bo-fields="tableFields"
              :all-bo-data="allBoData"
              :boDefData="boDefData"
            />
          </el-collapse-item>
        </el-collapse>
        <template v-else-if="field && field.isLayout">
          <LayoutProperty
            :data.sync="field"
            :sub-tables="subTables"
            :tablefields="tableFields"
          />
        </template>
        <div v-else class="field-empty">选择一个字段进行属性设置</div>
      </el-tab-pane>
      <el-tab-pane label="表单属性" name="form" style="padding: 0 10px 10px">
        <h3>表单名称</h3>
        <el-input v-model="formData.name" style="width: 100%" />
        <h3>表单标识</h3>
        <el-input
          v-model="formData.formKey"
          :disabled="formData.id ? true : false"
          style="width: 100%"
        />
        <!--   <h3>宏模板</h3>
        <ht-select v-model="formData.macroAlias" :options="templateList.macroTemplate"  placeholder="请选择"  :props="{key:'alias',value:'templateName'}" >
        </ht-select>
        <h3>表单模板</h3>
        <ht-select v-model="formData.mainAlias" :options="templateList.mainTemplate"  placeholder="请选择"  :props="{key:'alias',value:'templateName'}" ></ht-select>
        <h3>子实体模板</h3>
        <ht-select v-model="formData.subEntity"  :options="templateList.subTableTemplate"  placeholder="请选择"  :props="{key:'alias',value:'templateName'}"></ht-select>
        -->
        <el-input
          type="textarea"
          :rows="4"
          placeholder="请输入内容"
          v-model="formData.desc"
        />
      </el-tab-pane>
      <el-tab-pane
        v-if="isShowGlobalForm"
        label="全局表单属性"
        name="gloabForm"
        style="padding: 0 10px 10px"
      >
        <ht-form-item label="标题宽度" label-width>
          <el-input
            v-model="globalForm.labelstyleWidth"
            placeholder="宽度：100%"
            style="width: 150px; float: left"
            @blur="setGloabForm(field.columns)"
          />
        </ht-form-item>
      </el-tab-pane>
    </el-tabs>
    <el-dialog
      title="字段提示"
      :visible.sync="dialogTipVisible"
      append-to-body
      class="urgent-text"
      :close-on-click-modal="false"
    >
      <htEditor v-model="tooltip"></htEditor>
      <div slot="footer" class="dialog-footer">
        <el-button
          type="primary"
          @click="
            dialogTipVisible = false;
            field.options.tip = tooltip;
          "
          >确 定</el-button
        >
        <el-button
          @click="
            dialogTipVisible = false;
            tooltip = '';
          "
          >取 消</el-button
        >
      </div>
    </el-dialog>
    <ht-load-data
      :url.sync="formHtmlUrl"
      context="form"
      @after-load-data="afterformHtml"
    ></ht-load-data>
    <i18n-message-edit
      ref="i18nMessageEdit"
      :messageKey="i18nMessageKey"
      @after-save="afterSaveI18n"
    />
  </el-form>
</template>
<script>
import form from "@/api/form.js";
import { Base64 } from "js-base64";
import deepmerge from "deepmerge";
import {
  basicComponents,
  layoutComponents,
  advanceComponents
} from "@/api/controlsConfig.js";
import LayoutProperty from "@/components/form/LayoutProperty.vue";
import ValidataProperty from "@/components/form/ValidataProperty.vue";
import AdvancedProperty from "@/components/form/AdvancedProperty.vue";
import BasicsProperty from "@/components/form/BasicsProperty.vue";
import htEditor from "@/components/common/HtEditor.vue";
import i18nMessageEdit from "@/components/system/I18nMessageEdit.vue";
import WidgetFormBus from "@/components/form/bus/WidgetFormBus.js";
import FormulasDialog from "@/components/form/customView/FormulasDialog.vue";
export default {
  name: "property-panel",
  props: ["data", "boDefData", "formData", "mainBoFields", "subTables"],
  components: {
    LayoutProperty,
    ValidataProperty,
    AdvancedProperty,
    BasicsProperty,
    htEditor,
    i18nMessageEdit
  },
  data() {
    return {
      basicComponents,
      layoutComponents,
      advanceComponents,
      activeTabName: "field",
      avtiveCollapseName: "basic",
      field: this.data,
      formObj: this.formData,
      dialogTipVisible: false, //字段提示模态框
      dialogincluddingFileVisible: false, //引入脚本dialog
      tooltip: "",
      formHtmlUrl: "", //获取表单HTML url
      formHtml: "",
      isWatch: false,
      includeFiles: { diyFile: "", diyCss: "", diyJs: "" }, //引入脚本和样式对象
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
      fieldIndexData: {},
      isShowGlobalForm: false,
      globalForm: {
        labelstyleWidth: "200px"
      }
    };
  },
  methods: {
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
    //引入脚本和样式对象保存
    // includeFilesOk() {
    //   if (!this.formHtml) {
    //     this.$message.warning("模板HTML不能为空！");
    //     return;
    //   }
    //   this.dialogincluddingFileVisible = false;
    //   form
    //     .saveFormJs({
    //       formId: this.formData.id,
    //       diyJs: Base64.encode(this.includeFiles.diyJs, "utf-8"),
    //       formHtml: Base64.encode(this.formHtml, "utf-8")
    //     })
    //     .then(resp => {
    //       if (resp.state) {
    //         this.$message.success(resp.message);
    //       }
    //     });
    // },
    variablesClick(data) {
      this.includeFiles.diyJs += data.value;
    },
    afterformHtml(data) {
      this.formHtml = data.bpmForm.formHtml;
      this.includeFiles.diyJs = data.bpmForm.diyJs;
    },
    includdingFile() {
      this.dialogincluddingFileVisible = true;
      this.formHtmlUrl =
        "/form/form/v1/previewDesignVue?formId=" + this.formData.id;
      this.includeFiles = this.formData.includeFiles
        ? Base64.decode(this.formData.includeFiles, "utf-8")
        : { diyFile: " ", diyCss: " ", diyJs: " " };
    },
    //字段填写提示按钮
    tipClick() {
      this.dialogTipVisible = true;
      if (!this.field.options.tip) {
        this.tooltip = "";
        return;
      }
      this.tooltip = this.field.options.tip;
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
          selectObj = boData.children.find(opt => opt.copyPathName === value);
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
    editI18nMessage(after) {
      this.i18nMessageKey = this.field.fieldPath || this.field.path;
      if (this.createKeyMap[this.field.ctrlType]) {
        this.i18nMessageKey =
          this.formData.formKey +
          "." +
          this.field.ctrlType +
          Math.random() * 5000;
      }
      if (this.i18nMessageKey && after) {
        this.i18nMessageKey += after;
      }
      this.$refs.i18nMessageEdit.handleOpen();
    },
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
    },
    // 全局表单属性
    setGloabForm(arr, isObj) {
      let _this = this;
      let { labelstyleWidth } = this.globalForm;
      if (arr.constructor === Array) {
        arr.forEach((item, index) => {
          if (item.list || item.columns) {
            _this.setGloabForm(item.list || item.columns);
          } else {
            this.$set(item.options, "labelstyleWidth", labelstyleWidth);
            this.$emit("update:data", item);
          }
        });
      } else if (isObj === true) {
        if (arr.options.labelstyleWidth === undefined) {
          this.$set(arr.options, "labelstyleWidth", labelstyleWidth);
          this.$emit("update:data", arr);
        }
      }
    }
  },
  watch: {
    data(val) {
      if (!val.columns) {
        this.setGloabForm(val, true);
        this.isShowGlobalForm = false;
        this.activeTabName = "field";
      } else {
        this.isShowGlobalForm = true;
      }
      this.field = val;
      this.fieldIndexData = {};
      this.mainBoFields.forEach(boData => {
        boData.children.forEach((v, i) => {
          if (v.isRequired && v.name == val.target) {
            if (!this.fieldIndexData.fieldName) {
              this.fieldIndexData.fieldName = v.fieldName;
              this.fieldIndexData.index = i;
            }
          }
        });
      });
    },
    field: {
      handler(val) {
        if (val.parentNodeType == "sub" && val.boSubEntity) {
          this.tableFields = this.subTables.filter(
            item => item.name === val.boSubEntity
          );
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
        this.tableFields.forEach(item => {
          if (item.children && item.children.length) {
            item.children.forEach(it => {
              it.copyPathName = `${it.path}.${it.name}`;
            });
          }
        });
        //合并数组对象
        let allBoData = [];
        this.mainBoFields.forEach(mainBoField => {
          allBoData.push({ ...mainBoField });
        });
        this.subTables.forEach(subTable => {
          allBoData.push({ ...subTable });
        });
        this.allBoData = allBoData;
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
  }
};
</script>
<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";
@import "@/assets/css/form-editor.scss";

>>> .el-dialog__body {
  padding: 5px !important;
  color: #606266;
  font-size: 14px;
  word-break: break-all;
}
>>> .el-dialog__footer {
  padding: 10px !important;
  text-align: right;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
}
.property-tabs {
  min-width: 300px;
}
.property-tabs >>> .el-tabs__nav-scroll {
  padding: 10px 0 0 10px;
}
.mycode >>> .CodeMirror {
  font-family: monospace;
  height: 400px !important;
  color: black;
  direction: ltr;
}
.property-tabs >>> .el-collapse-item__header {
  font-weight: bold;
  color: #999;
  padding-left: 10px;
}

.property-tabs >>> .el-collapse-item__header:hover {
  color: $--color-primary;
}

.property-tabs >>> .el-collapse-item__content {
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
  color: $--color-primary;
}

.el-aside {
  padding-top: 0px;
}

.el-main {
  padding-top: 0px;
  overflow: hidden;
}
</style>
