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
    <ht-post-selector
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
      quick-search-props="p.pos_name_,p.code_,o.path_name_"
      @load="handleLoad"
      @valueChange="valueChange"
      @loadDemensions="loadDemensions"
      @changeDemension="changeDemension"
      @loadPosts="loadPosts"
    ></ht-post-selector>
  </div>
</template>
<script>
import utils from '../../../src/utils.js'
import permission from '../../../src/mixins/permission.js'
import inputName from '../../../src/mixins/inputName.js'
import form from '../../../src/mixins/form.js'

export default {
  name: 'HtPostSelectorInput',
  mixins: [permission, inputName, form],
  props: {
    value: String,
    single: Boolean,
    config: Object,
    appendToBody: {
      type: Boolean,
      default: false,
    },
    selectCurrent: Boolean,
  },
  data() {
    return {
      data: [],
      demensions: [],
      defaultDemension: null,
      orgs: [],
      tableColumns: [
        { prop: 'name', label: '名称' },
        { prop: 'code', label: '编码' },
        { prop: 'orgName', label: '所属组织' },
      ],
      pagination: {
        page: 1,
        pageSize: 50,
        total: 0,
      },
      orgLength: 0,
    }
  },
  mounted() {
    if (!this.value && this.selectCurrent) {
      this.$requestConfig.getCurrentUser('post').then(currentUserPost => {
        this.initCurrentPost(currentUserPost)
      })
    }
  },
  methods: {
    initCurrentPost(post) {
      post && post.postName && this.$emit('input', post.postName)
      if (post && this.config) {
        // 配置了id的绑定关系，则回填到指定属性上
        if (this.config.hasOwnProperty('id')) {
          utils.setValueByConfigKey(this, this.config, 'id', post.postId)
        }
        // 配置了code的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('code')) {
          utils.setValueByConfigKey(this, this.config, 'code', post.postCode)
        }
        // 配置了name的绑定关系，则回填到指定的属性上
        if (this.config.hasOwnProperty('name')) {
          utils.setValueByConfigKey(this, this.config, 'name', post.postName)
        }
      }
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
    handleLoad(param, cb) {
      let _this = this
      this.$requestConfig
        .getPostList(param)
        .then(response => {
          _this.data = response.rows
          _this.pagination.page = response.page
          _this.pagination.pageSize = response.pageSize
          _this.pagination.total = response.total
          cb()
        })
        .catch(() => {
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
    loadPosts(org) {
      // 获取当前组织下的岗位
      let queryFilter = {
        pageBean: this.pagination,
        querys: [],
      }
      let query = {
        property: 'orgId',
        value: org.id,
        group: 'main',
        operation: 'EQUAL',
        relation: 'AND',
      }
      queryFilter.querys.push(query)
      this.handleLoad(queryFilter, () => {})
    },
  },
}
</script>
