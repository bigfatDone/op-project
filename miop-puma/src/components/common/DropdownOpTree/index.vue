<template>
  <div class="dropdown-select" v-loading="loading">
    <el-dropdown ref="opDropdownSelect" size="mini" trigger="click" type="primary" class="dropdown">
      <el-input
        :clearable="isShow"
        :disabled="disabled"
        v-if="type === 'input'"
        @click.native="handlerClick"
        v-model="nameValue"
        :placeholder="placeholder"
        readonly
      >
        <template slot="append" v-if="!disabled">
          <el-button @click.stop="handleClear">清除</el-button>
        </template>
      </el-input>
      <el-button v-else-if="type === 'button'" @click.native="handlerClick">
        {{ buttonText }}
      </el-button>
      <el-dropdown-menu :disabled="disabled" class="dropdown-menu" :class="{ active: !isShow }" slot="dropdown">
        <!-- <el-popover
          class="dropdown-tips"
          placement="right-start"
          title="组织类型图鉴"
          width="100"
          trigger="hover"
        >
          <div v-for="item in tipsList" :key="item.type">
            <i
              class="dropdown-image-icon"
              v-if="iconType === 'image'"
              :style="handlerIcon(item.type)"
            ></i>
            <i
              v-else-if="iconType === 'class'"
              class="iconfont dropdown-image-icon"
              :class="handlerIcon(item.type)"
            ></i>
            <span>:&nbsp;&nbsp;{{ item.name }}</span>
          </div>
          <i class="el-icon-warning-outline" slot="reference"></i>
        </el-popover> -->
        <div>
          <el-input ref="focus" placeholder="输入关键字进行过滤" v-model="filterText"></el-input>
          <div class="h-96 overflow-auto">
            <el-tree
              class="op-tree inline-block"
              :class="{ 'no-icon': !iconRequire.keyword, isDisabledHidden: isDisabledHidden }"
              ref="elTree"
              :id="treeid"
              icon-class="el-icon-menu"
              :data="treeData"
              :props="defaultProps"
              :expand-on-click-node="false"
              :default-checked-keys="defaultCheckedKeys"
              @node-click="nodeClick"
              @check="$emit('check', arguments[0], arguments[1])"
              @check-change="$emit('checkChange', arguments[0], arguments[1], arguments[2])"
              :show-checkbox="showCheckbox"
              :current-node-key="currentNodeKey"
              :highlight-current="highlightCurrent"
              :defaultCheckedKeys="checkedNodes"
              :default-expanded-keys="expandedNodes"
              :check-strictly="checkStrictly"
              :indent="25"
              :node-key="nodeKey"
              :filter-node-method="filterNode"
              @current-change="currentChange"
            >
              <span :class="{ 'custom-node': true, 'mg-l': !showCheckbox }" slot-scope="{ node, data }">
                <span
                  class="icon-area text-center"
                  v-if="iconRequire.keyword && (setIcon(node).style || setIcon(node).class)"
                  :class="[setIcon(node).class, setIconColor(data, node) ? 'checked-color' : '']"
                  :style="setIcon(node).style"
                >
                </span>
                <span
                  :class="{
                    'translate-y': setIcon(node).style,
                    'has-checkbox': showCheckbox && !(isDisabledHidden && node.disabled),
                    'light-text': node.isLight,
                  }"
                  class="label-text"
                >
                  <!-- {{ isDisabledHidden|node.disabled }} -->
                  {{ node.label }}
                </span>
                <!-- :style="setNodeStyle(node)" -->
                <span
                  :style="setNodeStyle(node)"
                  class="replace-ico-expand-click"
                  @click.stop="() => expand(node, data)"
                >
                  <i class="has-sibling-is-expand" :style="computeBlanckNodeHeight(node)" v-if="node.nextSibling"> </i>
                </span>
              </span>
            </el-tree>
          </div>
        </div>
      </el-dropdown-menu>
    </el-dropdown>
  </div>
