<template>
  <div class="activities-selector">
    <el-tooltip content="批量配置指定节点的按钮配置！"
                effect="dark"
                placement="top">
      <span class="form-item__label"><i class="el-icon-warning"></i>批量操作节点:</span>
    </el-tooltip>
    <el-select
      size="medium"
      STYLE="width: calc(100% - 180px);"
      v-model="currentActivities"
      multiple
      filterable
      :disabled="disabled"
      :collapse-tags="currentActivities.length>5"
      default-first-option
      placeholder="请选择要配置的节点">
      <el-option
        v-for="item in activities"
        :key="item.id"
        :label="handleLabel(item)"
        :value="item.id">
      </el-option>
    </el-select>
    <div style="margin-left: 10px;" v-if="!disabled">
      <el-button size="medium" type="primary" @click="activitiesSelector">{{ isAllActivities$? '清空' : '全选' }}</el-button>
    </div>
  </div>
</template>

<script>
// import bpmnInject from "@/components/mixins/bpmnInject";
export default {
  name: "ActivitiesSelector",
  props: {
    isAllActivities: {
      type: Boolean,
      default: false
    },
    disabled: {
      type: Boolean,
      default: false
    },
    defConfigData: {
      type: Object,
      default: () => {}
    }
  },
  // mixins: [bpmnInject],
  data() {
    return {
      currentActivities: [],
      isAllActivities$: false
    }
  },
  mounted() {
    this.isAllActivities$ = this.isAllActivities
  },
  watch: {
    currentActivities: {
      deep: true,
      handler: function (val) {
        if (val.length === this.activities.length) {
          this.isAllActivities$ = true;
        }
        this.$emit('on-selector', this.currentActivities);
      }
    },
  },
  computed: {
    activities: {
      get: function () {
        const _elements = window.bpmnInstances.elementRegistry._elements;
        const _elementsArray = []
        for (const elementsKey in _elements) {
          if (elementsKey.indexOf('Activity_')!==-1) {
            _elements[elementsKey].element.businessObject.nodeId = elementsKey
            _elements[elementsKey].element.businessObject.aliasName = this.defConfigData?.[elementsKey]?.aliasName || ''
            _elementsArray.push(_elements[elementsKey].element.businessObject)
          }
        }
        return _elementsArray;
      },
      set: function (val) {
        this.activities = val;
      }
    },
  },
  methods: {
    handleLabel(item) {
      let label = ''
      label += item.name
      if(item.aliasName) {
        label += `[${item.aliasName}]`
      }
      label += `(${item.nodeId})`
      return label
    },
    activitiesSelector() {
      this.isAllActivities$ = !this.isAllActivities$;
      const elementsKeys = this.activities.map(item => item.id);
      this.currentActivities = this.isAllActivities$ ? elementsKeys : [];
    },
    setDefaultActivity(elementsKeys) {
      this.currentActivities = elementsKeys
    },
  }
}
</script>

<style lang="scss" scoped>
.activities-selector{
  display: flex;
  width: 100%;
  align-items: center;
  span{
    font-weight: 600;
    display: inline-block;
    width: 110px;
    text-align: right;
    box-sizing: border-box;
    margin-right: 10px;
  }
}
</style>
