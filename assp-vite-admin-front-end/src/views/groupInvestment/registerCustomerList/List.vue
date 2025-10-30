<script setup lang="tsx">
import { Download, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpImportButton, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { BASE_URL } from '~/src/router'
import { deleteGroupInvestmentRegisterCustomer, importGroupInvestmentRegisterCustomer } from './api'
import { useGroupInvestmentRegisterCustomerForm, useGroupInvestmentRegisterCustomerTable } from './composables'

defineOptions({
  name: 'GroupInvestmentRegisterCustomerList',
})

const router = useRouter()

const { searchConfig } = useGroupInvestmentRegisterCustomerForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useGroupInvestmentRegisterCustomerTable()

const opTableRef = ref()

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, ['customerName'], {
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
  router.push({
    name: 'GroupInvestmentRegisterCustomerDetail',
    params: {
      type: 'add',
    },
  })
}

async function handleDelete(row: any) {
  await deleteGroupInvestmentRegisterCustomer(row.id)
  ElMessage.success('删除成功')
  handleSearch()
}

async function handleView(row: any) {
  router.push({
    name: 'GroupInvestmentRegisterCustomerDetail',
    query: {
      id: row.id,
    },
    params: {
      type: 'view',
    },
  })
}

async function handleExport() {
  const searchParams = {
    intendedProvinceCode: '',
    intendedCityCode: '',
    intendedCountyCode: '',
    intendedBrandCategoryCode: '',
    assignType: '',
    time: '',
  }
  console.log('导出')
}

const fileLoading = ref(false)
async function handleImport(file: any) {
  fileLoading.value = true
  const { status } = await importGroupInvestmentRegisterCustomer({ file }).finally(() => {
    fileLoading.value = false
  })
  if (status) {
    ElMessage.success('导入成功')
    handleSearch()
  } else {
    ElMessage.error('导入失败')
  }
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
            <div class="ml-2 mt-2">客户登记列表</div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <op-import-button
              v-loading="fileLoading"
              class="mx-3"
              template-name="登记客户列表导入模板.xlsx"
              :template-url="`${BASE_URL}/excel/登记客户列表导入模板.xlsx`"
              @import="handleImport"
            />
            <el-button v-loading="fileLoading" :icon="Download" @click="handleExport">导出</el-button>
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
        <op-column fixed="right" header-align="center" label="操作" width="140">
          <template #default="scope">
            <div class="my-1 bg-white">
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
