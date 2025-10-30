<template>
  <div name="online-form" v-form>
    <v-runtime-template
      ref="onlineForm"
      class="online-form-wrap "
      :template="html"
    />
  </div>
</template>
<script>
import EipInput from "@/components/eipControl/EipInput.vue";
import EipCheckbox from "@/components/eipControl/EipCheckbox.vue";
import EipSelect from "@/components/eipControl/EipSelect.vue";
import EipRadio from "@/components/eipControl/EipRadio.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import EipDemensionSelector from "@/components/eipControl/selector/EipDemensionSelector.vue";
// import EipDjsSelector from "@/components/eipControl/selector/EipDjsSelector.vue";
const EipDjsSelector = () =>
  import("@/components/eipControl/selector/EipDjsSelector.vue");
import EipJobSelector from "@/components/eipControl/selector/EipJobSelector.vue";
import EipOrgSelector from "@/components/eipControl/selector/EipOrgSelector.vue";
import EipPostSelector from "@/components/eipControl/selector/EipPostSelector.vue";
import EipRoleSelector from "@/components/eipControl/selector/EipRoleSelector.vue";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector.vue";
import EipShopSelector from "@/components/eipControl/selector/EipShopSelector.vue";
import EipShopRectification from "@/components/eipControl/selector/EipShopRectification.vue";
import EipTableSelector from "@/components/eipControl/selector/EipTableSelector.vue";
import EipInstanceSelector from "@/components/eipControl/selector/EipInstanceSelector.vue";
import EipRecordInstanceSelector from "@/components/eipControl/selector/EipRecordInstanceSelector.vue";
import EipTextarea from "@/components/eipControl/EipTextarea.vue";
import EipFont from "@/components/eipControl/EipFont.vue";
import EipDialog from "@/components/eipControl/EipDialog.vue";
import EipAutocomplete from "@/components/eipControl/EipAutocomplete.vue";
import EipCascader from "@/components/eipControl/EipCascader.vue";
import EipTreeselect from "@/components/eipControl/EipTreeselect.vue";
import EipButton from "@/components/eipControl/EipButton.vue";
import EipDate from "@/components/eipControl/EipDate.vue";
import EipImg from "@/components/eipControl/EipImg.vue";
import EipSwitch from "@/components/eipControl/EipSwitch.vue";

import HtFile from "@/components/control/HtFile.vue";
import VRuntimeTemplate from "v-runtime-template";
import HtGangedSelect from "@/components/control/HtGangedSelect.vue";
import EipRelFlow from "@/components/eipControl/EipRelFlow.vue";
import EipFlowAttachments from "@/components/eipControl/EipFlowAttachments.vue";
import EipSubDialog from "@/components/eipControl/EipSubDialog.vue";
import HtLabel from "@/components/control/HtLabel.vue";
import HtDigital from "@/components/control/HtDigital.vue";
import HtCurrency from "@/components/control/HtCurrency.vue";
import EipRealtimeInput from "@/components/eipControl/EipRealtimeInput.vue";
import EipRealtimeTextarea from "@/components/eipControl/EipRealtimeTextarea.vue";
import EipStep from "@/components/eipControl/EipStep.vue";
import HtInputAutocomplete from "@/components/control/HtInputAutocomplete.vue";
import HtTreeselect from "@/components/control/HtTreeselect.vue";
import HtCascader from "@/components/control/HtCascader.vue";
import HtTree from "@/components/control/HtTree.vue";

import EipAttachment from "@/components/eipControl/EipAttachment.vue";
import OpAttachment from "@/components/eipControl/EipAttachment.vue";
import EipDic from "@/components/eipControl/EipDic.vue";
import EipPaginationLayout from "@/components/eipControl/EipPaginationLayout.vue";
import EipPagination from "@/components/eipControl/EipPagination.vue";
import EipCollapse from "@/components/eipControl/EipCollapse.vue";
import EipPaginationSteps from "@/components/eipControl/EipPaginationSteps.vue";
import EipShowroomSelector from "@/components/eipControl/selector/EipShowroomSelector.vue";
import EipYDLArticleSelector from "@/components/eipControl/selector/EipYDLArticleSelector.vue";
import EipTaskStatusSelector from "@/components/eipControl/selector/EipTaskStatusSelector.vue";
import EipOrderListSelector from "@/components/eipControl/selector/EipOrderListSelector.vue";
import EipProjectLogSelector from "@/components/eipControl/selector/EipProjectLogSelector.vue";
import EipImgViewSelector from "@/components/eipControl/selector/EipImgViewSelector.vue";
import EipAreaSelector from "@/components/eipControl/selector/EipAreaSelector.vue";

