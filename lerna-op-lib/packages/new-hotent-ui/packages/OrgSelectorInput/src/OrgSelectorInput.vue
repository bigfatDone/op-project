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
    <ht-org-selector
      v-model="value"
      :validate="validate"
      :name="inputName"
      :placeholder="placeholder"
      :permission="permission_sub"
      :single="single"
      :config="config"
      :data="data"
      :table-columns="tableColumns"
      :pagination="pagination"
      :demensions="demensions"
      :default-demension="defaultDemension"
      :orgs="orgs"
      :load-org-tree="loadOrgTree"
      :append-to-body="appendToBody"
      select-label="name"
      quick-search-props="name,code"
      @load="handleLoad"
      @valueChange="valueChange"
      @changeDemension="changeDemension"
      @loadDemensions="loadDemensions"
      @loadOrgs="loadOrgs"
    ></ht-org-selector>
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtOrgSelectorInput',
  mixins: [permission, inputName, form],
  props: {
    value: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false,
    },
    selectCurrent: {
      type: Boolean,
      default: false,
    },
  },
  data() {
    return {
      data: [],
      demensions: [],
      defaultDemension: '',
      orgs: [],
      tableColumns: [
        { prop: 'name', label: '名称' },
        { prop: 'code', label: '编码' },
        { prop: 'pathName', label: '路径' },
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
      },
      orgLength: 0,
      createQuery: {},
    }
  },
  mounted() {
    this.$nextTick(() => {
      // 没有值而且需要显示当前组织
      if (!this.value && this.selectCurrent) {
        this.$requestConfig.getCurrentUser('org').then(currentUserOrg => {
          this.initCurrentOrg(currentUserOrg)
        })
      }
    })
  },
  methods: {
    initCurrentOrg(org) {
      if (org && this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          utils.setValueByConfigKey(this, this.config, 'id', org.orgId)
        }
        // 配置了code的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('code')) {
          utils.setValueByConfigKey(this, this.config, 'code', org.orgCode)
        }
        // 配置了name的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('name')) {
          utils.setValueByConfigKey(this, this.config, 'name', org.orgName)
        }
        // 配置了pathName的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('pathName')) {
          utils.setValueByConfigKey(this, this.config, 'pathName', org.pathName)
        }
      }
      org &&
        setTimeout(() => {
          this.$emit('input', org.orgName)
        })
    },
    handleLoad(param, cb) {
      if (
        JSON.stringify(this.createQuery) != '{}' &&
        param.querys.length == 0
      ) {
        let query = this.createQuery
        param.querys.push(query)
      }
      let _this = this
      this.$requestConfig
        .getOrgList(param)
        .then(function(data) {
          _this.data = data.rows
          _this.pagination.page = data.page
          _this.pagination.pageSize = data.pageSize
          _this.pagination.total = data.total
        })
        .finally(() => {
          cb()
        })
    },
    valueChange(value) {
      this.$emit('input', value)
    },
    loadOrgTree(node, resolve) {
      if (node && node.data && node.data.isParent) {
        if (node.data.children) {
          resolve(node.data.children)
        } else {
          this.$requestConfig
            .getOrgTree({
              demId: node.data.demId,
              parentId: node.data.id,
            })
            .then(function(data) {
              resolve(data)
            })
        }
      } else {
        resolve([])
      }
    },
    changeDemension(currentDemensionId) {
      // 维度改变 重新获取组织
      let _this = this
      this.$requestConfig
        .getOrgTree({
          demId: currentDemensionId,
        })
        .then(function(data) {
          _this.orgs = utils.tile2nest(data)
        })
    },
    loadOrgs(org) {
      // 获取当前组织及下级组织
      let queryFilter = {
        pageBean: this.pagination,
        querys: [],
      }
      let query = {
        property: 'path',
        value: org.path,
        group: 'main',
        operation: 'RIGHT_LIKE',
        relation: 'AND',
      }
      this.createQuery = {}
      if (org.path) {
        this.createQuery = query
        queryFilter.querys.push(query)
      }
      this.handleLoad(queryFilter, () => {})
    },
    loadDemensions() {
      if (this.demensions.length == 0) {
        let _this = this
        this.$requestConfig.getAllDemensions().then(function(data) {
          _this.demensions = data
          data.forEach(element => {
            if (element.isDefault == 1) {
              _this.defaultDemension = element.id
            }
          })
          if (!_this.defaultDemension) {
            _this.defaultDemension = data[0].id
          }
        })
      }
    },
  },
}
</script>
