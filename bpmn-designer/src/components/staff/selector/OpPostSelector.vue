<template>
  <UcPositionSelector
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
    @loadPosts="loadPosts"
    @onConfirm="(list) => $emit('onConfirm', list)"
    select-label="name"
    quick-search-props="searchStr"
  />
</template>
<script>
import utils from '@/helper/utils';
import { Uc } from '@/api';
import UcPositionSelector from './UcPositionSelector.vue';

export default {
  name: 'op-post-selector',
  components: { UcPositionSelector },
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
      data: [],
      orgs: [],
      tableColumns: [
        { prop: 'name', label: '名称' },
        { prop: 'no', label: '编码' },
        { prop: 'orgName', label: '所属组织' },
      ],
      pagination: {
        pageNo: 1,
        pageSize: 50,
        total: 0,
      },
      orgLength: 0,
      selectedOrg: { orgId: '1' },
    };
  },
  mounted() {
    this.loadOrgTree();
  },
  methods: {
    handleLoad(param, cb) {
      const conQry = {
        pageNo: 1,
        pageSize: 50,
        orgType: 'OPPEIN',
        searchStr: '',
        departmentId: this.selectedOrg.id,
        orgId: this.selectedOrg.orgId,
      };
      if (param) {
        conQry.pageNo = param.page;
        conQry.pageSize = param.pageSize;
        const querysValues = Object.values(param.querys || {});
        if (querysValues.length) {
          conQry.searchStr = querysValues[0];
        }
      }
      // 岗位列表
      this.$request()
        .post(Uc.getPositionPageListByConToPost, conQry)
        .then((res) => {
          const result = res.data;
          if (result && result.records) {
            this.data = result.records;
            this.pagination.pageNo = result.current;
            this.pagination.pageSize = result.size;
            this.pagination.total = result.total;
          }

          cb();
        }),
      (error) => {
        cb();
      };
    },
    valueChange(value) {
      this.$emit('input', value);
    },
    loadOrgTree() {
      this.loading = true;
      // TODO UC 中心接口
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
    loadPosts(org) {
      this.selectedOrg = org;
      this.handleLoad(null, () => {});
    },
  },
};
</script>
