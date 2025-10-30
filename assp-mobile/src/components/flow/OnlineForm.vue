<template>
  <div name="online-form" v-form>
    <v-runtime-template ref="onlineForm" :template="html" />
  </div>
</template>
<script>
import EipInput from "@/components/eipControl/EipInput.vue";
import EipTextarea from "@/components/eipControl/EipTextarea.vue";
import EipRadio from "@/components/eipControl/EipRadio.vue";
import EipCheckbox from "@/components/eipControl/EipCheckbox.vue";
import EipAttachment from "@/components/eipControl/EipAttachment.vue";
import EipSelect from "@/components/eipControl/EipSelect.vue";
import EipTreeselect from "@/components/eipControl/EipTreeselect.vue";
import EipSwitch from "@/components/eipControl/EipSwitch.vue";
import EipDic from "@/components/eipControl/EipDic.vue";
import EipCollapse from "@/components/eipControl/EipCollapse.vue";
import EipPagination from "@/components/eipControl/EipPagination.vue";
import EipPaginationLayout from "@/components/eipControl/EipPaginationLayout.vue";
import EipPaginationSteps from "@/components/eipControl/EipPaginationSteps.vue";
import EipRealtimeInput from "@/components/eipControl/EipRealtimeInput.vue";
import EipRealtimeTextarea from "@/components/eipControl/EipRealtimeTextarea.vue";
import EipStep from "@/components/eipControl/EipStep.vue";
import EipAutocomplete from "@/components/eipControl/EipAutocomplete.vue";
import EipFont from "@/components/eipControl/EipFont.vue";
import EipImg from "@/components/eipControl/EipImg.vue";
import EipDate from "@/components/eipControl/EipDate.vue";
import EipRelFlow from "@/components/eipControl/EipRelFlow.vue";
import EipFlowAttachments from "@/components/eipControl/EipFlowAttachments.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import EipDemensionSelector from "@/components/eipControl/selector/EipDemensionSelector.vue";
import EipJobSelector from "@/components/eipControl/selector/EipJobSelector.vue";
import EipOrgSelector from "@/components/eipControl/selector/EipOrgSelector.vue";
import EipPostSelector from "@/components/eipControl/selector/EipPostSelector.vue";
import EipRoleSelector from "@/components/eipControl/selector/EipRoleSelector.vue";
import EipDjsSelector from "@/components/eipControl/selector/EipDjsSelector.vue";
import EipButton from "@/components/eipControl/EipButton.vue";
import EipCascader from "@/components/eipControl/EipCascader.vue";
import EipDialog from "@/components/eipControl/EipDialog.vue";
import EipSubDialog from "@/components/eipControl/EipSubDialog.vue";
import EipShopSelector from "@/components/eipControl/selector/EipShopSelector.vue";
import EipShopRectification from "@/components/eipControl/selector/EipShopRectification.vue";
import OpAttachment from "@/components/eipControl/OpAttachment.vue";
import EipRecordInstanceSelector from "@/components/eipControl/selector/EipRecordInstanceSelector.vue";
import EipYDLArticleSelector from "@/components/eipControl/selector/EipYDLArticleSelector.vue";
import EipTaskStatusSelector from "@/components/eipControl/selector/EipTaskStatusSelector.vue";
import EipOrderListSelector from "@/components/eipControl/selector/EipOrderListSelector.vue";
import EipProjectLogSelector from "@/components/eipControl/selector/EipProjectLogSelector.vue";
import EipImgViewSelector from "@/components/eipControl/selector/EipImgViewSelector.vue";
import EipAreaSelector from "@/components/eipControl/selector/EipAreaSelector.vue";

