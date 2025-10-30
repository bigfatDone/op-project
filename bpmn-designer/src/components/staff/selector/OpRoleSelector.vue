<template>
  <uc-role-selector
      v-model="value"
      :validate="validate"
      select-label="name"
      :placeholder="placeholder"
      :permission="permission"
      :single="single"
      :config="config"
      :data="data"
      :table-columns="tableColumns"
      :pagination="pagination"
      :append-to-body="appendToBody"
      :platform-list="platformList"
      @load="handleLoad"
      @select-data="(list) => $emit('onConfirm', list) "
      @on-load-platform-type="handleLoadByPlatformType"
      @valueChange="valueChange"
      quick-search-props="name,code"
  />
</template>
<script>
import UcRoleSelector from './UcRoleSelector';
import { Uc } from '../../../api';

export default {
  name: 'op-role-selector',
  components: { UcRoleSelector },
  props: {
    validate: [String, Object],
    value: String,
    name: String,
    tenantId: String,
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
      tableColumns: [
        { prop: 'name', label: '名称', width: '300' },
        { prop: 'code', label: '编码' },
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
        showTotal: true,
      },
      platformList: [],
      cb: () => {},
    };
  },
  methods: {
    async handleLoad(param, cb) {
      cb && (this.cb = cb);
      let searchStr = '';
      if (param.querys && param.querys.name) {
        searchStr = param.querys.name;
      }
      if (param) {
        this.pagination.pageNo = param.pageNo;
        this.pagination.pageSize = param.pageSize;
      }
      const _params = {
        searchStr,
        rolePlatformType: param.rolePlatformType || 'ASSP',
        pageNo: this.pagination.pageNo,
        pageSize: this.pagination.pageSize,
      };

      const { status, data } = await this.$request().post(Uc.getRolePageListByConToPost, _params)
        .finally(() => {
          cb();
        });
      if (status) {
        this.data = data.records;
        this.pagination.pageSize = data.size;
        this.pagination.total = data.total;
      }
    },
    handleLoadByPlatformType(rolePlatformType) {
      this.pagination.pageNo = 1;
      const _params = {
        rolePlatformType,
        pageNo: 1,
        pageSize: this.pagination.pageSize,
      };
      this.handleLoad(_params, this.cb);
    },
    valueChange(value) {
      this.$emit('input', value);
    },
    async getDictPowerPlatformListToUser() {
      const { status, data } = await this.$request().get(Uc.getDictPowerPlatformListToUser, {});
      if (status) {
        this.platformList = data;
      }
    },
  },
  mounted() {
    this.getDictPowerPlatformListToUser();
  },
};
</script>
