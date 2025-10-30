<template>
  <UcOrgSelector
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
    :append-to-body="appendToBody"
    @load="handleLoad"
    @loadOrgs="loadOrgs"
    @valueChange="valueChange"
    @onConfirm="(list) => $emit('onConfirm', list)"
    select-label="name"
    :quick-search-props="quickSearchProps"
  />
</template>
<script>
import utils from '@/helper/utils';
import { Uc } from '@/api';
import UcOrgSelector from './UcOrgSelector';

export default {
  name: 'op-org-selector',
  components: { UcOrgSelector },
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
  },
  data() {
    return {
      quickSearchProps: 'name,code',
      data: [],
      demensions: [],
      defaultDemension: '',
      orgs: [],
      tableColumns: [
        { prop: 'name', label: '名称' },
        { prop: 'no', label: '编码' },
        { prop: 'parentIdsName', label: '路径' },
      ],
      pagination: {
        pageNo: 1,
        pageSize: 50,
        total: 0,
      },
      orgLength: 0,
      departmentIdList: [],
      selectedOrg: { orgId: '1' },
    };
  },
  mounted() {
    this.loadOrgTree();
  },
  methods: {
    getChildrenIds(data) {
      if (data.children) {
        data.children.forEach((element) => {
          this.departmentIdList.push(element.id);
          this.getChildrenIds(element);
        });
      }
    },
    handleLoad(param, cb) {
      if (!this.departmentIdList) {
        cb();
      }
      const _this = this;
      const conQry = {
        pageNo: 1,
        pageSize: 50,
        orgType: 'OPPEIN',
        type: 'department',
        regexpDepartmentParentId: this.selectedOrg.id,
        orgId: this.selectedOrg.orgId,
      };
      if (param) {
        conQry.pageNo = param.pageNo;
        conQry.pageSize = param.pageSize;
        const querysValues = Object.values(param.querys || {});
        if (querysValues.length) {
          conQry.searchStr = querysValues[0];
        }
      }

      this.$request()
        .post(Uc.getDepartmentPageListByConToPost, conQry)
        .then((response) => {
          const { data } = response;
          _this.data = data.records;
          _this.pagination.pageNo = data.current;
          _this.pagination.pageSize = data.pageSize;
          _this.pagination.total = data.total;
        })
        .finally((err) => {
          cb && cb();
        });
    },
    loadOrgTree() {
      this.loading = true;
      this.$request()
        .post('/ucenterapi/internal/org/getOrganizationalStructureList', {
          orgType: 'OPPEIN',
          type: 'department',
        })
        .then((rep) => {
          const departmentList = utils.tile2nest(
            rep.data.departmentList,
            'id',
            'superiorId',
            'children',
          );
          this.orgs = [
            {
              name: '欧派家居集团',
              id: '-1',
              superiorId: '-1',
              children: departmentList,
            },
          ];
          this.loading = false;
        })
        .catch((error) => {});
    },
    valueChange(value) {
      this.$emit('input', value);
    },
    loadOrgs(org) {
      this.selectedOrg = org;
      this.departmentIdList.push(org.id);
      this.getChildrenIds(org);

      this.handleLoad();
    },
  },
};
</script>
