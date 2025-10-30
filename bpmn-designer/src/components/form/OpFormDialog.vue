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
    quickSearchProps="formKey"
    search-placeholder="表单key"
    ref="htTreeListDialog"
    :destroy-on-close="destroyOnClose"
    :append-to-body="appendToBody"
  ></op-tree-list-dialog>
</template>
<script>
import { Form, Tag } from '@/api';
import OpTreeListDialog from '../dialog/OpTreeListDialog';

export default {
  name: 'op-form-dialog',
  props: {
    value: Array,
    name: String,
    single: Boolean,
    formType: {
      type: String,
      default: 'pc',
    },
    appendToBody: {
      type: Boolean,
      default: false,
    },
    destroyOnClose: {
      type: Boolean,
      default: false,
    },
  },
  components: { OpTreeListDialog },
  data() {
    return {
      data: [],
      param: {},
      treeData: null,
      tableColumns: [
        { prop: 'formKey', label: '表单key' },
        { prop: 'name', label: '表单名称' },
        { prop: 'version', label: '版本号' },
      ],
      pagination: {
        pageNo: 1,
        pageSize: 10,
        total: 0,
      },
    };
  },
  methods: {
    async loadTreeData() {
      const { status, data } = await this.$request().post(Tag.listBySystemPlatformQry, {
        systemPlatform: 'miop-workflow',
      });
      if (status) {
        this.treeData = data.map((item) => {
          item.canAction = false;
          item.name = `${item.appName}`;
          item.value = item.appCode;
          item.children = item.children
            ? item.children.map((child) => {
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
      this.param = param;
      // 参数说明  url  requestBodyParam  requestParam
      const { status, data } = await this.$request()
        .post(Form.pageFindByCriteria, {
          status: 'deploy',
          formType: this.formType,
          versionType: 'MASTER',
          pageNo: param.pageNo,
          pageSize: param.pageSize,
          ...param.querys,
        })
      if (status) {
        this.data = data.records;
        this.pagination.total = data.total;
        this.pagination.pageNo = data.current;
      }
    },
    loadListData(nodedata) {
      // 根据组织获取下级组织
      // 获取当前组织及下级组织
      this.pagination.pageNo = 1;
      const queryFilter = {
        ...this.pagination,
        querys: Object.assign(this.param.querys || {}, {
          appCode: nodedata.appCode,
        }),
      };

      this.handleLoad(queryFilter, () => {});
    },
    onConfirm(selection) {
      this.$emit('onConfirm', selection, this.name);
      this.$emit('input', selection);
    },
  },
};
</script>
<style lang="scss" scoped>
::v-deep .el-dialog__header {
  background-color: #4b63c1 !important;
}
</style>
