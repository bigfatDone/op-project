<!--针对el-tree组件做了一些定制化的封装 可以根据data内部的属性放入不同的样式图标规则由使用的人来定 其他功能保持不变,调什么方法直接prop传进来-->
<template>
  <el-tree
    class="op-tree op-inline-block"
    :class="{
      'no-icon': !iconRequire.keyword,
      isDisabledHidden: isDisabledHidden
    }"
    ref="elTree"
    :id="treeid"
    icon-class="el-icon-menu"
    :data="treeData"
    :props="defaultProps"
    :expand-on-click-node="false"
    @node-click="nodeClick"
    @check="$emit('check', arguments[0], arguments[1])"
    @check-change="
      $emit('checkChange', arguments[0], arguments[1], arguments[2])
    "
    :show-checkbox="showCheckbox"
    :current-node-key="currentNodeKey"
    :highlight-current="highlightCurrent"
    :defaultCheckedKeys="checkedNodes"
    :check-strictly="checkStrictly"
    :indent="25"
    :node-key="nodeKey"
    :filter-node-method="filterNode"
    @current-change="currentChange"
    v-loading="loading"
  >
    <span
      :class="{ 'custom-node': true, 'mg-l': !showCheckbox }"
      slot-scope="{ node, data }"
    >
      <span
        class="icon-area op-text-center"
        v-if="
          iconRequire.keyword && (setIcon(node).style || setIcon(node).class)
        "
        :class="[
          setIcon(node).class,
          setIconColor(data, node) ? 'checked-color' : ''
        ]"
        :style="setIcon(node).style"
      >
      </span>
      <span
        :class="{
          'translate-y': setIcon(node).style,
          'has-checkbox': showCheckbox && !(isDisabledHidden && node.disabled),
          'light-text': node.isLight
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
        <i
          class="has-sibling-is-expand"
          :style="computeBlanckNodeHeight(node)"
          v-if="node.nextSibling"
        >
        </i>
      </span>
    </span>
  </el-tree>
