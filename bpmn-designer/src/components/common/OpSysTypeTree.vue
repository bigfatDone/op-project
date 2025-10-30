<template>
  <el-scrollbar v-loading="loading">
    <op-tree
      :data="treeData"
      :props="defaultProps"
      :support-filter="supportFilter"
      :highlight-current="highlightCurrent"
      :default-expand-all="defaultExpandAll"
      :default-expanded-keys="['0']"
      node-key="id"
      :show-checkbox="showCheckbox"
      :render-content="renderContent"
      :expand-on-click-node="false"
      @refresh="handleRefresh"
      @node-click="handleNodeClick"
      @check="check"
      @is-show-code="isShowCode => $emit('is-show-code', isShowCode)"
      ref="htTree"
    >
      <!-- 作用域插槽：插槽prop -->
      <slot slot-scope="{ node, data }" :node="node" :data="data"> </slot>
    </op-tree>
  </el-scrollbar>
</template>

<script>
import { Tag } from '@/api';
import OpTree from './OpTree';

export default {
  name: 'op-sys-type-tree',
  props: {
    typeKey: {
      type: String,
      default: 'FLOW_TYPE',
    },
    supportFilter: {
      type: Boolean,
      default: false,
    },
    highlightCurrent: {
      type: Boolean,
      default: false,
    },
    defaultExpandAll: {
      type: Boolean,
      default: false,
    },
    defaultExpandedKeys: {
      type: Array,
      default() {
        return [0];
      },
    },
    showCheckbox: {
      type: Boolean,
      default: false,
    },
    renderContent: {
      type: Function,
    },
  },
  components: { OpTree },
  data() {
    return {
      loading: false,
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'name',
      },
      // eslint-disable-next-line vue/no-reserved-keys
      _defaultExpandedKeys: [],
    };
  },
  watch: {
    defaultExpandedKeys: {
      handler(newVal, oldVal) {
        if (newVal && newVal !== oldVal) {
          this._defaultExpandedKeys = newVal;
        }
      },
      immediate: true,
      deep: true,
    },
  },
  methods: {
    handleNodeClick(node) {
      this.$emit('node-click', node);
    },
    check(data, checkedObj) {
      this.$emit('check', data, checkedObj);
    },
    async loadData(cb, force = false) {
      // 仅仅全局缓存30分钟
      const now = new Date().valueOf();
      const isExpired = now - this.$root.$data.expireTime >= 30000;
      if (!force && this.$root.$data.treeData && !isExpired) {
        this.treeData = this.$root.$data.treeData;
        return;
      }
      this.loading = true;
      const { status, data } = await this.$request().post(Tag.listBySystemPlatformQry, {
        systemPlatform: 'miop-workflow',
      }).finally(() => this.loading = false);
      if (status) {
        this.treeData = [
          {
            isLeaf: 'N',
            open: 'true',
            text: '全部分类',
            typeKey: 'FLOW_TYPE',
            id: '0',
            parentId: '0',
            name: '全部分类',
            children: data.map((item) => {
              item.canAction = true;
              item.name = `${item.appName}`;
              item.value = item.appCode;
              item.children = item.children
                ? item.children.map((child) => {
                  child && child.appCodes && (child.appCode = child.appCodes[0]);
                  return child;
                })
                : [];
              return item;
            }),
          },
        ];
        if (this.treeData && this.treeData.length) {
          this.$root.$data.treeData = this.treeData;
          this.$root.$data.expireTime = new Date().valueOf();
        }
        cb && cb();
      }
    },
    handleRefresh(cb) {
      this.loadData(cb, true);
    },
  },
  mounted() {
    this.loadData();
  },
};
</script>
<style lang="scss" scoped>
::v-deep .el-tree .el-tree__empty-block {
  margin: 20px 20px;
}

::v-deep .el-scrollbar__wrap {
  overflow-x: hidden;
}
</style>
