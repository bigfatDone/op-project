<template>
  <UcUserSelector
    v-model="value"
    is-dialog
    :validate="validate"
    :name="name"
    :placeholder="placeholder"
    :permission="permission"
    :single="single"
    :config="config"
    :data="data"
    :table-columns="tableColumns"
    :pagination="pagination"
    :orgs="orgs"
    :checked-status-key="checkedStatusKey"
    :load-org-tree="loadOrgTree"
    :append-to-body="appendToBody"
    @load="handleLoad"
    @valueChange="valueChange"
    @loadOrgUser="loadOrgUser"
    @onConfirm="(users) => $emit('onConfirm', users)"
    select-label="name"
    quick-search-props="name,account,email"
    ref="UcUserSelector"
  />
</template>
<script>
import utils from '@/helper/utils';
import { Uc } from '@/api';
import UcUserSelector from './UcUserSelector.vue';

export default {
  name: 'op-user-selector',
  components: { UcUserSelector },
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    placeholder: String,
    permission: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false,
    },
    checkedStatusKey: {
      type: String,
      default: 'id',
    },
  },
  data() {
    return {
      data: [],
      departmentIdList: [],
      orgs: [],
      tableColumns: [
        { prop: 'name', label: '名称', width: '120' },
        { prop: 'account', label: '账号', width: '120' },
        { prop: 'departmentName', label: '部门名称', width: '260' },
        { prop: 'positionName', label: '岗位名称' },
      ],
      pagination: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
        showTotal: true,
      },
    };
  },
  mounted() {
    this.loadOrgTree();
  },
  methods: {
    showDialog(params) {
      this.$refs.UcUserSelector.showDialog();
    },
    getChildrenIds(data) {
      if (data.children) {
        data.children.forEach((element) => {
          this.departmentIdList.push(element.id);
          this.getChildrenIds(element);
        });
      }
    },
    handleLoad(param, cb) {
      if (param.treeNode) {
        this.departmentIdList = [param.treeNode.id];
        this.getChildrenIds(param.treeNode);
      }
      this.loadUserData(param, cb);
    },
    async loadUserData(param, cb) {
      let searchStr = '';
      if (param.querys && param.querys.name) {
        searchStr = param.querys.name;
      }
      if (param) {
        // 列表展示，默认屏蔽UC第一页的领导用户
        this.pagination.pageNo = param.pageNo;
        this.pagination.pageSize = param.pageSize;
      }
      const _params = {
        searchStr,
        orgId: '1',
        pageNo: this.pagination.pageNo,
        pageSize: this.pagination.pageSize,
      };
      if (this.departmentIdList.length > 0 && this.departmentIdList[0] !== '-1') {
        _params.regexpDepartmentId = this.departmentIdList[0];
      }
      // 有过滤条件下从第一页开始搜索
      if (_params.searchStr || _params.regexpDepartmentId) {
        this.pagination.pageNo = _params.pageNo; // 分页显示当前查询分页
      } else {
        // 实际请求从第二页开始
        _params.pageNo += 1;
      }

      const { status, data } = await this.$request()
        .post(Uc.getUserPageListByConToPost, _params)
        .finally(() => {
          cb();
        });
      if (status) {
        this.data = data.records;
        this.pagination.pageSize = data.size;
        this.pagination.total = data.total;
      }
    },
    valueChange(value) {
      this.$emit('input', value);
    },
    async loadOrgTree() {
      this.loading = true;
      const { status, data } = await this.$request()
        .post(Uc.getOrganizationalStructureList, {
          orgType: 'OPPEIN',
          type: 'department',
        })
        .catch((error) => {})
        .finally(() => (this.loading = false));
      if (status) {
        const departmentList = utils.tile2nest(data.departmentList, 'id', 'superiorId', 'children');
        this.orgs = [
          {
            name: '欧派家居集团',
            id: '-1',
            superiorId: '-1',
            children: departmentList,
          },
        ];
      }
    },
    loadOrgUser(org) {
      // 根据组织获取用户
      this.pagination.pageNo = 1;
      const _params = Object.assign(this.pagination, { treeNode: org });
      this.handleLoad(_params, () => {});
    },
  },
};
</script>