</template>
<script>
export default {
  name: "OpTree",
  props: {
    loading: {
      type: Boolean,
      default: false
    },
    treeData: {
      type: Array,
      default: () => []
    },
    treeid: { type: String, default: _ => "el_tree" },
    defaultCheckedKeys: { type: Array, default: _ => [] },
    highlightCurrent: { type: Boolean, default: false },
    isDisabledHidden: { type: Boolean, default: false },
    checkStrictly: { type: Boolean, default: false },
    nodeKey: { type: String, default: "id" },
    currentNodeKey: { type: [String, Number], default: "" },
    filterNode:{
      type: Function,
      default: (value, data) => {
        if (!value) return true;
        return data.label.indexOf(value) !== -1;
      }
    },
    expandedNodes: { type: Array, default: _ => [] },
    checkedNodes: { type: Array, default: _ => [] },
    showCheckbox: { type: Boolean, default: false },
    defaultProps: {
      type: Object,
      default: _ => ({
        children: "children",
        label: "id"
      })
    },
    iconRequire: { type: Object, default: _ => ({}) },
    nodeClick: { type: Function, default: _ => {} },
    setIconColor: {
      type: Function,
      default: _ => {
        return false;
      }
    }
  },
  data() {
    return {
      cache: {
        range: "", // 记录上一次的搜索范围条件 用于同一关键字的对比
        lightNodes: [], // 记录存放所有高亮的node 用于后面清楚高亮定位追踪
        index: 0 // 记录上一次目标元素的索引
      },
      searchFlag: true // 防止频繁搜索，在搜索执行完成之前给点击事件上一把锁
    };
  },
  methods: {
    setCurrentKey(keyValue) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.setCurrentKey(keyValue);
      }
    },
    setNodeStyle(node) {
      // 根据节点的特性设置样式
      let position = "";
      if (node.level === 1) {
        if (!node.isLeaf) {
          if (node.nextSibling && !node.previousSibling) {
            position = `background-position:7px ${node.expanded ? -80 : 8}px;`;
          } else if (node.nextSibling && node.previousSibling) {
            position = `background-position:7px ${
              !node.expanded ? -23 : -108
            }px;`;
          } else if (!node.nextSibling && node.previousSibling) {
            position = `background-position:7px ${
              !node.expanded ? -52 : -138
            }px;`;
          } else {
            position = `background-position:${
              !node.expanded ? -78 : -116
            }px -23px;`;
          }
        } else {
          if (node.nextSibling && !node.previousSibling) {
            position = `background-position:-77px -50px;`;
          } else if (node.nextSibling && node.previousSibling) {
            position = `background-position:-87px -112px;`;
          } else if (!node.nextSibling && node.previousSibling) {
            position = `background-position:-104px -62px;`;
          } else {
            position = `background-position:-1000px -1000px;`;
          }
        }
      } else {
        if (!node.isLeaf) {
          if (node.nextSibling) {
            position = `background-position:7px ${
              !node.expanded ? -23 : -108
            }px;`;
          } else {
            position = `background-position:7px ${
              !node.expanded ? -52 : -138
            }px;`;
          }
        } else {
          if (node.nextSibling) {
            position = `background-position:-87px -112px;`;
          } else {
            position = `background-position:-104px -62px;`;
          }
        }
      }
      return position;
    },
    computeBlanckNodeHeight(node) {
      // 计算兄弟节点的关联虚线的长度
      let recursion = currentNode => {
        let num = 1;
        if (
          !Array.isArray(currentNode.childNodes) ||
          currentNode.childNodes.length === 0 ||
          !currentNode.expanded
        ) {
          return num;
        }
        currentNode.childNodes.forEach(i => {
          num += recursion(i);
        });
        return num;
      };
      return `height: ${(recursion(node) - 1) * 26}px`;
    },
    setIcon(node) {
      // 根据传入规则设置icon的背景图片,可以传入背景图片的路径作为icon 也可以传入iconfont类名直接使用
      let result = { style: "", class: "" };
      if (this.iconRequire.keyword) {
        let key = node.data[this.iconRequire.keyword] || "other";
        key = key.toLowerCase();
        if (this.iconRequire.style) {
          if (this.iconRequire.style[key]) {
            result.style = `background-image:url(${this.iconRequire.style[key]});`;
          } else {
            result.style = `background-image:url(${this.iconRequire.style["other"]});`;
          }
        }
        if (this.iconRequire.class) {
          if (this.iconRequire.class[key]) {
            result.class = `${this.iconRequire.class[key]}`;
          } else {
            result.class = `${this.iconRequire.class["other"]}`;
          }
        }
      }
      return result;
    },
    expand(node) {
      node.expanded = !node.expanded;
    },
    currentChange(data, node) {
      this.clearLighten();
    },
    clearLighten() {
      // 清除高亮
      if (this.cache.lightNodes.length === 0) {
        return;
      }
      this.cache.lightNodes.forEach(i => {
        if (i.isLight) {
          i.isLight = false;
        }
      });
      this.cache.lightNodes = [];
    },
    allNode() {
      // 将扁平化的树节点集合返回到外部供外部处理
      if (
        this.$refs.elTree &&
        this.$refs.elTree.store &&
        this.$refs.elTree.store._getAllNodes
      ) {
        return this.$refs.elTree.store._getAllNodes();
      }
      return null;
    },
    getNode(keyOrData) {
      if (this.$refs.elTree && this.$refs.elTree.getNode) {
        return this.$refs.elTree.getNode(keyOrData);
      }
    },
    findNodeBykey(key) {
      // 根据唯一的key定位到该节点
      if (!this.searchFlag) {
        return;
      }
      this.searchFlag = false;
      let relativeExpanded = node => {
        if (node.expanded === undefined) {
          node.expanded = false;
        }
        if (node.parent && node.parent.key) {
          relativeExpanded(node.parent);
        }
      };
      if (this.$refs.elTree && key) {
        this.$nextTick(_ => {
          this.$refs.elTree.setCurrentKey(key);
          let currentData = this.$refs.elTree.getCurrentNode();
          if (currentData) {
            let current = this.getNode(currentData.id);
            relativeExpanded(current);
            this.nodeClick(currentData, current);
          }
          setTimeout(_ => {
            let targets = document.querySelectorAll(
              `#${this.treeid} .is-current`
            );
            let tree = document.getElementById(`${this.treeid}`);
            let treeBox = tree.parentNode;
            if (targets && targets[0]) {
              let boundingClientRectP = tree.getBoundingClientRect();
              let boundingClientRectT = targets[0].getBoundingClientRect();
              let clintY = Math.abs(
                boundingClientRectT.top - boundingClientRectP.top
              );
              let clintX = Math.abs(
                boundingClientRectT.left - boundingClientRectP.left
              );
              treeBox.scrollTop = clintY - 50;
              treeBox.scrollLeft = clintX - 5;
            }
            if (!this.searchFlag) {
              this.searchFlag = true;
            }
          }, 500);
        });
      } else {
        if (!this.searchFlag) {
          this.searchFlag = true;
        }
      }
    },
    searchNode(range, needcollapse) {
      // 根据关键字搜索节点区别于过滤,属于element-ui没有的功能 效果为高亮显示
      // range必须限定为字符串或者是node-key组成的数组
      if (!this.searchFlag) {
        return;
      }
      this.searchFlag = false;
      let [parent, keyword, isDiff] = [range, "", true];
      if (Array.isArray(range)) {
        keyword = "key";
      } else if (typeof range === "number" || typeof range === "string") {
        parent = String(range).toLowerCase();
        keyword = "label";
      } else {
        return;
      }
      let relativeExpanded = (node, bool) => {
        node.expanded = bool;
        if (node.parent && node.parent.key) {
          relativeExpanded(node.parent, bool);
        }
      };
      let funKW = kw => {
        if (kw === "label") {
          if (
            (typeof this.cache.range === "number" ||
              typeof this.cache.range === "string") &&
            String(this.cache.range) &&
            String(range).indexOf(String(this.cache.range)) !== -1
          ) {
            if (String(range) === String(this.cache.range)) {
              isDiff = false;
            }
            this.cache.lightNodes = this.cache.lightNodes.filter(i => {
              if (
                String(i[kw])
                  .toLowerCase()
                  .indexOf(String(range).toLowerCase()) !== -1 &&
                i.visible
              ) {
                return true;
              } else {
                if (i.isLight) {
                  i.isLight = false;
                }
                if (needcollapse) {
                  relativeExpanded(i, false);
                }
              }
            });
          } else {
            this.cache.lightNodes = this.$refs.elTree.store
              ._getAllNodes()
              .filter(i => {
                if (
                  range &&
                  String(i[kw])
                    .toLowerCase()
                    .indexOf(String(range).toLowerCase()) !== -1 &&
                  i.visible
                ) {
                  if (!i.isLight) {
                    this.$set(i, "isLight", true);
                  }
                  return true;
                } else {
                  if (needcollapse && i.expanded) {
                    i.expanded = false;
                  }
                  if (i.isLight) {
                    i.isLight = false;
                  }
                }
              });
          }
        } else if (kw === "key") {
          if (
            Array.isArray(this.cache.range) &&
            parent.every(i => this.cache.range.includes(i))
          ) {
            if (parent.length === this.cache.range.length) {
              isDiff = false;
            }
            this.cache.lightNodes = this.cache.lightNodes.filter(i => {
              if (parent.includes(i[kw]) && i.visible) {
                return true;
              } else {
                if (i.isLight) {
                  i.isLight = false;
                }
                if (needcollapse) {
                  relativeExpanded(i, false);
                }
              }
            });
          } else {
            this.cache.lightNodes = this.$refs.elTree.store
              ._getAllNodes()
              .filter(i => {
                if (parent.includes(i[kw]) && i.visible) {
                  if (!i.isLight) {
                    this.$set(i, "isLight", true);
                  }
                  return true;
                } else {
                  if (needcollapse && i.expanded) {
                    i.expanded = false;
                  }
                  if (i.isLight) {
                    i.isLight = false;
                  }
                }
              });
          }
        }
      };
      if (
        this.$refs.elTree &&
        this.$refs.elTree.store &&
        this.$refs.elTree.store._getAllNodes
      ) {
        funKW(keyword);
      }

      if (this.cache.lightNodes.length > 0) {
        this.cache.lightNodes.forEach(i => {
          relativeExpanded(i, true);
        });
        this.$nextTick(_ => {
          let targets = document.querySelectorAll(`#${this.treeid} .light-text`);
          let tree = document.getElementById(`${this.treeid}`);
          let treeBox = tree.parentNode;
          if (!isDiff) {
            if (
              this.cache.index === this.cache.lightNodes.length - 1 ||
              typeof this.cache.index !== "number"
            ) {
              this.cache.index = 0;
            } else {
              this.cache.index++;
            }
          } else {
            this.cache.index = [].findIndex.call(
              targets,
              item =>
                item.innerText.trim().toLowerCase() ===
                String(range).toLowerCase()
            );
            if (this.cache.index === -1) {
              this.cache.index = 0;
            }
          }
          let target = targets[this.cache.index];
          if (target && target.scrollIntoView) {
            setTimeout(_ => {
              let boundingClientRectP = tree.getBoundingClientRect();
              let boundingClientRectT = target.getBoundingClientRect();
              let clintY = Math.abs(
                boundingClientRectT.top - boundingClientRectP.top
              );
              let clintX = Math.abs(
                boundingClientRectT.left - boundingClientRectP.left
              );
              treeBox.scrollTop = clintY - 50;
              treeBox.scrollLeft = clintX - 5;
              if (!this.searchFlag) {
                this.searchFlag = true;
              }
            }, 600);
          } else {
            if (!this.searchFlag) {
              this.searchFlag = true;
            }
            this.$message({
              message: "未搜索到相关的内容，请重新输入其它关键字，",
              duration: 2000,
              type: "warn"
            });
          }
        });
      } else {
        if (!this.searchFlag) {
          this.searchFlag = true;
        }
        this.$message({
          message: "未搜索到相关的内容，请重新输入其它关键字，",
          duration: 2000,
          type: "warn"
        });
      }
      this.cache.range = range;
    },
    filter(val) {
      return this.$refs.elTree.filter(val);
    },
    insertBefore(data, refNode) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.insertBefore(data, refNode);
      }
    },
    remove(data, refNode) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.remove(data, refNode);
      }
    },
    append(data, parentNode) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.append(data, parentNode);
      }
    },
    getCheckedKeys(leafOnly) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.getCheckedKeys(leafOnly);
      }
    },
    getCheckedNodes(leafOnly, includeHalfChecked) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.getCheckedNodes(leafOnly, includeHalfChecked);
      }
    },
    setCheckedKeys(keys, leafOnly) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.setCheckedKeys(keys, leafOnly);
      }
    },
    setChecked(keyordata, checked, deep) {
      if (this.$refs.elTree) {
        return this.$refs.elTree.setChecked(keyordata, checked, deep);
      }
    }
  }
}
</script>
<style src="./style.scss" lang="scss" scoped></style>
<style lang="scss">
.op-tree {
  &.isDisabledHidden {
    .el-checkbox.is-disabled {
      visibility: hidden;
    }
  }
  &.el-tree--highlight-current
    .el-tree-node.is-current
    > .el-tree-node__content {
    background-color: #c1ffc1;
  }
  &.no-icon {
    .el-tree-node__content {
      & > .el-checkbox {
        transform: translate(24px, -3px);
        z-index: 100;
      }
    }
  }
  .el-tree-node__content {
    & > .el-tree-node__expand-icon {
      display: none;
    }
    & > .el-checkbox {
      transform: translate(48px, -3px);
      z-index: 100;
    }
  }
}
</style>
