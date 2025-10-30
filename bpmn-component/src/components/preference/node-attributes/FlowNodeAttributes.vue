<template>
  <div>
    <!-- 驳回节点 -->
    <div class="form-inline">
      <el-tooltip
        class="item"
        effect="dark"
        content="不为空时只能驳回到此节点(设置的节点必须是可支持驳回的，不支持驳回的话，后台会自动过滤)"
        placement="left"
      >
        <div class="control-label left-label"><i class="el-icon-warning"></i>驳回节点:</div>
      </el-tooltip>
      <el-select
        style="width: 240px !important;"
        v-model="properties.backNode"
        multiple
        filterable
        allow-create
        default-first-option
        @change="onSelect"
        placeholder="请选择驳回节点"
      >
        <el-option v-for="item in elements" :key="item.id" :label="item.name" :value="item.id">
        </el-option>
      </el-select>
    </div>
  </div>
</template>

<script>
import { EventBus } from '@/helper/eventBus';
import merge from 'lodash/merge';
export default {
  name: 'FlowNodeAttributes',
  props: {
    id: String,
    title: String,
    type: String,
    bpmnId: String
  },
  watch: {
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.bpmnElement = window.bpmnInstances.bpmnElement;
          this.resetTaskForm();
        }
      }
    },
    bpmnId: {
      handler(val) {
        this.bpmnElement = window.bpmnInstances.bpmnElement;
        if (val && val.length) {
          this.resetTaskForm();
        }
      },
      deep: true
    }
  },
  data() {
    return {
      configData: null,
      elementId: null,
      elements: [],
      value: '', //帮助内容
      properties: {
        backNode: ''
      }
    };
  },
  methods: {
    resetTaskForm() {
      this.initElements();
      this.configData = window.bpmnInstances.configData;
      if (
        this.elementId &&
        this.configData.defConfigData &&
        this.configData.defConfigData[this.elementId]
      ) {
        this.properties = this.configData.defConfigData[this.elementId]['properties'] || {
          backNode: ''
        };
      }
    },
    onSelect() {
      this.configData.defConfigData[this.elementId] = merge(
        this.configData.defConfigData[this.elementId],
        { properties: this.properties }
      );
      EventBus.$emit('on:config-update', this.configData);
    },
    initElements() {
      const { _elements } = window.bpmnInstances.elementRegistry;
      const elements = [];
      for (const handlerElement in _elements) {
        elements.push({
          id: _elements[handlerElement].element.id,
          type: _elements[handlerElement].element.type,
          name: _elements[handlerElement].element.businessObject.name
        });
      }
      this.elements = elements.filter(item => item.type.indexOf('UserTask') != -1);
    }
  },
  mounted() {}
};
</script>

<style lang="scss" scoped>
>>> label.el-radio-horizontal {
  margin: 5px 10px 0 0;
}
>>> label.el-checkbox {
  margin: 5px 10px 0 0;
}
.ht {
  float: left;
  width: 70%;
}
.form-inline {
  float: left;
  width: 100%;
  padding: 10px 0;
}
:v-deep .el-select {
  display: inline-block;
}
:v-deep .el-select__tags {
  max-width: 180px !important;
}
.left-label {
  width: 23%;
  float: left;
}
.control-label {
  word-break: break-all;
  text-align: right;
  color: #545252;
  font-size: 12px;
  padding: 0px 10px !important;
  font-weight: bold;
  line-height: 35px;
}
div >>> .box-card {
  margin-bottom: 20px;
}

div >>> .box-card .clearfix {
  padding-top: 20px;
}

div >>> .el-collapse-item__header {
  height: 40px;
  line-height: 40px;
  font-size: 14px;
  font-weight: bold;
}

div >>> .el-button {
  padding: 7px;
  margin-right: 10px;
  margin-left: 0px !important;
}
</style>
