<script setup lang="tsx">
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { onMounted, ref } from 'vue'
import { Refresh, Search } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { useStoreStoreFlowConfigForm, useStoreStoreFlowConfigTable } from './composables'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
import { STORE_FLOW_CONFIG_EDIT, STORE_FLOW_CONFIG_VIEW, STORE_FORM_CONFIG_EDIT } from '/@/views/store/storeManage/composables/constant.ts'

defineOptions({
  name: 'StoreFlowConfigList',
})

const router = useRouter()
useUcPermissionWithAppCode('UCENTER')

const { searchConfig } = useStoreStoreFlowConfigForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination } = useStoreStoreFlowConfigTable()

const opTableRef = ref()

// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(
  searchConfig,
  ['belongMarketClassify', 'processType'],
  {
    componentId: tableId,
  }
)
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

function handleReset() {
  resetParams()
  handleSearch()
}

function handleEdit(row: any) {
  router.push({
    name: 'StoreFlowConfigDetail',
    query: {
      procdefId: row.processDefinitionId,
      belongMarketClassifyName: row.belongMarketClassifyName,
      processTypeName: row.processTypeName,
      type: 1,
    },
  })
}

function handleView(row: any) {
  router.push({
    name: 'StoreFlowConfigDetail',
    query: {
      procdefId: row.processDefinitionId,
      belongMarketClassifyName: row.belongMarketClassifyName,
      processTypeName: row.processTypeName,
      type: 0,
    },
  })
}

onMounted(() => {
  handleSearch()
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row :gutter="10">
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
            <!--            <el-button :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>-->
            <!--            <op-import-button class="mx-3" @import="handleImport" />-->
            <!--            <el-button :icon="Download" @click="handleExport">导出</el-button>-->
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table ref="opTableRef" :bottom-offset="100" :data="data" :loading="loading" :table-id="tableId">
        <op-column
          v-for="column in header"
          :key="column.property"
          align="center"
          :label="column.label"
          :prop="column.property"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="140">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button v-permissions:UCENTER="STORE_FLOW_CONFIG_EDIT" plain size="small" type="primary" @click="handleEdit(scope.row)">
                编辑
              </el-button>
              <el-button v-permissions:UCENTER="STORE_FLOW_CONFIG_VIEW" size="small" @click="handleView(scope.row)">查看</el-button>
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
