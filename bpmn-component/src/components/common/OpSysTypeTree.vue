<template>
  <el-scrollbar style="height:90%">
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
/**
 *   typeKey
 * 1	REPORT_TYPE	报表分类
 * 10	USER_REL_TYPE	用户关系分类
 * 11	WORK_ITEM_TYPE	工作台分类
 * 12	REPORT_LINE	汇报线分类
 * 2	INDEX_COLUMN_TYPE	首页栏目分类
 * 3	DEMENSION_TYPE	组分类
 * 4	MAIL_TYPE	邮件分类
 * 5	DIC	数据字典
 * 6	FLOW_TYPE	流程分类
 * 7	FORM_TYPE	表单分类
 * 8	ENT_TYPE	业务实例
 * 9	DEF_TYPE	业务定义
 *
 */
export default {
  name: 'op-sys-type-tree',
  props: {
    typeKey: {
      type: String,
      default: 'FLOW_TYPE'
    },
    supportFilter: {
      type: Boolean,
      default: false
    },
    highlightCurrent: {
      type: Boolean,
      default: false
    },
    defaultExpandAll: {
      type: Boolean,
      default: false
    },
    defaultExpandedKeys: {
      type: Array,
      default() {
        return [0];
      }
    },
    showCheckbox: {
      type: Boolean,
      default: false
    },
    renderContent: {
      type: Function
    }
  },
  components: { OpTree },
  data() {
    return {
      treeData: [],
      defaultProps: {
        children: 'children',
        label: 'name'
      },
      // eslint-disable-next-line vue/no-reserved-keys
      _defaultExpandedKeys: []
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
      deep: true
    }
  },
  methods: {
    handleNodeClick(node) {
      this.$emit('node-click', node);
    },
    check(data, checkedObj) {
      this.$emit('check', data, checkedObj);
    },
    async loadData(cb) {
      const { status, data } = await this.$request().post(Tag.listBySystemPlatformQry, {
        systemPlatform: 'miop-workflow'
      });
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
            children: data.map(item => {
              item.canAction = true;
              item.name = `${item.appName}`;
              item.value = item.appCode;
              item.children = item.children
                ? item.children.map(child => {
                    child && child.appCodes && (child.appCode = child.appCodes[0]);
                    return child;
                  })
                : [];
              return item;
            })
          }
        ];
        cb && cb();
      }
    },
    handleRefresh(cb) {
      this.loadData(cb);
    }
  },
  mounted() {
    this.loadData();
  }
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
