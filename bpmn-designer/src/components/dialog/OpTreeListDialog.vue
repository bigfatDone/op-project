<template>
  <div class="op-tree-list-dialog">
    <el-dialog
      top="5vh"
      :title="dialogTitle"
      :visible.sync="dialogVisible"
      width="60%"
      :before-close="handleClose"
      :close-on-click-modal="false"
      :append-to-body="appendToBody"
      :destroy-on-close="destroyOnClose"
    >
      <el-container class="h-full" style="height: calc(75vh - 80px); overflow: hidden">
        <op-aside-tree
          @node-click="handleNodeClick"
          @delete="handleNodeClick"
          :default-expanded-keys="[0]"
        />
        <Selector
          ref="selector"
          @load="load"
          :data="data"
          :pagination="pagination"
          :table-columns="tableColumns"
          :select-label="selectLabel"
          :quick-search-props="quickSearchProps"
          :single="single"
          :search-placeholder="searchPlaceholder"
          @reset="reset"
          v-model="selectors"
        />
      </el-container>

      <span slot="footer" class="dialog-footer">
        <el-button type="primary" size="small" @click="handleDialogSure">确 定</el-button>
        <el-button size="small" @click="handleDialogCancel">取 消</el-button>
      </span>
    </el-dialog>
  </div>
</template>
<script>
import OpAsideTree from '@/components/common/OpAsideTree';
import Selector from '../common/Selector';

export default {
  name: 'op-tree-list-dialog',
  props: {
    dialogTitle: {
      type: String,
      default: '对话框',
    },
    props: {
      type: Object,
      default() {
        return { children: 'children', label: 'name', isLeaf: 'leaf' };
      },
    },
    treeData: {
      type: Array,
      default: () => [],
    },
    loadOrgTree: {
      type: Function,
    },
    value: String,
    single: {
      type: Boolean,
      default: false,
    },
    lazy: {
      type: Boolean,
      default: false,
    },
    data: {
      type: Array,
      default: () => [],
    },
    tableColumns: {
      type: Array,
      default: () => [],
    },
    pagination: {
      type: Object,
      default: () => ({
        pageNo: 1,
        pageSize: 50,
        total: 0,
      }),
    },
    selectLabel: {
      type: String,
      default: 'name',
    },
    appendToBody: {
      type: Boolean,
      default: false,
    },
    defaultDemension: {
      type: [String, Number],
      default: '',
    },
    quickSearchProps: {
      type: [String, Array],
      required: true,
    },
    nodeKey: {
      type: String,
      default: 'id',
    },
    defaultExpandedKeys: {
      type: Array,
      default() {
        return [];
      },
    },
    searchPlaceholder: {
      type: String,
      default: '',
    },
    destroyOnClose: {
      type: Boolean,
      default: false,
    },
  },
  components: {
    Selector,
    OpAsideTree,
  },
  data() {
    return {
      inputName: null,
      selectors: [],
      dialogVisible: false,
    };
  },
  methods: {
    // 同步value到当前所选数据中
    showDialog(selectors) {
      this.dialogVisible = true;
      if (!selectors) {
        selectors = [];
      }
      setTimeout(() => {
        this.$refs.selector.onShow(selectors);
      });
    },
    handleClose(done) {
      this.$refs.selector.onHide();
      done && done();
    },
    handleDialogSure() {
      this.dialogVisible = false;
      this.$refs.selector.onHide(true);
      this.$emit('onConfirm', this.selectors);
    },
    handleDialogCancel() {
      this.dialogVisible = false;
      this.$refs.selector.onHide();
    },
    handleRemove(item) {
      this.selectors.remove(item);
    },
    load(param) {
      this.$emit('load', param);
    },
    handleNodeClick(data) {
      this.$emit('loadListData', data);
    },
    reset() {
      this.$emit('reset');
    },
  },
};
</script>
<style lang="scss" scoped>
.left-aside {
  height: 65vh;
  overflow: auto;
  border-left: solid 1px #ededed;
  border-top: solid 1px #ededed;
  border-bottom: solid 1px #ededed;
  padding: 5px;
}
.op-tree-list-dialog {
  display: block;
}

.el-select__tags {
  background: #fff;
  margin-left: 1px;
}

.el-select__tags_readonly {
  position: relative;
  top: 50%;
}

.el-input__inner[aria-invalid='true'] {
  border-color: #f56c6c;
}

::v-deep .el-dialog__headerbtn {
  top: 14px;
}

::v-deep .el-dialog__body {
  padding-top: 10px;
  padding-bottom: 10px;
}

::v-deep .el-main {
  padding-top: 0;
  padding-bottom: 0;
}
</style>
