<template>
  <el-dropdown trigger="click">
    <slot name="button">
      <el-button size="mini" icon="el-icon-s-tools config-icon"></el-button>
    </slot>
    <el-dropdown-menu slot="dropdown" class="drop-container">
      <el-checkbox-group v-model="displayColumns" class="column-display-checkbox">
        <template v-if="opTableVNode">
          <draggable v-model="opTableVNode.columnList" ghost-class="ghost" draggable=".movable" group="column" class="grid-area">
            <el-checkbox
              v-for="(item, index) of opTableVNode.columnList"
              :key="`${item.prop}-${index}`"
              :class="!item.fixed ? 'movable' : 'no-drag'"
              style="overflow: hidden"
              :label="item.prop"
            >
              <span>{{ item.label }}</span>
            </el-checkbox>
          </draggable>
        </template>
      </el-checkbox-group>
      <div class="btn-area">
        <el-button type="primary" @click="handleClick">确定</el-button>
      </div>
    </el-dropdown-menu>
  </el-dropdown>
</template>
<script>
import Draggable from '@/libs/vueDraggable/vuedraggable'
export default {
  name: 'OpTableHeaderConfig',
  components: {
    Draggable
  },
  props: {
    routeNameId: Boolean,
    tableId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      displayColumns: [],
      opTableVNode: null,
      opTableVNodes: []
    }
  },
  computed: {
    _tableId({ tableId, routeNameId }) {
      if (routeNameId && this.$route.name) {
        return this.$route.name + '_' + tableId
      } else {
        return tableId
      }
    }
  },
  watch: {
    _tableId() {
      this.getVNode()
      this.setDisplayColumns()
      this.$emit('ready', this.displayColumns, this._tableId)
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.getOpTableVNodes()
      this.getVNode()
      this.setDisplayColumns()
      this.$emit('ready', this.displayColumns, this._tableId)
    })
  },
  methods: {
    handleClick() {
      if (this.displayColumns.length == 0) {
        this.$message.error(`最少保留一项！`)
        return false
      }
      this.opTableVNode.submitColumnDisplay(this.displayColumns)
      this.$emit('submit', this.displayColumns, this._tableId)
    },
    getOpTableVNodes() {
      const VNodes = []
      // 这里分两种情况
      // 1、组件在op-table组件中，跟op-table是父子关系
      getOpTableInParent(this)
      // 2、直接在页面中引用，遍历页面中所有VNode
      if (this.opTableVNode === null) {
        getOpTableInPage(this)
      }
      this.opTableVNodes = VNodes

      // 查到vm的所有子组件，如果找不到opTable，则递归查找父元素的子组件
      // TODO: 后续如果需要的话，还需要拓展opTable在某个组件内，但不是直接子组件的情况
      function getOpTableInPage(vm) {
        if (!vm) {
          return null
        }
        if (vm.identifier === 'OpTable') {
          VNodes.push(vm)
        } else {
          if (vm.$children.length > 0) {
            for (let child of vm.$children) {
              if (child.identifier === 'OpTable') {
                VNodes.push(child)
              }
            }
            if (VNodes.length === 0) {
              getOpTableInPage(vm.$parent)
            }
          }
        }
      }
      function getOpTableInParent(vm) {
        if (!vm) {
          return null
        }
        if (vm.identifier === 'OpTable') {
          VNodes.push(vm)
        } else {
          getOpTableInParent(vm.$parent)
        }
      }
    },
    getVNode() {
      if (this.opTableVNodes.length > 2) {
        if (!this.tableId) {
          console.error('tableId is required!')
          return
        }
        for (let vNode of this.opTableVNodes) {
          if (vNode._tableId.indexOf(this.tableId) > -1) {
            this.opTableVNode = vNode
            break
          }
        }
      } else if (this.opTableVNodes.length === 1) {
        this.opTableVNode = this.opTableVNodes[0]
      }
    },
    setDisplayColumns() {
      if (this.opTableVNode && this.opTableVNode.displayedColumnList) {
        this.displayColumns = [...this.opTableVNode.displayedColumnList]
      }
    }
  }
}
</script>
<style lang="postcss">
.config-icon {
  font-size: 16px;
  cursor: pointer;
}
.drop-container {
  padding: 10px 8px;
  .column-display-checkbox {
    padding-bottom: 10px;
    padding-left: 10px;
    max-width: 1000px;
  }
  .grid-area {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
  }
  .btn-area {
    padding-top: 10px;
    border-top: 1px solid #efefef;
    text-align: center;
  }
  .no-drag {
    cursor: no-drop !important;
    .el-checkbox__label {
      color: black;
    }
  }
}
</style>
