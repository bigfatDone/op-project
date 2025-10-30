<template>
  <op-tree-list-dialog
    :single="single"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :tree-data="treeData"
    :default-expanded-keys="['7']"
    dialog-title="选择表单"
    @load="handleLoad"
    @loadListData="loadListData"
    @onConfirm="onConfirm"
    @reset="reset"
    quickSearchProps="name,formKey"
    search-placeholder="表单名称、表单key"
    ref="htTreeListDialog"
    :destroy-on-close="destroyOnClose"
    :append-to-body="appendToBody"
  ></op-tree-list-dialog>
</template>
<script>
import { Form, Tag } from '@/api';
const OpTreeListDialog = () => import('../dialog/OpTreeListDialog.vue');
export default {
  name: 'eip-form-dialog',
  props: {
    value: Array,
    name: String,
    single: Boolean,
    formType: {
      type: String,
      default: 'pc'
    },
    appendToBody: {
      type: Boolean,
      default: false
    },
    destroyOnClose: {
      type: Boolean,
      default: false
    }
  },
  components: { OpTreeListDialog },
  data() {
    return {
      data: [],
      treeData: null,
      tableColumns: [
        { prop: 'formKey', label: '表单key' },
        { prop: 'name', label: '表单名称' },
        { prop: 'version', label: '版本号' }
      ],
      pagination: {
        page: 1,
        pageSize: 1,
        total: 0
      },
      typeIdQuery: null
    };
  },
  methods: {
    async loadTreeData() {
      const { status, data } = await this.$request().post(Tag.listBySystemPlatformQry, {
        systemPlatform: 'miop-workflow'
      });
      if (status) {
        this.treeData = data.map(item => {
          item.canAction = false;
          item.name = `【${item.appCode}】${item.appName}`;
          item.value = item.appCode;
          item.children = item.children
            ? item.children.map(child => {
                child.canAction = false;
                child && child.appCodes && (child.appCode = child.appCodes[0]);
                return child;
              })
            : [];
          return item;
        });
      }
    },
    showDialog() {
      this.loadTreeData();
      this.$refs.htTreeListDialog.showDialog();
    },
    async handleLoad(param, cb) {
      if (this.typeIdQuery) {
        param.querys.push(this.typeIdQuery);
      }

      // 参数说明  url  requestBodyParam  requestParam
      const { status, data, total, size, current, pages } = await this.$request()
        .post(Form.pageFindByCriteria, {
          status: 'deploy',
          formType: this.formType,
          versionType: 'MASTER'
        })
        .finally(() => cb());
      if (status) {
        this.data = data.records;
        this.pagination = {
          page: current,
          pageSize: size,
          total: total
        };
      }
    },
    loadListData(nodedata) {
      console.log(nodedata);
      // 根据组织获取下级组织
      // 获取当前组织及下级组织
      let queryFilter = {
        pageBean: this.pagination,
        querys: []
      };
      this.typeIdQuery = {
        property: 'typeId',
        value: nodedata.id,
        group: 'categoryGroup',
        operation: 'LIKE',
        relation: 'AND'
      };
      this.handleLoad(queryFilter, () => {});
    },
    onConfirm(selection) {
      this.$emit('onConfirm', selection, this.name);
      this.$emit('input', selection);
    },
    reset() {
      /**
       * 点击重置按钮
       * 1. 清空树条件  this.typeIdQuery = "";
       * 2. 清空树选中状态
       * */

      if (this.typeIdQuery) {
        this.$refs.htTreeListDialog.$refs.tree.$refs.elTree.currentNode.node.isCurrent = false;
      }
      this.typeIdQuery = '';
    }
  }
};
</script>
<style lang="scss" scoped>
::v-deep .el-dialog__header {
  background-color: #4b63c1 !important;
}
</style>
