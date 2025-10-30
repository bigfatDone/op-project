<template>
  <div>
    <el-tree
      :data="treeData"
      :props="defaultProps"
      node-key="id"
      default-expand-all
      highlight-current
      draggable
      @node-click="nodeClick"
      @node-drop="nodeDrop"
      :allow-drop="allowDrop"
      :expand-on-click-node="false"
      v-loading="loading"
      ref="tree"
    >
      <span class="custom-tree-node" slot-scope="{ node, data }">
        <div style="width: 100%;display: flex;justify-content: flex-start;">
          <span
            style="text-align: left;"
            class="show-ellipsis"
            :title="node.label"
            >{{ node.label }}</span
          >
        </div>
        <el-dropdown @command="handleCommand">
          <span class="el-dropdown-link">
            <i class="el-icon-more" title="更多操作" />
          </span>
          <el-dropdown-menu slot="dropdown">
            <el-dropdown-item
              icon="el-icon-plus"
              v-if="
                hasPermission('electronicBookManage_add_classify') &&
                  data.level < 5
              "
              :command="{ node: node, data, action: 'add' }"
              >新增</el-dropdown-item
            >
            <el-dropdown-item
              icon="el-icon-edit"
              v-if="
                node.level != 1 &&
                  hasPermission('electronicBookManage_add_classify')
              "
              :command="{ node: node, data, action: 'edit' }"
              divided
              >编辑</el-dropdown-item
            >
            <el-dropdown-item
              icon="el-icon-delete"
              v-if="
                node.level != 1 &&
                  hasPermission('electronicBookManage_delete_classify')
              "
              :command="{ node: node, data, action: 'delete' }"
              divided
              >删除</el-dropdown-item
            >
          </el-dropdown-menu>
        </el-dropdown>
      </span>
    </el-tree>
  </div>
</template>
<script>
import activity from "@/api/activity";
import { Message, MessageBox } from "element-ui";

import {
  defineComponent,
  ref,
  onMounted,
  toRefs,
  getCurrentInstance
} from "vue-demi";
import Permission from "@/mixins/permission.js";
import AddClassify from "@/views/electronicBook/components/AddClassify";
export default defineComponent({
  name: "AsideClassify",
  mixins: [Permission],

  setup(props, { emit }) {
    const loading = ref(false);
    const vm = getCurrentInstance();
    const defaultProps = ref({
      children: "children",
      label: "name"
    });
    const treeData = ref([]);
    function search() {
      const params = {
        businessType: "E_BOOK",
        pageSize: 100,
        pageNo: 1
      };
      loading.value = true;
      activity
        .getCategoryList(params)
        .then(res => {
          treeData.value = [
            {
              id: "0",
              name: "全部分类",
              level: 0,
              children: res.data
            }
          ];
        })
        .finally(() => (loading.value = false));
    }
    function handleCommand({ node, data, action }) {
      switch (action) {
        case "add":
          AddClassify({
            detail: { ...data },
            title: "新增分类",
            type: action
          }).then(form => {
            loading.value = true;
            const params = {
              parentId: data.id,
              name: form.name,
              level: data.level + 1,
              businessType: "E_BOOK"
            };
            activity.createCategory(params).then(res => {
              if (res.status) {
                loading.value = false;
                Message.success("新增分类成功");
                search();
              }
            });
          });
          break;
        case "edit":
          AddClassify({
            detail: { ...data },
            title: "编辑分类",
            type: action
          }).then(form => {
            loading.value = true;
            const params = [
              {
                id: data.id,
                name: form.name
              }
            ];
            activity.updateCategory(params).then(res => {
              if (res.status) {
                loading.value = false;
                Message.success("编辑分类成功");
                search();
              }
            });
          });
          break;
        case "delete":
          deleteOne(data);
          break;
        default:
          break;
      }
    }
    function deleteOne(data) {
      MessageBox.confirm(
        `${data.name}删除后将对已添加该分类的电子书籍产生影响且不可恢复，是否继续？`,
        `是否删除${data.name}`,
        {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        loading.value = true;
        activity.deleteCategory([data.id]).then(res => {
          if (res.status) {
            loading.value = false;
            Message.success("删除分类成功");
            search();
          }
        });
      });
    }
    function allowDrop(draggingNode, dropNode, type) {
      return (
        vm.proxy.hasPermission("electronicBookManage_drap_classify") &&
        draggingNode.level === dropNode.level &&
        type !== "inner"
      );
    }
    function nodeDrop(draggingNode, dropNode, type) {
      // draggingNode当前节点
      // dropNode目标节点
      console.log(draggingNode, dropNode, type);
      console.log(findNodeById(treeData.value[0], draggingNode.data.parentId));
      loading.value = true;
      const params = [];
      let peek = findNodeById(treeData.value[0], dropNode.data.parentId);
      peek.children.forEach((item, index) => {
        params.push({
          id: item.id,
          orderNo: index + 1
        });
      });
      activity.updateCategory(params).then(res => {
        if (res.status) {
          loading.value = false;
          Message.success("分类排序成功");
          search();
        }
      });
    }
    function nodeClick(data) {
      emit("selectClassify", [data]);
    }
    function findNodeById(node, targetId) {
      if (node.id === targetId) {
        return node;
      }
      if (node.children == null) node.children = [];
      for (let child of node.children) {
        const result = findNodeById(child, targetId);
        if (result) {
          return result;
        }
      }

      return null;
    }
    search();
    return {
      defaultProps,
      treeData,
      handleCommand,
      allowDrop,
      nodeDrop,
      nodeClick,
      loading
    };
  }
});
</script>
<style scoped>
div[aria-invalid="true"] >>> .el-input__inner,
div[aria-invalid="true"] >>> .el-input__inner:focus {
  border-color: #f56c6c;
}
.is-ie-explorer {
  margin-right: 25px;
}

div.tree-button-group i {
  cursor: pointer;
  display: inline;
  font-size: 18px;
  font-weight: bold;
  margin-right: 10px;
}

div.tree-button-group i:hover {
  color: lightcoral;
}

div.tree-header {
  min-height: 30px;
  justify-content: space-between;
}
::v-deep div.tree-header .el-input {
  width: 50%;
}

.tree-button-group {
  margin-left: 10px;
}

div.tree-header >>> .el-input__inner {
  border-width: 0;
  padding-right: 0;
}

.custom-tree-node {
  width: calc(100% - 40px);
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 15px;
}

.custom-tree-node i {
  visibility: hidden;
  font-weight: bold;
}

.custom-tree-node:hover i {
  visibility: visible;
}

::v-deep .show-ellipsis {
  display: block;
  width: calc(100% - 25px);
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
</style>