</template>
<script>
export default {
  props: {
    type: {
      type: String,
      default: 'input',
    },
    value: {
      type: [String, Array],
      default: '',
    },
    treeData: { type: Array, default: (_) => [] },
    treeid: { type: String, default: (_) => 'el_tree' }, // 给组件最外层元素定一个唯一的id名用于dom操作准确定位
    defaultCheckedKeys: { type: Array, default: (_) => [] },
    highlightCurrent: { type: Boolean, default: false },
    isDisabledHidden: { type: Boolean, default: false }, // 当checkbox禁用时是否隐藏掉,默认不隐藏以免影响到原生功能
    checkStrictly: { type: Boolean, default: false },
    nodeKey: { type: String, default: 'id' },
    currentNodeKey: { type: [String, Number], default: '' },
    expandedNodes: { type: Array, default: (_) => [] },
    checkedNodes: { type: Array, default: (_) => [] },
    showCheckbox: { type: Boolean, default: false },
    defaultProps: {
      type: Object,
      default: (_) => ({
        children: 'children',
        label: 'id',
      }),
    },
    iconRequire: {
      type: Object,
      default: (_) => ({
        keyword: 'type',
        style: {
          agent: require('@/assets/images/ucenter/market.png'),
          shop: require('@/assets/images/ucenter/store.png'),
          department: require('@/assets/images/ucenter/department.png'),
          team: require('@/assets/images/ucenter/team.png'),
          oppein: require('@/assets/images/ucenter/oppein.png'),
          member: require('@/assets/images/ucenter/member.png'),
          other: require('@/assets/images/ucenter/position.png'),
        },
      }),
    },
    nodeClick: { type: Function, default: (_) => {} },
    setIconColor: {
      type: Function,
      default: (_) => {
        return false
      },
    }, // 设置每一行的icon字体颜色 可根据每行的node设置
    iconType: { type: String, default: 'image' }, // icon展示类型: image、class 默认image图标
    disabled: { type: Boolean, default: false },
    placeholder: { type: String, default: '请选择' },
  },
  data() {
    return {
      nameValue: '',
      loading: false,
      isShow: false,
      filterText: '',
      cache: {
        range: '', // 记录上一次的搜索范围条件 用于同一关键字的对比
        lightNodes: [], // 记录存放所有高亮的node 用于后面清楚高亮定位追踪
        index: 0, // 记录上一次目标元素的索引
      },
      searchFlag: true, // 防止频繁搜索，在搜索执行完成之前给点击事件上一把锁
      // 提示图标
      tipsList: [
        { type: 'agent', name: '商场' },
        { type: 'shop', name: '门店' },
        { type: 'department', name: '部门' },
        { type: 'team', name: '小组' },
        { type: 'member', name: '人员' },
        { type: 'position', name: '岗位' },
      ],
    }
  },
  watch: {
    filterText(val) {
      this.$refs.elTree.filter(val)
    },
    value: {
      handler(v) {
        if (v) {
          this.$nextTick(() => {
            this.setCurrentKey(this.value)
          })
        }
      },
      immediate: true,
      deep: true,
    },
  },
  methods: {
    handlerClick(event) {
      window.event ? (window.event.cancelBubble = true) : event.stopPropagation()
      if (this.disabled) return false
      setTimeout(() => {
        this.$refs.focus.focus()
      }, 100)
      this.$emit('onClick')
    },
    // 根据icon类型、数据类型获取对应icon
    handlerIcon(type) {
      let key = this.iconConfig[this.iconType][type]
      key = key || this.iconConfig[this.iconType]['default']
      if (this.iconType === 'image') {
        return `background-image:url(${key});`
      } else if (this.iconType === 'class') {
        return key
      }
    },
    filterNode(value, data) {
      if (!value) return true
      return data[this.defaultProps.label].indexOf(value) !== -1
    },
    setCurrentKey(keyValue) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.setCurrentKey(keyValue)
      }
    },
    setNodeStyle(node) {
      // 根据节点的特性设置样式
      let position = ''
      if (node.level === 1) {
        if (!node.isLeaf) {
          if (node.nextSibling && !node.previousSibling) {
            position = `background-position:7px ${node.expanded ? -80 : 8}px;`
          } else if (node.nextSibling && node.previousSibling) {
            position = `background-position:7px ${!node.expanded ? -23 : -108}px;`
          } else if (!node.nextSibling && node.previousSibling) {
            position = `background-position:7px ${!node.expanded ? -52 : -138}px;`
          } else {
            position = `background-position:${!node.expanded ? -78 : -116}px -23px;`
          }
        } else {
          if (node.nextSibling && !node.previousSibling) {
            position = `background-position:-75px -50px;`
          } else if (node.nextSibling && node.previousSibling) {
            position = `background-position:-87px -112px;`
          } else if (!node.nextSibling && node.previousSibling) {
            position = `background-position:-104px -62px;`
          } else {
            position = `background-position:-1000px -1000px;`
          }
        }
      } else {
        if (!node.isLeaf) {
          if (node.nextSibling) {
            position = `background-position:7px ${!node.expanded ? -23 : -108}px;`
          } else {
            position = `background-position:7px ${!node.expanded ? -52 : -138}px;`
          }
        } else {
          if (node.nextSibling) {
            position = `background-position:-87px -112px;`
          } else {
            position = `background-position:-104px -62px;`
          }
        }
      }
      return position
    },
    computeBlanckNodeHeight(node) {
      // 计算兄弟节点的关联虚线的长度
      let recursion = (currentNode) => {
        let num = 1
        if (!Array.isArray(currentNode.childNodes) || currentNode.childNodes.length === 0 || !currentNode.expanded) {
          return num
        }
        currentNode.childNodes.forEach((i) => {
          num += recursion(i)
        })
        return num
      }
      return `height: ${(recursion(node) - 1) * 26}px`
    },
    setIcon(node) {
      // 根据传入规则设置icon的背景图片,可以传入背景图片的路径作为icon 也可以传入iconfont类名直接使用
      let result = { style: '', class: '' }
      if (this.iconRequire.keyword) {
        let key = node.data[this.iconRequire.keyword] || 'member'
        key = key.toLowerCase()
        if (this.iconRequire.style) {
          if (this.iconRequire.style[key]) {
            result.style = `background-image:url(${this.iconRequire.style[key]});`
          } else {
            result.style = `background-image:url(${this.iconRequire.style['other']});`
          }
        }
        if (this.iconRequire.class) {
          if (this.iconRequire.class[key]) {
            result.class = `${this.iconRequire.class[key]}`
          } else {
            result.class = `${this.iconRequire.class['other']}`
          }
        }
      }
      return result
    },
    expand(node) {
      // console.log(, '查看所有节点')
      node.expanded = !node.expanded
    },
    currentChange(data, node) {
      console.log(data, node)
      this.clearLighten()
      this.nameValue = data && data[this.defaultProps.label]
      this.isShow = false
    },
    // 点击清空回调
    handleClear() {
      this.$refs.opDropdownSelect.visible = false
      this.nameValue = ''
      this.nodeClick({})
      return false
    },
    clearLighten() {
      // 清除高亮
      if (this.cache.lightNodes.length === 0) {
        return
      }
      this.cache.lightNodes.forEach((i) => {
        if (i.isLight) {
          i.isLight = false
        }
      })
      this.cache.lightNodes = []
      this.cache.range = ''
    },
    allNode() {
      // 将扁平化的树节点集合返回到外部供外部处理
      if (this.$refs.elTree && this.$refs.elTree.store && this.$refs.elTree.store._getAllNodes) {
        return this.$refs.elTree.store._getAllNodes()
      }
      return null
    },
    getNode(keyOrData) {
      if (this.$refs.elTree && this.$refs.elTree.getNode) {
        return this.$refs.elTree.getNode(keyOrData)
      }
    },
    findNodeBykey(key) {
      // 根据唯一的key定位到该节点
      if (!this.searchFlag) {
        return
      }
      this.searchFlag = false
      let relativeExpanded = (node) => {
        if (!node.expanded) {
          node.expanded = true
        }
        if (node.parent && node.parent.key) {
          relativeExpanded(node.parent)
        }
      }
      if (this.$refs.elTree && key) {
        this.$nextTick((_) => {
          this.$refs.elTree.setCurrentKey(key)
          let currentData = this.$refs.elTree.getCurrentNode()
          if (currentData) {
            let current = this.getNode(currentData.id)
            relativeExpanded(current)
            this.nodeClick(currentData, current)
          }
          setTimeout((_) => {
            let targets = document.querySelectorAll(`#${this.treeid} .is-current`)
            let tree = document.getElementById(`${this.treeid}`)
            let treeBox = tree.parentNode
            if (targets && targets[0]) {
              let boundingClientRectP = tree.getBoundingClientRect()
              let boundingClientRectT = targets[0].getBoundingClientRect()
              let clintY = Math.abs(boundingClientRectT.top - boundingClientRectP.top)
              let clintX = Math.abs(boundingClientRectT.left - boundingClientRectP.left)
              treeBox.scrollTop = clintY - 50
              treeBox.scrollLeft = clintX - 5
            }
            if (!this.searchFlag) {
              this.searchFlag = true
            }
          }, 500)
        })
      } else {
        if (!this.searchFlag) {
          this.searchFlag = true
        }
      }
    },

    searchNode(range, needcollapse) {
      // 根据关键字搜索节点区别于过滤,属于element-ui没有的功能 效果为高亮显示
      // range必须限定为字符串或者是node-key组成的数组
      if (!this.searchFlag) {
        return
      }
      this.searchFlag = false
      let [parent, keyword, isDiff] = [range, '', true]
      if (Array.isArray(range)) {
        keyword = 'key'
      } else if (typeof range === 'number' || typeof range === 'string') {
        parent = String(range).toLowerCase()
        keyword = 'label'
      } else {
        return
      }
      let relativeExpanded = (node, bool) => {
        node.expanded = bool
        if (node.parent && node.parent.key) {
          relativeExpanded(node.parent, bool)
        }
      }
      let funKW = (kw) => {
        if (kw === 'label') {
          if (
            (typeof this.cache.range === 'number' || typeof this.cache.range === 'string') &&
            String(this.cache.range) &&
            String(range).indexOf(String(this.cache.range)) !== -1
          ) {
            if (String(range) === String(this.cache.range)) {
              isDiff = false
            }
            this.cache.lightNodes = this.cache.lightNodes.filter((i) => {
              if (String(i[kw]).toLowerCase().indexOf(String(range).toLowerCase()) !== -1) {
                if (!i.visible && i.isLight) {
                  i.isLight = false
                } else {
                  i.isLight = true
                }
                return true
              } else {
                if (i.isLight) {
                  i.isLight = false
                }
                if (needcollapse) {
                  relativeExpanded(i, false)
                }
              }
            })
          } else {
            this.cache.lightNodes = this.$refs.elTree.store._getAllNodes().filter((i) => {
              if (range && String(i[kw]).toLowerCase().indexOf(String(range).toLowerCase()) !== -1) {
                if (!i.isLight && i.visible) {
                  this.$set(i, 'isLight', true)
                } else {
                  this.$set(i, 'isLight', false)
                }
                return true
              } else {
                if (needcollapse && i.expanded) {
                  i.expanded = false
                }
                if (i.isLight) {
                  i.isLight = false
                }
              }
            })
          }
        } else if (kw === 'key') {
          if (Array.isArray(this.cache.range) && parent.every((i) => this.cache.range.includes(i))) {
            if (parent.length === this.cache.range.length) {
              isDiff = false
            }
            this.cache.lightNodes = this.cache.lightNodes.filter((i) => {
              if (parent.includes(i[kw])) {
                if (!i.visible && i.isLight) {
                  i.isLight = false
                } else {
                  i.isLight = true
                }
                return true
              } else {
                if (i.isLight) {
                  i.isLight = false
                }
                if (needcollapse) {
                  relativeExpanded(i, false)
                }
              }
            })
          } else {
            this.cache.lightNodes = this.$refs.elTree.store._getAllNodes().filter((i) => {
              if (parent.includes(i[kw])) {
                if (!i.isLight && i.visible) {
                  this.$set(i, 'isLight', true)
                } else {
                  this.$set(i, 'isLight', false)
                }
                return true
              } else {
                if (needcollapse && i.expanded) {
                  i.expanded = false
                }
                if (i.isLight) {
                  i.isLight = false
                }
              }
            })
          }
        }
      }
      if (this.$refs.elTree && this.$refs.elTree.store && this.$refs.elTree.store._getAllNodes) {
        funKW(keyword)
      }
      if (this.cache.lightNodes.length > 0) {
        this.cache.lightNodes.forEach((i) => {
          relativeExpanded(i, true)
        })
        this.$nextTick((_) => {
          let targets = document.querySelectorAll(`#${this.treeid} .light-text`)
          let tree = document.getElementById(`${this.treeid}`)
          let treeBox = tree.parentNode
          if (!isDiff) {
            if (this.cache.index >= this.cache.lightNodes.length - 1 || typeof this.cache.index !== 'number') {
              this.cache.index = 0
            } else {
              this.cache.index++
            }
          } else {
            this.cache.index = [].findIndex.call(
              targets,
              (item) => item.innerText.trim().toLowerCase() === String(range).toLowerCase()
            )
            if (this.cache.index === -1) {
              this.cache.index = 0
            }
          }
          let target = targets[this.cache.index]
          if (target && target.scrollIntoView) {
            setTimeout((_) => {
              let boundingClientRectP = tree.getBoundingClientRect()
              let boundingClientRectT = target.getBoundingClientRect()
              let clintY = Math.abs(boundingClientRectT.top - boundingClientRectP.top)
              let clintX = Math.abs(boundingClientRectT.left - boundingClientRectP.left)
              treeBox.scrollTop = clintY - 50
              treeBox.scrollLeft = clintX - 5
              if (!this.searchFlag) {
                this.searchFlag = true
              }
            }, 600)
          } else {
            if (!this.searchFlag) {
              this.searchFlag = true
            }
            this.$message({
              message: '未搜索到相关的内容，请重新输入其它关键字。',
              duration: 2000,
              type: 'warn',
            })
          }
        })
      } else {
        if (!this.searchFlag) {
          this.searchFlag = true
        }
        this.$message({
          message: '未搜索到相关的内容，请重新输入其它关键字。',
          duration: 2000,
          type: 'warn',
        })
      }
      this.cache.range = range
    },
    filter(val) {
      return this.$refs.elTree.filter(val)
    },
    insertBefore(data, refNode) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.insertBefore(data, refNode)
      }
    },
    remove(data, refNode) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.remove(data, refNode)
      }
    },
    append(data, parentNode) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.append(data, parentNode)
      }
    },
    getCheckedKeys(leafOnly) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.getCheckedKeys(leafOnly)
      }
    },
    getCheckedNodes(leafOnly, includeHalfChecked) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.getCheckedNodes(leafOnly, includeHalfChecked)
      }
    },
    setCheckedKeys(keys, leafOnly) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.setCheckedKeys(keys, leafOnly)
      }
    },
    setChecked(keyordata, checked, deep) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.setChecked(keyordata, checked, deep)
      }
    },
  },
}
</script>
<style src="@/components/common/OpTree/style.css" scoped></style>
<style lang="postcss">
.op-tree.isDisabledHidden .el-checkbox.is-disabled {
  visibility: hidden;
}
.op-tree.el-tree--highlight-current .el-tree-node.is-current > .el-tree-node__content {
  background-color: #fbdec1;
}
.op-tree.no-icon .el-tree-node__content > .el-checkbox {
  transform: translate(24px, -3px);
  z-index: 100;
}
.op-tree .el-tree-node__content > .el-tree-node__expand-icon {
  display: none;
}
.op-tree .el-tree-node__content > .el-checkbox {
  transform: translate(48px, -3px);
  z-index: 100;
}
</style>
