<template>
  <div style="padding-top: 10px" class="template-preview-container">
    <span v-if="html">
      <div v-if="showDateView" class="data_view">
        <h3
          style="padding-left: 20px; font-size: 14px"
          class="data_view__title"
        >
          {{ templateInfo.name }}
        </h3>
        <ht-dataview-runtime-template
          :key="refreshTime"
          :template-key="templateKey"
          :html="html"
          :template-info="templateInfo"
          :single="single"
          :task-type="taskType"
          :is-join-flow="isJoinFlow"
          :def-key="defKey"
          :data-view="dataView"
          class="data-preview-wrap"
          :parameterq-querys="parameterqQuerys"
        />
      </div>
    </span>
    <div v-if="loadedFail" class="loaded-fail__div">报表不存在...</div>
  </div>
</template>
<script>
import Vue from 'vue'
import templatePreviewMixin from '../../../src/mixins/templatePreview.js'
export default {
  name: 'HtTemplatePreview',
  props: {
    templateKey: { type: String, required: true },
    parameterqQuerys: String,
    single: String,
    taskType: {
      type: String,
      default: '',
    },
    defKey: String,
    dataView: Object,
    isJoinFlow: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      html: '',
      templateInfo: {},
      loadedFail: false,
      refreshTime: new Date().getTime(),
      showDateView: true,
    }
  },
  watch: {
    templateKey: function(newVal) {
      if (newVal) {
        this.init()
      }
    },
  },
  created() {
    this.init()
  },
  methods: {
    // 根据当前formKey初始化
    init() {
      let _me = this
      this.$requestConfig
        .getBpmDataTemplateInfo({
          templateKey: this.templateKey,
        })
        .then(result => {
          if (result.state) {
            _me.templateInfo = result.value
            this.getTemplateDataListForm()
          } else {
            this.$message.error(result.message)
          }
        })
    },
    getTemplateDataListForm() {
      this.$requestConfig
        .getTemplateDataListForm(this.templateKey)
        .then(result => {
          if (result.state) {
            this.html = result.value
            this.customInit()
          } else {
            this.loadedFail = true
            this.$message.error(result.message || '获取表单列表模板html失败')
          }
        })
    },
    customInit() {
      Vue.component('ht-dataview-runtime-template', {
        mixins: [templatePreviewMixin],
        props: {
          templateInfo: {
            type: Object,
          },
          single: String,
        },
        data() {
          return {}
        },
        template: this.html,
      })
    },
  },
}
</script>
<style lang="scss" scoped>
>>> th.todo-header-row {
  background-color: #fafafa;
  font-size: 13px;
}

>>> tr.todo-row {
  font-size: 13px;
}

.el-container {
  background-color: #fff;
}

.el-row {
  margin-bottom: 20px;
}

.el-header {
  border-bottom: 1.5px solid #ededed;
}

.i {
  margin-right: 4px;
}

.todo-subject {
  cursor: pointer;
}

>>> .el-dialog__body {
  padding: 15px 10px;
}

>>> .el-checkbox {
  margin-left: 15px;
}

>>> .el-radio {
  margin-left: 15px;
}

>>> .el-button {
  margin-left: 0px;
}
.loaded-fail__div {
  text-align: center;
  font-size: 14px;
  font-weight: bold;
  color: #f56c6c;
}
.data-preview-wrap
  ::v-deep
  .dropdown-upload__btn
  > .el-button-group
  > button:first-child {
  margin: 0;
  padding: 0;
}
</style>
