<script setup lang="tsx">
import { Download, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpImportButton, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { onMounted, ref } from 'vue'
import AsideClassify from './components/AsideClassify.vue'
import { useElectronicBookManageForm, useElectronicBookManageTable } from './composables'
const { formConfig } = useElectronicBookManageForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useElectronicBookManageTable()

const opTableRef = ref()
const categoryIdList = ref<any[]>([])

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(formConfig, ['name'], {
  componentId: tableId,
})
async function handleAdvanceSearch() {
  const res = await getAdvanceParams()
  if (res.status) {
    search(res.data)
  }
}

async function handleSearch() {
  const { data: params } = await getSimpleParams()
  // params.categoryIdList = categoryIdList.value
  search(params)
}

async function handleReset() {
  resetParams()
  handleSearch()
  console.log('重置')
}

// 新增
async function handleAdd() {
  console.log('新增')
}

async function handleEdit(row: any) {
  console.log('编辑', row)
}

async function handleDelete(row: any) {
  console.log('删除', row)
}

async function handleView(row: any) {
  console.log('查看', row)
}
async function handleExport() {
  console.log('导出')
}
async function handleImport(file: any) {
  console.log('导入', file)
}
function selectClassify(tree: any) {
  let treeIds: any[] = []
  function getTreeId(children: any) {
    children.forEach((item: any) => {
      if (item.children && item.children.length > 0) {
        getTreeId(item.children)
      }
      treeIds.push(item.id)
    })
  }
  getTreeId(tree)
  categoryIdList.value = treeIds
  handleSearch()
}
onMounted(() => {
  handleSearch()
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row class="mb-2" :gutter="10">
        <simple-condition />
        <el-col :lg="8" :md="24" :sm="24" :xl="8" :xs="24">
          <div class="text-right lt-xl:mt-2">
            <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
            <advance-button class="mx-2" @click="handleAdvanceSearch" />
            <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
          </div>
        </el-col>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <el-row class="w-full" :gutter="10">
          <el-col :span="5">
            <div class="ml-2 mt-2"></div>
          </el-col>
          <el-col class="text-right" :span="19">
            <el-button :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <op-import-button class="mx-3" @import="handleImport" />
            <el-button :icon="Download" @click="handleExport">导出</el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <el-row class="w-full" :gutter="10">
        <el-col :span="5">
          <aside-classify @select-classify="selectClassify" />
        </el-col>
        <el-col :span="19">
          <op-table ref="opTableRef" :bottom-offset="100" :data="data" :loading="loading" :table-id="tableId">
            <op-column
              v-for="column in header"
              :key="column.prop"
              align="center"
              :label="column.label"
              :prop="column.prop"
              :template="column.template"
              :type="column.type"
              :width="column.width"
            />
            <op-column fixed="right" header-align="center" label="操作" width="200">
              <template #default="scope">
                <div class="my-1 bg-white">
                  <el-button plain size="small" type="primary" @click="handleEdit(scope.row)">编辑</el-button>
                  <el-button size="small" @click="handleView(scope.row)">查看</el-button>
                  <el-popconfirm title="确定删除该数据吗？" width="200px" @confirm="handleDelete(scope.row)">
                    <template #reference>
                      <el-button plain size="small" type="danger">删除</el-button>
                    </template>
                  </el-popconfirm>
                </div>
              </template>
            </op-column>
          </op-table>
          <div class="flex justify-end">
            <el-pagination
              v-model:current-page="pagination.pageNo"
              v-model:page-size="pagination.pageSize"
              background
              class="mt-2"
              layout="total, prev, pager, next, sizes"
              :total="total"
              @change="paginationSearch"
            />
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>
