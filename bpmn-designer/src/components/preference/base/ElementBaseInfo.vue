<template>
  <el-form style="padding: 10px 10px 0 0" size="mini" @submit.native.prevent>
    <el-form-item label-width="90px" label="节点ID">
      <el-input v-model="elementBaseInfo.id" disabled clearable @change="updateBaseInfo('id')" />
    </el-form-item>
    <el-form-item  label-width="90px" label="节点名称">
      <el-input v-model="elementBaseInfo.name" clearable @change="updateBaseInfo('name')" :disabled="!isEditor || !modeling" />
    </el-form-item>
    <el-form-item  label-width="90px" label="节点别名">
      <el-input v-model="aliasName" clearable @change="updateAliasName()" :disabled="!isEditor || !aliasNameEditable" />
    </el-form-item>
    <!--流程的基础属性-->
    <template v-if="elementBaseInfo.$type === 'bpmn:Process'">
    </template>
  </el-form>
</template>
<script>
import bpmnInject from '@/components/mixins/bpmnInject';

export default {
  name: 'ElementBaseInfo',
  mixins: [bpmnInject],
  props: {
    businessObject: Object,
    type: String,
    id: String,
    aliasNameEditable: {
      type: Boolean,
      default: true,
    },
  },
  data() {
    return {
      elementBaseInfo: {},
      isEditor: true,
      elementId: null,
      aliasName: null
    };
  },
  watch: {
    businessObject: {
      immediate: true,
      handler(val) {
        if (val) {
          // this.resetBaseInfo(val);
        }
      },
    },
    id: {
      immediate: true,
      handler(val) {
        if (val && val.length) {
          this.elementId = val;
          this.resetBaseInfo()
        }
      },
    },
  },
  computed: {
    modeling() {
      return window?.bpmnInstances?.modeling || false;
    },
  },
  methods: {
    resetBaseInfo(val) {
      this.bpmnElement = window?.bpmnInstances?.bpmnElement;
      this.isEditor = window?.bpmnInstances?.isEditor || true;
      this.elementBaseInfo = JSON.parse(JSON.stringify(this.businessObject));
      if (this.elementBaseInfo && this.elementBaseInfo.id) {
        this.aliasName = this.defConfigData?.[this.elementBaseInfo.id]?.aliasName || null;
      }
      this.$forceUpdate();
    },
    updateBaseInfo(key) {
      const attrObj = Object.create(null);
      attrObj[key] = this.elementBaseInfo[key];
      if (key === 'id') {
        window.bpmnInstances.modeling.updateProperties(this.bpmnElement, {
          id: this.elementBaseInfo[key],
          di: { id: `${this.elementBaseInfo[key]}_di` },
        });
      } else {
        window.bpmnInstances.modeling.updateProperties(this.bpmnElement, attrObj);
      }
    },
    updateAliasName() {
      if (!this.defConfigData[this.elementBaseInfo.id]) {
        this.defConfigData[this.elementBaseInfo.id] = {}
      }
      this.defConfigData[this.elementBaseInfo.id].aliasName = this.aliasName
    }
  },
  beforeDestroy() {
    this.bpmnElement = null;
  },
};
</script>
