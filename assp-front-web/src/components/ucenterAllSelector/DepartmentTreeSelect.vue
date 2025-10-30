<template>
  <div>
    <tree-search
      placeholder="请输入要搜索的部门"
      ref="treeSearch"
      isDisabledHidden
      :defaultFilterable="false"
      :otherCondition="otherCondition"
      treeid="roles-menu-tree"
      :treeData="departments"
      :iconRequire="iconRequire"
      show-checkbox
      @check="checkHandle"
      :min-height="383"
      :max-height="383"
      :loading="loading"
    ></tree-search>
  </div>
</template>
<script>
import treeSearch from "./components/OpTree/treeSearch";
import uc from "@/api/uc";
import { dropRepeat } from "@/helper/tool";
export default {
  components: {
    treeSearch
  },
  props: {
    selectList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      iconRequire: {
        keyword: "id",
        class: {
          other: "el-icon-office-building"
        }
      },
      loading: false,
      departments: [],
      departmentList: []
    };
  },
  computed: {
    mapDepartmentsKeys: function() {
      let fun = (list, arr) => {
        let empty = [];
        if (Array.isArray(arr)) {
          empty = arr;
        }
        if (Array.isArray(list)) {
          list.forEach(i => {
            if (i.id) {
              empty.push({
                id: i.id || ""
              });
            }
            if (Array.isArray(i.children)) {
              fun(i.children, empty);
            }
          });
        }
        return empty;
      };
      let arr = dropRepeat(
        fun(JSON.parse(JSON.stringify(this.selectList))),
        "id"
      );
      return arr.filter(i => i.id).map(i => i.id);
    }
  },
  mounted() {
    this.setOppeinTree();
  },
  methods: {
    deleteItem(item) {
      let checkNode = this.$refs.treeSearch.getNode(item.id);
      checkNode.checked = false;
      this.setNodeCheckCollect(checkNode);
      this.checkTreeToSelect();
    },
    async setOppeinTree() {
      if (
        !(Array.isArray(this.departmentList) && this.departmentList.length > 0)
      ) {
        try {
          this.loading = true;
          let res = await uc.getOppeinTree({
            orgType: "OPPEIN",
            dataType: "department"
          });
          this.departmentList = res.data.departmentList;
          this.loading = false;
        } catch (err) {
          console.log(err, "获取失败");
        }
        // dataType可以筛选范围'position,department'
        this.installTree(this.departmentList);
      } else {
        this.installTree(this.departmentList);
      }
    },
    installTree(list) {
      let formatTree = lists => {
        let formatFun = (ys, json, id, pid) => {
          let len = json.length;
          while (len > 0) {
            len--;
            let oo = json[len];
            if (ys[id] === oo[pid]) {
              ys.children = ys.children || [];
              ys.children.push(oo);
              json.splice(len, 1);
            }
          }
        };
        let treeList = lists.slice(0);
        for (let item of lists) {
          formatFun(item, treeList, "id", "superiorId");
        }
        return treeList;
      };
      let outlistExpand = (tree, box) => {
        let arr = [];
        if (Array.isArray(box)) {
          arr = box;
        }
        if (Array.isArray(tree)) {
          tree.forEach(i => {
            arr.push(i);
            if (Array.isArray(i.children) && i.children.length > 0) {
              outlistExpand(i.children, arr);
            }
          });
        }
        return arr;
      };
      if (!(Array.isArray(this.departments) && this.departments.length > 0)) {
        this.departments = formatTree(JSON.parse(JSON.stringify(list)));
      }
      setTimeout(() => {
        if (this.$refs.treeSearch) {
          this.$refs.treeSearch.setCheckedKeys(this.mapDepartmentsKeys);
          let nodes = this.$refs.treeSearch.allNode();
          let [select, ids] = [[], []];
          nodes.forEach(i => {
            if (i.level < 3 && !i.expanded) {
              i.expanded = false;
            }
            if (i.checked && i.key && !ids.includes(i.key)) {
              select.push(i);
              ids.push(i.key);
            }
          });
          this.checkTreeToSelect(select);
        }
      }, 100);
    },
    getOutPutFormat(list, keys, dic) {
      // 根据外界的已选数据,筛选出select中的已选数据
      let mapList = [];
      if (typeof keys === "string") {
        mapList = list.filter(i => i[keys]).map(i => i[keys]);
        return dic.filter(i => i[keys] && mapList.includes(i[keys]));
      }
      if (Array.isArray(keys)) {
        return dic.filter(i => {
          return list.some(item => {
            return keys.every(key => {
              return i[key] && item[key] && i[key] === item[key];
            });
          });
        });
      }
    },
    otherCondition(data, node, list) {
      if (!Array.isArray(list)) {
        return true;
      }
      if (data.id && list.includes(data.id)) {
        return true;
      }
      return false;
    },
    checkHandle(data, node) {
      if (data.id) {
        let checkNode = this.$refs.treeSearch.getNode(data.id);
        this.setNodeCheckCollect(checkNode);
        this.checkTreeToSelect();
      }
    },
    checkTreeToSelect(select) {
      // 左边的树结构多选联动到对应的select列表中
      if (this.timer) {
        clearTimeout(this.timer);
      }
      this.timer = setTimeout(() => {
        this.timer = null;
        let all = Array.isArray(select)
          ? select
          : this.$refs.treeSearch.allNode();
        let arr = [];
        all.forEach(i => {
          if (
            i.checked &&
            (!(i.parent && i.parent.key) || (i.parent && !i.parent.checked))
          ) {
            if (i.data) {
              arr.push(i.data);
            }
          }
        });
        this.$emit("update:selectList", arr);
      }, 1000);
    },
    setNodeCheckCollect(node) {
      // 制定联动规则  通过上下级的递归完成勾选和去除勾选的操作
      // 这里不建议上下级混到一起递归  这样容易造成递归中的死循环因为上级和下级都是互相关联
      let recursionDown = nodes => {
        if (Array.isArray(nodes.childNodes) && nodes.childNodes.length > 0) {
          nodes.childNodes.forEach(i => {
            if (i.checked !== nodes.checked) {
              i.checked = nodes.checked;
            }
            recursionDown(i);
          });
        }
      };
      let recursionUp = nodes => {
        if (nodes.checked) {
          if (nodes.parent && nodes.parent.key) {
            if (
              Array.isArray(nodes.parent.childNodes) &&
              nodes.parent.childNodes.length > 0
            ) {
              let allChecked = nodes.parent.childNodes.every(i => i.checked);
              nodes.parent.checked = !!allChecked;
            }
            recursionUp(nodes.parent);
          }
        } else {
          if (nodes.parent && nodes.parent.key && nodes.parent.checked) {
            nodes.parent.checked = false;
            recursionUp(nodes.parent);
          }
        }
      };
      recursionUp(node);
      recursionDown(node);
    }
  }
};
</script>
<style lang="scss" scoped></style>
