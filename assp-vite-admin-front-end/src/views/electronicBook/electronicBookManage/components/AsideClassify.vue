<script setup lang="tsx">
import { useCreateApi } from '@oppein-component-plus/hooks'
import { getCurrentInstance, ref } from 'vue'
import type { DialogParams, DialogResult } from './AddClassify'
import DemoDialog from './AddClassify'
import { getCategoryList } from '/@/api/activity.ts'

const emit = defineEmits(['selectClassify'])
const [AddClassify] = useCreateApi<DialogResult, DialogParams>(DemoDialog)

const loading = ref(false)
const vm = getCurrentInstance()
const defaultProps = ref({
  children: 'children',
  label: 'name',
})
const treeData = ref<any>([])
function search() {
  const params = {
    businessType: 'E_BOOK',
    pageSize: 100,
    pageNo: 1,
  }
  loading.value = true
  getCategoryList(params)
    .then((res) => {
      treeData.value = [
        {
          id: '0',
          name: '全部分类',
          level: 0,
          children: res.data,
        },
      ]
    })
    .finally(() => (loading.value = false))
}
// function handleCommand({ node, data, action }) {
//   switch (action) {
//     case 'add': {
//       AddClassify.start({
//         detail: { ...data },
//         title: '新增分类',
//         type: action,
//       }).then((form) => {
//         loading.value = true
//         const params = {
//           parentId: data.id,
//           name: form.name,
//           level: data.level + 1,
//           businessType: 'E_BOOK',
//         }
//         activity.createCategory(params).then((res) => {
//           if (res.status) {
//             loading.value = false
//             Message.success('新增分类成功')
//             search()
//           }
//         })
//       })
//       break
//     }
//     case 'edit': {
//       AddClassify.start({
//         detail: { ...data },
//         title: '编辑分类',
//         type: action,
//       }).then((form) => {
//         loading.value = true
//         const params = [
//           {
//             id: data.id,
//             name: form.name,
//           },
//         ]
//         activity.updateCategory(params).then((res) => {
//           if (res.status) {
//             loading.value = false
//             Message.success('编辑分类成功')
//             search()
//           }
//         })
//       })
//       break
//     }
//     case 'delete': {
//       deleteOne(data)
//       break
//     }
//     default: {
//       break
//     }
//   }
// }
// function deleteOne(data) {
//   MessageBox.confirm(`${data.name}删除后将对已添加该分类的电子书籍产生影响且不可恢复，是否继续？`, `是否删除${data.name}`, {
//     confirmButtonText: '确定',
//     cancelButtonText: '取消',
//     type: 'warning',
//   }).then(() => {
//     loading.value = true
//     activity.deleteCategory([data.id]).then((res) => {
//       if (res.status) {
//         loading.value = false
//         Message.success('删除分类成功')
//         search()
//       }
//     })
//   })
// }
// function allowDrop(draggingNode, dropNode, type) {
//   return vm.proxy.hasPermission('electronicBookManage_drap_classify') && draggingNode.level === dropNode.level && type !== 'inner'
// }
// function nodeDrop(draggingNode, dropNode, type) {
//   // draggingNode当前节点
//   // dropNode目标节点
//   console.log(draggingNode, dropNode, type)
//   console.log(findNodeById(treeData.value[0], draggingNode.data.parentId))
//   loading.value = true
//   const params = []
//   let peek = findNodeById(treeData.value[0], dropNode.data.parentId)
//   peek.children.forEach((item, index) => {
//     params.push({
//       id: item.id,
//       orderNo: index + 1,
//     })
//   })
//   activity.updateCategory(params).then((res) => {
//     if (res.status) {
//       loading.value = false
//       Message.success('分类排序成功')
//       search()
//     }
//   })
// }
// function nodeClick(data) {
//   emit('selectClassify', [data])
// }
// function findNodeById(node, targetId) {
//   if (node.id === targetId) {
//     return node
//   }
//   if (node.children == null) node.children = []
//   for (let child of node.children) {
//     const result = findNodeById(child, targetId)
//     if (result) {
//       return result
//     }
//   }

//   return null
// }
// search()
</script>

<template>
  <div>
    <!-- <el-tree
      ref="tree"
      v-loading="loading"
      :allow-drop="allowDrop"
      :data="treeData"
      default-expand-all
      draggable
      :expand-on-click-node="false"
      highlight-current
      node-key="id"
      :props="defaultProps"
      @node-click="nodeClick"
      @node-drop="nodeDrop"
    >
      <template #default="{ node, data }">
        <div class="custom-tree-node">
          <div style="display: flex; justify-content: flex-start; width: 100%">
            <span class="show-ellipsis" style="text-align: left" :title="node.label">
              {{ node.label }}
            </span>
          </div>
          <el-dropdown @command="handleCommand">
            <span class="el-dropdown-link">
              <el-icon><more /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item :command="{ node: node, data, action: 'add' }" :icon="Plus">新增</el-dropdown-item>
                <el-dropdown-item
                  v-if="node.level != 1 && hasPermission(['electronicBookManage_add_classify'])"
                  :command="{ node: node, data, action: 'edit' }"
                  divided
                  :icon="Edit"
                >
                  编辑
                </el-dropdown-item>
                <el-dropdown-item
                  v-if="node.level != 1 && hasPermission(['electronicBookManage_delete_classify'])"
                  :command="{ node: node, data, action: 'delete' }"
                  divided
                  :icon="Delete"
                >
                  删除
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </template>
    </el-tree> -->
  </div>
</template>
<style lang="postcss" scoped>
div.tree-header {
  justify-content: space-between;
  min-height: 30px;
}
::v-deep div.tree-header .el-input {
  width: 50%;
}

.tree-button-group {
  margin-left: 10px;
}

div.tree-header >>> .el-input__inner {
  padding-right: 0;
  border-width: 0;
}

.custom-tree-node {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  width: calc(100% - 40px);
  padding-right: 15px;
  font-size: 14px;
}

.custom-tree-node i {
  font-weight: bold;
  visibility: hidden;
}

.custom-tree-node:hover i {
  visibility: visible;
}

::v-deep .show-ellipsis {
  display: block;
  width: calc(100% - 25px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
