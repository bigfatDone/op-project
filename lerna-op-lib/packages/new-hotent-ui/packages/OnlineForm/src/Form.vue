<template>
  <div>
    <el-skeleton v-if="loadStatus == 0" :rows="6" animated />
    <ht-runtime-template
      v-else-if="loadStatus > 0"
      :name="formName"
      :data="data"
      :permission="permission"
      :is-view="isView"
      :is-print="isPrint"
      :mobile-mode="mobileMode"
      :form-key="formKey"
      class="online-form-wrap form-table__wrap"
      :init-fill-data="initFillData"
      @load-fail="handleLoadFail"
      @load-success="handleLoadSuccess"
    />
    <div v-else class="loaded-fail__div">
      表单加载失败,可能是表单配置发生了变化,请联系管理员...
    </div>
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import onlineHottable from '../../../src/mixins/onlineHottable.js'
import onlineSubtable from '../../../src/mixins/onlineSubtable.js'
import regionValidator from '../../../src/mixins/regionValidator.js'
import emitter from '../../../src/mixins/emitter.js'

import Vue from 'vue'
export default {
  name: 'HtOnlineForm',
  componentName: 'HtOnlineForm',
  mixins: [regionValidator, emitter],
  props: {
    html: String,
    data: Object,
    permission: Object,
    initFillData: {
      type: Boolean,
      default: false,
    },
    isView: {
      type: Boolean,
      default: false,
    },
    isPrint: {
      type: Boolean,
      default: false,
    },
    isLook: {
      type: Boolean,
      default: false,
    },
    mobileMode: {
      type: Boolean,
      default: false,
    },
    flowKey: String,
    formId: String,
    formKey: String,
  },
  data() {
    return {
      formName: `onlineForm_${utils.getName()}`,
      loadStatus: 0,
      subBackfill: new Map(),
      hotTableFillback: String,
      scopeName: `form-${utils.getName()}`,
      getDataPromiseResolve: null,
      getDataPromiseReject: null,
    }
  },
  watch: {
    html: {
      handler: function(newVal) {
        if (newVal) {
          this.init()
        }
      },
      immediate: true,
    },
  },
  created() {
    this.$on('global-validate-result', result => {
      if (result) {
        this.getDataPromiseResolve(this.data)
      } else {
        this.getDataPromiseReject()
      }
    })
  },
  methods: {
    handleLoadSuccess(res) {
      this.loadStatus = 1
      this.$emit('load-success', res)
    },
    handleLoadFail() {
      this.loadStatus = -1
    },
    getData(validate) {
      return new Promise((resolve, reject) => {
        this.getDataPromiseResolve = resolve
        this.getDataPromiseReject = reject
        if (!validate) {
          resolve(this.data)
        } else {
          // 执行校验逻辑
          this.validateRegion(`[name='${this.formName}']`).then(errorItems => {
            if (errorItems.length > 0) {
              reject(errorItems)
            } else {
              this.broadcast('HtGlobalValidate', 'global-validate')
            }
          })
        }
      })
    },
    init() {
      this.loadStatus = 1
      Vue.component('ht-runtime-template', {
        componentName: 'HtRuntimeTemplate',
        mixins: [onlineHottable, onlineSubtable],
        props: {
          html: String,
          data: Object,
          permission: Object,
          initFillData: {
            type: Boolean,
            default: false,
          },
          isView: {
            type: Boolean,
            default: false,
          },
          isPrint: {
            type: Boolean,
            default: false,
          },
          formKey: String,
          mobileMode: {
            type: Boolean,
            default: false,
          },
        },
        template: this.html,
      })
    },
  },
}
</script>
<style lang="scss">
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
.loaded-fail__div {
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  color: #f56c6c;
}
.main-table {
  border-collapse: separate;
  margin-bottom: 20px;
  tr > td {
    &:empty {
      border: none !important;
    }
  }
}
@media print {
  .printHide {
    display: none;
  }
  .main-field {
    line-height: 1.5 !important;
  }
  .el-main {
    padding: 0px !important;
  }
  .sub-table-header ::v-deep th {
    min-width: 110px !important;
  }
  colgroup {
    display: none !important;
  }
  .el-table__header {
    width: 100% !important;
  }
  .el-table__body {
    width: 100% !important;
  }
  .el-table_1_column_1 {
    width: 60px !important;
  }
  .el-table_1_column_3 {
    width: 100px !important;
  }
  .el-table_1_column_4 {
    width: 100px !important;
  }
  .el-table_1_column_5 {
    display: none !important;
  }
  .gutter {
    display: none !important;
  }
  .form-table {
    border: 1px solid rgb(238, 235, 235) !important;
  }
  .form-table > tbody > tr > th,
  .form-table > tbody > tr > td,
  .form-table > tfoot > tr > td,
  .form-table > thead > tr > th {
    border: 1px solid rgb(238, 235, 235) !important;
  }
  .el-table__header {
    border: 1px solid rgb(238, 235, 235) !important;
  }
  .el-table__header > tbody > tr > th,
  .el-table__header > tbody > tr > td,
  .el-table__header > tfoot > tr > td,
  .el-table__header > thead > tr > th {
    border: 1px solid rgb(238, 235, 235) !important;
  }
  .el-table__body > tbody > tr > th,
  .el-table__body > tbody > tr > td,
  .el-table__body > tfoot > tr > td,
  .el-table__body > thead > tr > th {
    border: 1px solid rgb(238, 235, 235) !important;
  }
  .el-table th.is-leaf,
  .el-table td {
    border-bottom: 1px solid rgb(238, 235, 235) !important;
  }
}
.main-title {
  word-break: break-all;
  text-align: right;
  font-weight: 100;
  color: #545252;
  font-size: 12px;
  padding: 0px 10px !important;
  font-weight: bold;
  line-height: 28px;
}
.main-field {
  padding: 10px;
  line-height: 0;
  .unit {
    display: inline-block;
  }
}
.online-form-wrap {
  [name='online-form'] .el-date-editor.el-input,
  .el-date-editor.el-input__inner {
    width: 100%;
  }
  .el-input {
    width: 100% !important;
  }
  .amap-page-container {
    .amap-toolbar,
    .amap-geolocation-con,
    .amap-scalecontrol,
    .amap-logo,
    .amap-copyright {
      z-index: 1 !important;
    }
  }
}
.el-tooltip__popper {
  p {
    width: 300px;
  }
}
.xh_table tfoot td:empty {
  padding: 0 !important;
  border: none !important;
}
.online-form-wrap {
  .table_layout_wrap,
  .xh_table,
  .grandson_table_wrap {
    overflow: auto;
  }
}
.inputs {
  .file-list__wrap {
    padding-left: 0;
    .file-item {
      .file-icon,
      .file-close__icon {
        padding-top: 11px;
      }
    }
  }
}
.form-table__wrap {
  .form-table > thead > tr > th:last-child {
    min-width: 90px !important;
  }
}
.inputs {
  .edui-default .edui-editor {
    border: none;
  }
}
</style>
