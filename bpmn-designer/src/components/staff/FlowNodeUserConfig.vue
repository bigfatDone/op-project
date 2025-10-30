<template>
  <div style="margin: 10px 30px 10px">
    <div class="form-title" >
      <div class="form-title__text">{{ title }}</div>
      <el-button style="padding: 6px 8px;margin: 0 5px;" icon="el-icon-plus" @click="setNodeUser('-1')" :disabled="!isEditor"></el-button>
      <div class="form-title__warning" >默认取第1组作为审批人；若第1 组取不到人，则取第2组，以此类推。</div>
    </div>
    <div
      class="flow-config__alert-danger flow-config__alert"
      style="padding: 0 10px; margin-top: 10px"
      v-if="!nodeUsers || nodeUsers.length === 0"
    >
      尚未配置节点人员，请添加人员设置
    </div>
<!--    <div class="flow-config__alert-danger flow-config__alert" v-else>默认取第1组作为审批人；若第1 组取不到人，则取第2组，以此类推。</div>-->
    <div v-for="(nodeCondition, $index) in nodeUsers" :key="$index" class="flow-config__alert" style="display: block;margin-bottom: 0;">
      <div class="flow-config__alert">
        <div style="float: left; margin-left: 10px; font-size: 13px">
          {{ nodeCondition.description }}
        </div>
        <div style="float: right !important">
          <el-button icon="el-icon-edit" @click="setNodeUser($index)" :disabled="!isEditor"></el-button>
          <el-button icon="el-icon-arrow-up" @click="ArrayTool(nodeUsers, $index, 'up')" :disabled="!isEditor"></el-button>
          <el-button icon="el-icon-arrow-down" @click="ArrayTool(nodeUsers, $index)" :disabled="!isEditor"></el-button>
          <el-button icon="el-icon-delete" @click="nodeUsers.remove(nodeUsers[$index])" :disabled="!isEditor" v-if="isCanScript"></el-button>
        </div>
      </div>
      <div class="flow-config__alert-remark">
        <div style="width: 70px;">备注描述：</div>
        <el-input v-model="nodeCondition.remark" style="width: 80%;" placeholder="请输入备注描述" type="textarea" autosize clearable  :disabled="isAssp"></el-input>
      </div>
    </div>
    <FlowNodeUserCondition
      :elementId="elementId"
      userType="user"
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
  props: ['defId', 'title', 'bpmnId', 'id', 'type', 'isCanScript', 'isAssp'],
  components: { FlowNodeUserCondition },
  mixins: [bpmnInject],
  data() {
    return {
      currentNodeConfig: null,
      nodeUsers: [],
      curSetIndex: '-1',
      configData: null,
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
      handler(newValue, oldValue) {
        if (newValue && newValue.length) {
          this.getRemarkDefault(newValue)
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
        // this.bpmnElement = window.bpmnInstances.bpmnElement;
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
      // TODO 是否可编辑
      this.isEditor = window.bpmnInstances.isEditor;
      // 当前节点配置
      this.currentNodeConfig = this.getNodeConfigByElementId(this.elementId) || false;
      if (
        !this.defConfigData
        || !this.currentNodeConfig
        || !this.currentNodeConfig.user
      ) {
        this.nodeUsers = [];
      } else {
        this.nodeUsers = (this.currentNodeConfig.user
            && this.currentNodeConfig.user.assignee)
          || [];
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
      if (!this.currentNodeConfig.user) {
        this.currentNodeConfig.user = {};
      }
      if (!this.currentNodeConfig.user.assignee) {
        this.currentNodeConfig.user.assignee = [];
      }
      this.currentNodeConfig.user = { [key]: value };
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
        this.$forceUpdate();
        // this.updateElementTask('assignee', this.nodeUsers);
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
    hasScript(node) {
      const calc = node.calcs.find((_c) => _c.pluginType === 'hrScript');
      if (calc && !this.isCanScript) {
        return false;
      }
      return true;
    },
    getRemarkDefault(nodeUsers) {
      if (nodeUsers && nodeUsers.length) {
        nodeUsers.forEach((user) => {
          if (user.remark === null || user.remark === undefined) {
            user.remark = '';
          }
        })
      }
    }
  },
};
</script>

<style lang="scss" scoped>
.form-title{
  display: flex;
  align-items: center;
  &__text{
    width: 120px;
  }
  &__warning{
    font-size: 10px;
    line-height: 14px;
    color: #a94442;
    background-color: #f5f5f5;
    padding: 3px;
    text-align: left;
  }
}
</style>
<style lang="scss">
.flow-config__alert {
  color: #a94442;
  background-color: #f5f5f5;
  margin-bottom: 5px;
  border: 1px solid transparent;
  border-radius: 4px;
  display: inline-block;
  width: 100%;
  padding: 0 10px;
  margin-top: 10px;
  font-size: 13px !important;
  .el-button {
    padding: 6px 8px;
    margin-left: 0px;
    margin-right: 5px;
  }
  &-danger {
     color: #a94442;
     background-color: #f2dede;
     border-color: #ebccd1;
  }
  &-remark {
    display: flex;
    margin-bottom: 5px;
    padding: 0 10px;
  }
}
</style>
