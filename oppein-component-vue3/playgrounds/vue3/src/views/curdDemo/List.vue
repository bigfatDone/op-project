<script setup lang="tsx">
import { OpAdvanceSearch, OpColumn, OpImportButton, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { onMounted, ref } from 'vue'
import { Download, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useCurdDemoForm, useCurdDemoTable } from './composables'
import { useDetailDialog } from './component/DetailDialog'
// 详情弹窗

const { openDetailDialog } = useDetailDialog()

const router = useRouter()

const { searchConfig } = useCurdDemoForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useCurdDemoTable()

const opTableRef = ref()

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams, currentActiveCondition } = OpAdvanceSearch(searchConfig, ['name'], {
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
  search(params)
}

async function handleReset() {
  resetParams()
  handleSearch()
  console.log('重置')
}

// 新增
async function handleAdd() {
  router.push({
    name: 'CurdDemoDetail',
    params: {
      type: 'add',
    },
  })
}

async function handleEdit(row: any) {
  openDetailDialog('edit', row)
  // router.push({
  //   name: 'CurdDemoDetail',
  //   query: {
  //     id: row.id,
  //   },
  //   params: {
  //     type: 'edit',
  //   },
  // })
}

async function handleDelete(row: any) {
  console.log('删除', row)
}

async function handleView(row: any) {
  openDetailDialog('view', row)
  // router.push({
  //   name: 'CurdDemoDetail',
  //   query: {
  //     id: row.id,
  //   },
  //   params: {
  //     type: 'view',
  //   },
  // })
}
async function handleExport() {
  console.log('导出', currentActiveCondition.value)
}
async function handleImport(file: any) {
  console.log('导入', file)
}

onMounted(() => {
  handleSearch()
})
</script>

<template>
  <div class="base-table">
    <el-card shadow="hover" class="search-area">
      <el-row :gutter="10">
        <SimpleCondition />
        <el-col :lg="8" :md="24" :sm="24" :xl="8" :xs="24">
          <div class="text-right lt-xl:mt-2">
            <el-button :icon="Search" type="primary" plain @click="handleSearch">
              搜索
            </el-button>
            <AdvanceButton class="mx-2" @click="handleAdvanceSearch" />
            <el-button :icon="Refresh" plain @click="handleReset">
              重置
            </el-button>
          </div>
        </el-col>
      </el-row>
    </el-card>
    <el-card shadow="hover" class="table-area">
      <template #header>
        <div class="w-full">
          <el-row :gutter="10">
            <el-col :span="6">
              <div class="ml-2 mt-2">
                <!-- 客户登记列表 -->
              </div>
            </el-col>
            <el-col :span="18" class="text-right">
              <el-button :icon="Plus" type="primary" plain @click="handleAdd">
                新增
              </el-button>
              <OpImportButton class="mx-3" @import="handleImport" />
              <el-button :icon="Download" @click="handleExport">
                导出
              </el-button>
              <OpTableHeaderConfig class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
            </el-col>
          </el-row>
        </div>
      </template>
      <OpTable ref="opTableRef" :data="data" :table-id="tableId" :loading="loading" :bottom-offset="100">
        <OpColumn
          v-for="column in header"
          :key="column.prop"
          align="center"
          :width="column.width"
          :type="column.type"
          :label="column.label"
          :prop="column.prop"
        />
        <OpColumn
          fixed="right"
          label="操作"
          header-align="center"
          width="200"
        >
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button
                size="small"
                type="primary"
                plain
                @click="handleEdit(scope.row)"
              >
                编辑
              </el-button>
              <el-button size="small" @click="handleView(scope.row)">
                查看
              </el-button>
              <el-popconfirm width="200px" title="确定删除该数据吗？" @confirm="handleDelete(scope.row)">
                <template #reference>
                  <el-button type="danger" size="small" plain>
                    删除
                  </el-button>
                </template>
              </el-popconfirm>
            </div>
          </template>
        </OpColumn>
      </OpTable>
      <div class="flex justify-end">
        <el-pagination
          v-model:page-size="pagination.pageSize"
          v-model:current-page="pagination.pageNo"
          background
          layout="total, prev, pager, next, sizes"
          :total="total"
          class="mt-2"
          @change="paginationSearch"
        />
      </div>
    </el-card>
  </div>
</template>
