<template>
  <UcUserSelector
    v-model="value"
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
    :load-org-tree="loadOrgTree"
    :append-to-body="appendToBody"
    @load="handleLoad"
    @valueChange="valueChange"
    @loadOrgUser="loadOrgUser"
    select-label="name"
    quick-search-props="name,account,email"
  />
</template>
<script>
import utils from '@/helper/utils';
import UcUserSelector from './UcUserSelector.vue';
import { Uc } from '@/api';
export default {
  name: 'eip-user-selector',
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
      default: false
    }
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
        { prop: 'positionName', label: '岗位名称', width: '260' }
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true
      }
    };
  },
  mounted() {
    this.loadOrgTree();
  },
  methods: {
    getChildrenIds(data) {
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
      if (param.querys && param.querys.length > 0) {
        searchStr = param.querys[0].value;
      }
      if (param.pageBean) {
        this.pagination.page = param.pageBean.page;
        this.pagination.pageSize = param.pageBean.pageSize;
      }

      if (searchStr) {
        this.pagination.page = 1;
      } else {
        this.pagination.page++;
      }

      let _params = {
        searchStr: searchStr,
        orgId: '1',
        pageNo: this.pagination.page,
        pageSize: this.pagination.pageSize
      };
      if (this.departmentIdList.length > 0 && this.departmentIdList[0] !== '-1') {
        _params.regexpDepartmentId = this.departmentIdList[0];
      }
      const { status, data } = await this.$request()
        .post(Uc.getUserPageListByConToPost, _params)
        .finally(() => {
          cb();
        });
      if (status) {
        this.data = data.records;
        this.pagination.page = data.current;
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
          type: 'department'
        })
        .catch(function(error) {})
        .finally(() => (this.loading = false));
      if (status) {
        let departmentList = utils.tile2nest(data.departmentList, 'id', 'superiorId', 'children');
        this.orgs = [
          {
            name: '欧派家居集团',
            id: '-1',
            superiorId: '-1',
            children: departmentList
          }
        ];
      }
    },
    loadOrgUser(org) {
      // 根据组织获取用户
      this.handleLoad({ treeNode: org }, () => {});
    }
  }
};
</script>
