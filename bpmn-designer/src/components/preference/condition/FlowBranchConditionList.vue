<template>
  <div style="padding: 0 15px;">
    <label class="el-form-item__label" style="float:none">
      <el-button
        style="padding:6px 8px;float: right!important;"
        @click="setConditon"
        icon="el-icon-setting"
        :disabled="!isEditor"
        >设置条件</el-button
      >
    </label>

    <template v-for="(out, $index) in data.outcomeNodeList">
      <div  :key="$index" class="alert" v-if="!out.default">
        <div style="font-size: 13px;">
          <label class="control-label">
            目标节点:{{ out.id }}({{ out.name }})</label
          >
        </div>
        <div class="alert-danger">
          <label class="control-value">
            {{ data.conditionMap[out.id] || "【尚未设置分支条件】" }}
          </label>
        </div>
      </div>
    </template>
    <FlowBranchConditionSet
        :bpmnId="bpmnId"
        :elementId="elementId"
        :bpmnElement="bpmnElement"
        v-on="$listeners"
        @save-success="handleSaveSuccess"
        ref="flowBranchConditionSet" />
  </div>
</template>

<script>
import bpmnInject from '@/components/mixins/bpmnInject';
import FlowBranchConditionSet from './FlowBranchConditionSet.vue';
import { DefineConfig, ModelInfo } from '../../../api';

export default {
  components: { FlowBranchConditionSet },
  mixins: [bpmnInject],
  props: {
    id: String,
    title: String,
    type: String,
    bpmnId: String,
  },
  data() {
    return {
      data: {
        outcomeNodeList: null,
      },
      bpmnElement: null,
      elementId: null,
      loading: false,
      isEditor: true,
    };
  },
  watch: {
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.bpmnElement = window.bpmnInstances.bpmnElement;
          this.resetTaskForm();
          if(this.isModel) {
            this.getBrandConditionInfoByModel();
          } else {
            this.getBranchConditionInfo();
          }
        }
      },
    },
    bpmnId: {
      handler(val) {
        this.bpmnElement = window.bpmnInstances.bpmnElement;
        if (val && val.length) {
          this.resetTaskForm();
        }
      },
      deep: true,
    },
  },
  methods: {
    resetTaskForm() {
      this.isEditor = window.bpmnInstances.isEditor;
    },
    handleSaveSuccess() {
      if(this.isModel) {
        this.getBrandConditionInfoByModel();
      } else {
        this.getBranchConditionInfo();
      }
    },
    async getBranchConditionInfo() {
      const { status, data } = await this.$request()
        .get(DefineConfig.branchConditionInfo, {
          processDefId: this.flowConfigData.id,
          activityId: this.elementId,
        });
      if (status) {
        this.data = data;
      }
      this.$emit('open-collapse');
    },
    async getBrandConditionInfoByModel() {
       const { status, data } = await this.$request()
        .get(ModelInfo.brandConditionInfoFromModel, {
          id: this.flowConfigData.id,
          nodeId: this.elementId,
        });
      if (status) {
        this.data = data;
      }
      this.$emit('open-collapse');
    },
    setConditon() {
      this.$refs.flowBranchConditionSet.showDialog(this.data);
    },
  },
};
</script>

<style lang="scss" scoped>
.alert {
  background-color: #f5f5f5;
  padding: 10px 0;
  margin-bottom: 5px;
  border: 1px solid transparent;
  border-radius: 4px;
  display: inline-block;
  width: 100%;
  text-align: left;
}

.alert-danger, .control-value {
  color: #a94442;
}

.alert ::v-deep .el-button {
  padding: 6px 8px;
  margin-left: 0px;
  margin-right: 5px;
}

.control-label, .control-value {
  padding-left: 10px;
  font-weight: 600;
}
</style>
