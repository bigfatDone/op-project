<template>
  <PumaFlowSelector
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
      :is-dialog="isDialog"
      :append-to-body="appendToBody"
      :is-category="isCategory"
      @load="loadFlowData"
      @valueChange="valueChange"
      @loadAppData="loadAppData"
      @onConfirm="onConfirm"
      select-label="name"
      quick-search-props="name,account,email"
      ref="pumaFlowSelector"
  />
</template>
<script>
import PumaFlowSelector from './PumaFlowSelector.vue';
import { ModelInfo } from '../../api';

export default {
  name: 'op-flow-selector',
  components: { PumaFlowSelector },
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
    isDialog: {
      type: Boolean,
      default: false,
    },
    isCategory: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      data: [],
      departmentIdList: [],
      orgs: [],
      tableColumns: [
        { prop: 'name', label: '流程名称' },
        { prop: 'modelKey', label: '流程Key', width: '100' },
        { prop: 'tenantId', label: '所属应用', width: '100' },
        { prop: 'category', label: '分类', width: '100' },
      ],
      pagination: {
        pageNo: 1,
        pageSize: 20,
        total: 0,
        showTotal: true,
      },
      tenantId: '',
    };
  },
  methods: {
    showDialog(flowList, tenantId = '') {
      this.tenantId = tenantId;
      this.$refs.pumaFlowSelector.showDialog(flowList);
    },
    async loadFlowData(param, cb = () => {}) {
      let searchStr = '';
      if (param.querys && param.querys.name) {
        searchStr = param.querys.name;
      }
      if (param) {
        this.pagination.pageNo = param.pageNo;
        this.pagination.pageSize = param.pageSize;
      }
      const _params = {
        name: searchStr,
        processDefinitionCategory: param.processDefinitionCategory,
        tenantId: param.tenantId || this.tenantId,
        pageNo: this.pagination.pageNo,
        pageSize: this.pagination.pageSize,
      };

      console.log(_params);
      const { status, data } = await this.$request()
        .post(ModelInfo.pageFindByCriteria, _params)
        .finally(() => cb());
      if (status) {
        this.data = data.records;
        this.pagination.pageSize = data.size;
        this.pagination.total = data.total;
      }
    },
    valueChange(value) {
      this.$emit('input', value);
    },
    loadAppData(data) {
      this.pagination.pageNo = 1;
      const _params = {};
      if (data.appCode) _params.tenantId = data.appCode || this.tenantId;
      if (data.code) _params.processDefinitionCategory = data.code || '';
      Object.assign(_params, this.pagination);
      this.loadFlowData(_params);
    },
    onConfirm(item) {
      this.$emit('onConfirm', item);
    },
  },
};
</script>