import { Notify } from "vant";
import VRuntimeTemplate from "v-runtime-template";
import Vue from "vue";
Vue.component(EipDialog.name, EipDialog);
export default {
  name: "online-form",
  props: ["html", "data", "permission", "isView", "nodeId", "nodeName"],
  data() {
    return {
      transitionIndex: -1,
      curTabIndex: "tabe_check_0"
    };
  },
  mounted() {
    this.$validator = this.$root.$validator;
    if (this.permission.table) {
      for (let subTableName in this.permission.table) {
        if (this.permission.table[subTableName].required) {
          this.addSubTableByName(subTableName);
        }
      }
    }
  },
  //改v-runtime-template.es.js的源码，或者改v-runtime-template的版本改成1.5.2
  methods: {
    async leaveTabVerify(activeName, oldActiveName) {
      let erritems = [];
      let formElementAry = document.getElementsByName("online-form");
      let frmInst = formElementAry[0].__vue__;
      let childrens = frmInst.$refs.onlineForm.$children[0].$refs;
      let result = await frmInst.$root.$validator.validateAll("custom-form");
      if (!result) {
        let curEl = childrens[oldActiveName].$el;
        this.$validator.errors.items.forEach(item => {
          if (curEl.contains(document.getElementsByName(item.field)[0])) {
            erritems.push(item);
          }
        });
      }
      //拼接提示消息
      let msg = "";
      for (let item of erritems) {
        let fieldLabel = "";
        if (item.field) {
          fieldLabel = item.field;
        }
        if (item.field && item.field.indexOf("-") != -1) {
          fieldLabel = item.field.substr(item.field.indexOf("-") + 1);
        }
        msg += fieldLabel + " " + item.msg + "<br/>";
      }
      if (msg) {
        Notify({
          type: "danger",
          duration: 1500,
          message: msg,
          onClose: function() {
            reject();
          }
        });
        //   Notify({ type: 'warning', message: '通知内容' });
        //   this.$notify.error({
        //     title: this.$t("common.errTip"),
        //     dangerouslyUseHTMLString: true,
        //     message: msg
        //   });
        //  reject();
      }
    },
    //子表上移
    up(index, data) {
      if (index === 0) {
        Notify({ type: "warning", message: "已经是列表中第一位" });
      } else {
        let temp = data[index - 1];
        Vue.set(data, index - 1, data[index]);
        Vue.set(data, index, temp);
      }
    },
    //子表默认值回填
    addSubTab(subTabPath) {
      let pathArr = subTabPath.split(".");
      if (pathArr.length < 3) {
        Notify({ type: "warning", message: "已经是列表中第一位" });
      } else {
        let subTabName = pathArr[2].replace("sub_", "");
        let subInitData = this.data[pathArr[1]].initData[subTabName] || {};
        var obj = JSON.parse(JSON.stringify(subInitData));
        for (var key in obj) {
          obj[key] = "";
        }
        this.data[pathArr[1]][pathArr[2]].push(obj);
      }
    },
    addSubTableByName(subTableName) {
      for (let boAlias in this.data) {
        let subInitData = this.data[boAlias].initData[subTableName] || {};
        if (
          this.data[boAlias]["sub_" + subTableName] &&
          this.data[boAlias]["sub_" + subTableName].length < 1
        ) {
          this.data[boAlias]["sub_" + subTableName].push(
            JSON.parse(JSON.stringify(subInitData))
          );
        }
      }
    },
    deleteRow(subTablePath, item) {
      let pathArr = subTablePath.split(".");
      if (pathArr.length < 2) {
        Notify({ type: "warning", message: "子表路径有误" });
      } else {
        let subTabName = pathArr[1].replace("sub_", "");
        if (
          this.data[pathArr[0]][pathArr[1]].length == 1 &&
          this.permission.table[subTabName].required
        ) {
          Notify({ type: "warning", message: "子表必填一条记录" });
          return;
        }
        this.data[pathArr[0]][pathArr[1]].remove(item);
      }
    },
    //子表下移
    down(index, data) {
      if (index === data.length - 1) {
        Notify({ type: "warning", message: "已经是列表中最后一位" });
      } else {
        this.isTransition = true;
        let i = data[index + 1];
        Vue.set(data, index + 1, data[index]);
        Vue.set(data, index, i);
      }
    },
    //点击分页校验按钮触发事件
    nextStepClick(isCheck, index, way) {
      let childrens = this.$refs.onlineForm.$children[0].$refs;
      let nextIndex = way == "back" ? index - 1 : index + 1;
      //进入下一个页签并且需要校验当前页签。则进行校验
      if (way == "next" && isCheck == "y") {
        this.$validator.validateAll("custom-form").then(result => {
          let curTabHasError = false;
          if (!result) {
            let curEl = childrens["next_step_check_" + index].$el;
            this.$validator.errors.items.forEach(item => {
              if (curEl.contains(document.getElementsByName(item.field)[0])) {
                curTabHasError = true;
                return;
              }
            });
          }
          if (result || !curTabHasError) {
            childrens.el_table_check.currentName = nextIndex + "";
            var childrensArray = Object.getOwnPropertyNames(childrens);
            childrensArray.remove("collapse");
            if (index == childrensArray.length - 3 && way == "next") {
              this.$root.$emit("startFlowBtnChange", true);
            }
          }
        });
      } else {
        childrens.el_table_check.currentName = nextIndex + "";
        var childrensArray = Object.getOwnPropertyNames(childrens);
        childrensArray.remove("collapse");
        if (index == childrensArray.length - 3 && way == "next") {
          this.$root.$emit("startFlowBtnChange", true);
        }
      }
    }
  },
  components: {
    EipInput,
    EipTextarea,
    EipRadio,
    EipCheckbox,
    EipAttachment,
    EipSelect,
    EipTreeselect,
    EipSwitch,
    EipDic,
    EipCollapse,
    EipPagination,
    EipPaginationLayout,
    EipPaginationSteps,
    EipRealtimeInput,
    EipRealtimeTextarea,
    EipStep,
    EipAutocomplete,
    EipFont,
    EipImg,
    EipDate,
    EipRelFlow,
    EipFlowAttachments,
    EipUserSelector,
    EipDemensionSelector,
    EipJobSelector,
    EipOrgSelector,
    EipPostSelector,
    EipRoleSelector,
    EipDjsSelector,
    EipButton,
    EipCascader,
    EipDialog,
    VRuntimeTemplate,
    Notify,
    EipSubDialog,
    EipShopSelector,
    EipShopRectification,
    OpAttachment,
    EipRecordInstanceSelector,
    EipYDLArticleSelector,
    EipTaskStatusSelector,
    EipOrderListSelector,
    EipProjectLogSelector,
    EipImgViewSelector,
    EipAreaSelector,
  },
};
</script>
<style lang="scss">
.right-dialog .dialog-footer {
  position: absolute;
  bottom: 5px !important;
  left: 0;
  right: 0;
  text-align: center;
}
.el-main {
  display: block;
  -webkit-box-flex: 1;
  -ms-flex: 1;
  flex: 1;
  -ms-flex-preferred-size: auto;
  flex-basis: auto;
  overflow: auto;
  -webkit-box-sizing: border-box;
  box-sizing: border-box;
  padding: 0px !important;
}
.el-button--mini,
.el-button--mini.is-round {
  padding: 7px 10px;
}
.transition {
  outline: 1px dotted #85a5ff;
  outline-width: 2px;
  outline-offset: -1px;
}
.el-tabs--border-card {
  border: 1px solid #ebeef5;
  -webkit-box-shadow: none;
  box-shadow: none;
}