import Vue from "vue";
Vue.component(EipDialog.name, EipDialog);
export default {
  name: "online-form",
  props: [
    "html",
    "data",
    "permission",
    "isView",
    "nodeId",
    "nodeName",
    "collapseOpen"
  ],
  // watch: {
  //   data(val) {
  //     console.log(val);
  //   }
  // },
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
    this.handleResize();
    window.addEventListener("resize", this.handleResize);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.handleResize);
  },
  //改v-runtime-template.es.js的源码，或者改v-runtime-template的版本改成1.5.2
  methods: {
    // 监听页面宽度，如果小于800px，则将所有formItemList增加一个class: small-view
    handleResize() {
      console.log("handleResize");
      if (!document) return;
      // 找出所有el-form-item ht-form-item el-form-item--small  ht-form-item-colon的元素
      const formItemList = document.querySelectorAll(
        ".el-form-item, .ht-form-item, .el-form-item--small, .ht-form-item-colon"
      );
      // 如果页面宽度小于800px，则将所有formItemList增加一个class: small-view
      // 这里的判断可能要拿当前onlineForm的宽度来判断
      const onlineForm = document.querySelector(".online-form-wrap");
      if (onlineForm.offsetWidth < 800) {
        for (const formItem of formItemList) {
          // 找到formItem的父元素，然后将父元素的el-col-12删除，替换成el-col-24
          const parent = formItem.parentElement;
          // parent.classList.remove("el-col-12");
          parent.classList.add("el-col-24");
        }
      } else {
        for (const formItem of formItemList) {
          const parent = formItem.parentElement;
          parent.classList.remove("el-col-24");
          // parent.classList.add("el-col-12");
        }
      }
    },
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
        this.$notify.error({
          title: this.$t("common.errTip"),
          dangerouslyUseHTMLString: true,
          message: msg
        });
        reject();
      }
    },
    //子表上移
    up(index, data) {
      if (index === 0) {
        this.$message({
          message: "已经是列表中第一位",
          type: "warning"
        });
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
        this.$message({
          message: "子表路径有误",
          type: "warning"
        });
      } else {
        let subTabName = pathArr[2].replace("sub_", "");
        let subInitData = this.data[pathArr[1]].initData[subTabName] || {};
        this.data[pathArr[1]][pathArr[2]].push(
          JSON.parse(JSON.stringify(subInitData))
        );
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
        this.$message({
          message: "子表路径有误",
          type: "warning"
        });
      } else {
        let subTabName = pathArr[1].replace("sub_", "");
        if (
          this.data[pathArr[0]][pathArr[1]].length == 1 &&
          this.permission.table[subTabName].required
        ) {
          this.$message({
            message: "子表必填一条记录",
            type: "warning"
          });
          return;
        }
        this.data[pathArr[0]][pathArr[1]].remove(item);
      }
    },
    //子表下移
    down(index, data) {
      if (index === data.length - 1) {
        this.$message({
          message: "已经是列表中最后一位",
          type: "warning"
        });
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
    EipPagination,
    EipPaginationLayout,
    EipInput,
    EipCheckbox,
    EipSelect,
    EipUserSelector,
    EipDemensionSelector,
    EipDjsSelector,
    EipJobSelector,
    EipOrgSelector,
    EipPostSelector,
    EipRoleSelector,
    EipUserAllSelector,
    EipShopSelector,
    EipShopRectification,
    EipInstanceSelector,
    EipRecordInstanceSelector,
    EipRadio,
    EipTextarea,
    EipFont,
    EipDialog,
    EipButton,
    EipDate,
    EipImg,
    EipSwitch,
    HtFile,
    VRuntimeTemplate,
    EipTableSelector,
    HtGangedSelect,
    EipRelFlow,
    EipFlowAttachments,
    EipSubDialog,
    HtLabel,
    HtDigital,
    HtCurrency,
    EipRealtimeInput,
    EipRealtimeTextarea,
    EipStep,
    HtInputAutocomplete,
    HtTreeselect,
    HtCascader,
    HtTree,
    EipAttachment,
    OpAttachment,
    EipDic,
    EipAutocomplete,
    EipCascader,
    EipTreeselect,
    EipCollapse,
    EipPaginationSteps,
    EipShowroomSelector,
    EipOrderListSelector,
    EipProjectLogSelector,
    EipTaskStatusSelector,
    EipImgViewSelector,
    EipYDLArticleSelector,
    EipAreaSelector
  }
};
</script>
<style lang="scss">
.small-view {
  width: 100% !important;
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
.el-tooltip__popper p {
  width: unset !important;
  color: #fff !important;
  span {
    color: #fff !important;
  }
}
</style>
