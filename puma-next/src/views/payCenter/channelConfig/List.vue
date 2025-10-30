<script setup lang="tsx">
import { Plus, Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
import { deletePaymentChannelConfig } from './api'
import { usePaymentChannelConfigForm, usePaymentChannelConfigTable } from './composables'

import { useBindDialog } from './components/BindChannelDialog'
import { useDetailDialog } from './components/DetailDialog'
const { openDetailDialog } = useDetailDialog()
const { openBindDialog } = useBindDialog()

const { searchConfig } = usePaymentChannelConfigForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = usePaymentChannelConfigTable()

const opTableRef = ref()

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, ['channelType'], {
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
}

// 新增
async function handleAdd() {
  const { status } = await openDetailDialog('add')
  if (status) {
    handleSearch()
  }
}

async function handleBind(row: any) {
  const { status } = await openBindDialog('edit', row)
  if (status) {
    handleSearch()
  }
}

async function handleEdit(row: any) {
  const { status } = await openDetailDialog('edit', row)
  if (status) {
    handleSearch()
  }
}

async function handleDelete(row: any) {
  const { status } = await deletePaymentChannelConfig(row.id)
  if (status) {
    ElMessage.success('删除成功')
    handleSearch()
  }
}

async function handleView(row: any) {
  openDetailDialog('view', row)
}
async function handleExport() {
  console.log('导出')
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
          <el-col :span="6">
            <div class="ml-2 mt-2"></div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table ref="opTableRef" :bottom-offset="100" :data="data" :loading="loading" :table-id="tableId">
        <op-column
          v-for="column in header"
          :key="column.prop"
          align="center"
          :label="column.label"
          :prop="column.prop"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="200">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button plain size="small" type="primary" @click="handleBind(scope.row)">关联</el-button>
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
    </el-card>
  </div>
</template>

<style lang="postcss">
.base-table {
  .search-area {
    margin-bottom: 10px;
    .el-card__body {
      padding: 10px 14px 4px 14px;
    }
  }
  .table-area {
    .el-card__body {
      padding: 10px 14px 10px 14px;
    }
    .el-card__header {
      padding: 14px 14px 8px 14px;
      border-bottom: 0px;
    }
  }
}
</style>
