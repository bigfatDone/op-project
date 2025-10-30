<template>
  <div
    v-if="permission_sub != 'n'"
    :class="[
      'inputs',
      formInputsDisplay == 'block'
        ? 'ht-form-inputs__block'
        : 'ht-form-inputs__inline',
    ]"
  >
    <ht-role-selector
      v-model="value"
      :validate="validate"
      select-label="name"
      :placeholder="placeholder"
      :permission="permission_sub"
      :single="single"
      :config="config"
      :name="inputName"
      :data="data"
      :table-columns="tableColumns"
      :pagination="pagination"
      :append-to-body="appendToBody"
      quick-search-props="name,code"
      @load="handleLoad"
      @valueChange="valueChange"
    ></ht-role-selector>
  </div>
</template>
<script>
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtRoleSelectorInput',
  mixins: [permission, inputName, form],
  props: {
    value: String,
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
    }
  },
  methods: {
    handleLoad(queryFilter, cb) {
      let _this = this
      this.$requestConfig.getRoleList(queryFilter).then(data => {
        _this.data = data.rows
        _this.pagination.page = data.page
        _this.pagination.pageSize = data.pageSize
        _this.pagination.total = data.total
        cb()
      })
    },
    valueChange(value) {
      this.$emit('input', value)
    },
  },
}
</script>
