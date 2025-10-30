<template>
  <div style="margin: 0 30px 10px">
    <label class="el-form-item__label"
      >{{ title }}
      <el-button style="padding: 6px 8px" icon="el-icon-plus" @click="setNodeUser('-1')" :disabled="!isEditor"></el-button>
    </label>
    <div
      class="alert-danger alert"
      style="padding: 0 10px; margin-top: 10px"
      v-if="!nodeUsers || nodeUsers.length === 0"
    >
      尚未配置节点传阅人员，请添加人员设置
    </div>
    <div v-for="(nodeCondition, $index) in nodeUsers" :key="$index" class="alert">
      <div style="float: left; margin-left: 10px; font-size: 13px">
        {{ nodeCondition.description }}
      </div>
      <div style="float: right !important">
        <el-button icon="el-icon-edit" @click="setNodeUser($index)" :disabled="!isEditor"></el-button>
        <el-button icon="el-icon-arrow-up" @click="ArrayTool(nodeUsers, $index, 'up')" :disabled="!isEditor"></el-button>
        <el-button icon="el-icon-arrow-down" @click="ArrayTool(nodeUsers, $index)" :disabled="!isEditor"></el-button>
        <el-button icon="el-icon-delete" @click="nodeUsers.remove(nodeUsers[$index])" :disabled="!isEditor"></el-button>
      </div>
    </div>
    <FlowNodeUserCondition
      userType="toReadUser"
      :elementId="elementId"
      @nodeUserConditionConfirm="nodeUserConditionConfirm"
      :is-can-script="isCanScript"
      ref="flowNodeUserCondition"
    />
  </div>
</template>

<script>
import bpmnInject from '@/components/mixins/bpmnInject';
import FlowNodeUserCondition from './FlowNodeUserCondition';

export default {
  props: ['defId', 'title', 'bpmnId', 'id', 'type', 'isCanScript'],
  components: { FlowNodeUserCondition },
  mixins: [bpmnInject],
  data() {
    return {
      nodeUsers: [],
      curSetIndex: '-1',
      configData: null,
      currentNodeConfig: null,
      elementId: '',
      isEditor: true,
      defaultTaskForm: {
        assignee: '',
        candidateUsers: [],
        candidateGroups: [],
        dueDate: '',
        followUpDate: '',
        priority: '',
      },
    };
  },
  watch: {
    nodeUsers: {
      handler(newValue) {
        if (newValue && newValue.length) {
          this.updateElementTask('assignee', newValue);
        }
      },
      deep: true,
    },
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.bpmnElement = window.bpmnInstances.bpmnElement;
          this.resetTaskForm();
        }
      },
    },
    bpmnId: {
      handler(val) {
        if (val && val.length) {
          this.resetTaskForm();
        }
      },
      deep: true,
    },
  },
  methods: {
    resetTaskForm() {
      if (!this.defConfigData) return;
      this.currentNodeConfig = this.getNodeConfigByElementId(this.elementId) || false;
      if (!this.currentNodeConfig || !this.currentNodeConfig.toReadUser || !this.currentNodeConfig.toReadUser) {
        this.nodeUsers = [];
      } else {
        this.nodeUsers = (this.currentNodeConfig.toReadUser && this.currentNodeConfig.toReadUser.assignee) || [];
      }
      this.$forceUpdate();
    },
    updateElementTask(key, value) {
      const taskAttr = Object.create(null);
      if (value && value.length) {
        if (key === 'candidateUsers' || key === 'candidateGroups') {
          taskAttr[key] = value.length ? value.join() : null;
        } else {
          // TODO 填充到模型
          taskAttr[key] = value[0].calcs[0].account || value[0].calcs[0].pluginType;
        }
      }
      if (!this.currentNodeConfig) {
        this.currentNodeConfig = this.defConfigData[this.elementId] = {};
      }
      this.currentNodeConfig.toReadUser = { [key]: value };
      // 更新处理人到xml图形上
      // window.bpmnInstances.modeling &&
      //   window.bpmnInstances.modeling.updateProperties(this.bpmnElement, taskAttr);
    },
    dialogCancel() {},
    nodeUserConditionConfirm(res) {
      if (res.calcs) {
        if (this.curSetIndex !== '-1') {
          this.nodeUsers.splice(this.curSetIndex, 1, res);
        } else {
          this.nodeUsers.push(res);
        }
        this.updateElementTask('assignee', this.nodeUsers);
      }
    },
    ArrayTool(ary, idx, direct) {
      direct = direct || 'down';
      let part = ary[idx];
      if (!part || (part.constructor !== Object && part.constructor !== Array)) {
        return ary;
      }
      if (part.constructor === Object) {
        part = [part];
      }
      if (direct == 'up') {
        part.forEach((m) => {
          const index = ary.indexOf(m, 1);
          if (index > 0) {
            const t = ary[index - 1];
            ary.splice(index - 1, 1, ary[index]);
            ary.splice(index, 1, t);
          }
        });
      } else if (direct == 'down') {
        for (var i = part.length - 1, m; (m = part[i--]);) {
          const index = ary.indexOf(m, 0);
          if (index > -1 && index < ary.length - 1) {
            const t = ary[index + 1];
            ary.splice(index + 1, 1, ary[index]);
            ary.splice(index, 1, t);
          }
        }
      }
    },
    setNodeUser(index) {
      const conf = { nodeId: this.elementId };
      if (index || index === 0) {
        this.curSetIndex = index;
        if (index >= 0) {
          conf.userRule = JSON.parse(JSON.stringify(this.nodeUsers[index]));
        }
      }
      this.$refs.flowNodeUserCondition.showDialog(conf);
    },
  },
};
</script>

<style scoped>
.alert {
  color: #a94442;
  background-color: #f5f5f5;
  /*border-color: #e3e3e3;*/
  padding: 10px 0px;
  margin-bottom: 5px;
  border: 1px solid transparent;
  border-radius: 4px;
  display: inline-block;
  width: 100%;
}

.alert-danger {
  color: #a94442;
  background-color: #f2dede;
  border-color: #ebccd1;
}

.alert >>> .el-button {
  padding: 6px 8px;
  margin-left: 0px;
  margin-right: 5px;
}
</style>
