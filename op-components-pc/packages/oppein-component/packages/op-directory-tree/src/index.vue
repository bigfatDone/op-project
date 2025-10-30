<template>
  <div v-loading="loading" class="op-directory-tree">
    <div v-if="searchBar" class="op-directory-tree-search">
      <el-input v-model="keyword" type="search" placeholder="请输入目录名称" size="mini" @keyup.enter.native="onSearch">
        <el-button slot="append" icon="el-icon-search" @click="onSearch" />
      </el-input>
    </div>

    <el-tree
      ref="tree"
      class="op-directory-tree-content"
      :data="treeData"
      show-checkbox
      check-strictly
      node-key="value"
      :default-expanded-keys="defaultExpandedKeys"
      :props="defaultProps"
      v-bind="$attrs"
      v-on="eleTreeEvents"
      @check-change="onCheckChange"
    />

    <div v-if="$slots.operate || $scopedSlots.operate" class="op-directory-tree-operate">
      <slot name="operate" :checkedNodes="checkedNodes" :refresh="refresh" />
    </div>
  </div>
</template>

<script>
import { getListByTreeByParentId, catalogDetail } from '~pkg/request-server/api/directory'
import { findNodeParentList } from './utils'

export default {
  name: 'OpDirectoryTree',

  props: {
    rootId: {
      type: String,
      default: ''
    },
    multiple: {
      type: Boolean,
      default: false
    },
    searchBar: {
      type: Boolean,
      default: false
    },
    eleTreeEvents: {
      type: Object,
      default: () => ({})
    }
  },

  data() {
    return {
      treeData: [],
      loading: false,
      defaultProps: {
        children: 'children',
        label: 'label'
      },
      checkedNodes: [],
      keyword: '',
      treeInstance: null,
      rootNode: null
    }
  },

  computed: {
    defaultExpandedKeys() {
      if (this.$attrs.defaultExpandedKeys) return this.$attrs.defaultExpandedKeys
      if (this.rootId) return [this.rootId]
      return []
    }
  },

  watch: {
    checkedNodes(nextValue) {
      this.$emit('checkChange', nextValue)
    }
  },

  async mounted() {
    this.treeInstance = this.$refs.tree
    await this.getRootNode()
    this.refresh()
  },

  methods: {
    async refresh(keyword) {
      const params = {
        parentId: this.rootId,
        name: this.keyword || keyword
      }

      this.loading = true
      const res = await getListByTreeByParentId(params)
      this.loading = false

      if (res.status) {
        this.$refs.tree.setCheckedKeys([])
        this.checkedNodes = []
        this.treeData = this.rootNode ? [{ ...this.rootNode, children: res.data }] : res.data
        this.$emit('treeChange', this.treeData)
      }
    },

    async getRootNode() {
      if (!this.rootId) return

      this.loading = true
      const res = await catalogDetail({ id: this.rootId })
      this.loading = false

      if (res.status && res.data) {
        const { name, id } = res.data
        this.rootNode = { label: name, value: id }
      }
    },

    onCheckChange(item, checked) {
      // el-tree 不支持单选，这里模拟单选效果
      if (!this.multiple && checked) {
        this.$refs.tree.setCheckedKeys([item.value])
      }
      const nextCheckedNodes = this.$refs.tree.getCheckedNodes()
      if (nextCheckedNodes.map(({ value }) => value).join() !== this.checkedNodes.map(({ value }) => value).join()) {
        this.checkedNodes = nextCheckedNodes
      }
    },

    getCheckedNodes() {
      return this.checkedNodes
    },

    setCheckedKeys(checkedKeys) {
      this.$refs.tree.setCheckedKeys(checkedKeys)
    },

    onSearch() {
      this.refresh()
    },

    findNodeParentList(dataKey) {
      if (!this.$refs.tree.getNode(dataKey)) return []
      return findNodeParentList(this.treeData, dataKey)
    }
  }
}
</script>

<style lang="postcss">
.op-directory-tree {
  height: 100%;
  overflow-y: auto;

  .op-directory-tree-search {
    padding-bottom: 8px;
  }
}
</style>