.tabcheck_btn {
  text-align: right;
  padding-top: 20px;
}
.collapsetitle {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
  height: 15px;
}
.el-tooltip__popper {
  max-width: 70vw !important;
}
.el-tooltip__popper p {
  width: unset !important;
  color: #fff !important;
  span {
    color: #fff !important;
  }
}
</style>
<style lang="scss" scoped>
::v-deep .el-row {
  padding: 0 10px 0 5px;
}
::v-deep .el-form-item__content .el-date-editor.el-input {
  width: 100%;
}
::v-deep .el-tooltip__popper {
  width: calc(100% - 50px);
}
::v-deep .el-scrollbar {
  > .el-scrollbar__bar {
    opacity: 1 !important;
  }
}
::v-deep .el-row .el-form-item {
  padding: 5px 10px !important;
  //border-bottom: 1px solid #eee;
}
::v-deep .el-row:last-child {
  border: none;
}
::v-deep .el-form-item {
  margin: unset !important;
}
::v-deep .el-form-item__label {
  text-align: left;
}
::v-deep .el-form-item__content {
  text-align: right;
}
//.el-input__inner, .el-textarea__inner {
//  border: none;
//}
::v-deep .el-form-item__error {
  display: none;
}
::v-deep .el-input-group__append {
  border-left: 1px solid #dcdfe6;
}
::v-deep .el-collapse-item__header {
  font-size: 14px;
  color: #000;
  font-weight: bold;
}
::v-deep .el-date-picker {
  top: 50px !important;
}
::v-deep .el-input.is-disabled .el-input__inner {
  color: #333 !important;
  opacity: 1 !important;
}
</style>
