<script setup lang="tsx">
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import type { SIGN_ENUM } from '@oppein/vue-component-plus'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSignFilesDeliverDetailForm, useSignFilesDeliverDetailTable } from './composables'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'SignFilesDeliverDetailList',
})
const props = defineProps<{
  detailId?: string
}>()
useUcPermissionWithAppCode('ASSP')

const { searchConfig, userInfo, isMarket } = useSignFilesDeliverDetailForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination, listExport } = useSignFilesDeliverDetailTable()

const route = useRoute()
const router = useRouter()

const opTableRef = ref()
const modelKey = ref('ZLSJSQ')

const searchOption = searchConfig.value.map((x: any) => x.property)
// 高级搜索
const { getAdvanceParams, AdvanceButton, resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, searchOption, {
  componentId: tableId,
})
async function handleAdvanceSearch() {
  const res = await getAdvanceParams()
  if (res.status) {
    search(res.data)
  }
}

async function handleSearch(id?: any) {
  const { data: params } = await getSimpleParams()
  if (id) {
    params.queryCriterias.push({ sign: 'LIKE' as SIGN_ENUM, property: 'glqszlfbid', value: id })
  }
  search(params)
}

async function handleReset() {
  resetParams()
  handleSearch()
}

function canDealTask(row: any) {
  if (row.finished) {
    return false
  }
  const ids = row.groupTaskId.split(';')
  if (ids.length > 1) {
    return false
  }
  if (row.groupUserId) {
    const hasCurrentTaskUserId = row.groupUserId.includes(userInfo?.userId)
    return hasCurrentTaskUserId
  } else {
    return false
  }
}
async function handleExport() {
  listExport()
}
function handleDetail(row: any) {
  router.push({
    name: 'SignFilesDeliverDetailDetail',
    query: {
      instId: row.id,
    },
    params: {
      category: modelKey.value,
    },
  })
}

function handleDeal(row: any) {
  const ids = row.groupTaskId.split(';')
  if (ids.length > 1) {
    ElMessage.warning('该明细同时存在多个任务，请到代办任务处理')
    return
  }
  router.push({
    name: 'SignFilesDeliverDetailDetail',
    query: {
      taskId: row.groupTaskId,
      instId: row.id,
    },
    params: {
      category: modelKey.value,
    },
  })
}

onMounted(() => {
  handleSearch((route.query.id as string) || props.detailId)
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row :gutter="10">
        <simple-condition />
        <div class="search-button-area">
          <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
          <advance-button class="mx-2" @click="handleAdvanceSearch" />
          <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
        </div>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <el-row class="w-full">
          <el-col :span="6">
            <div class="ml-2 mt-2 font-600"></div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button v-if="!isMarket" v-permissions:ASSP="'signFilesApplyDetailExport'" :icon="Download" @click="handleExport">
              导出
            </el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table ref="opTableRef" :bottom-offset="92" :data="data" :loading="loading" :table-id="tableId">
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
        <op-column fixed="right" header-align="center" label="操作" width="120">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button class="textBtn" size="small" text type="primary" @click="handleDetail(scope.row)">查看</el-button>
              <el-button v-if="canDealTask(scope.row)" class="textBtn" size="small" text type="primary" @click="handleDeal(scope.row)">
                处理
              </el-button>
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
<style lang="scss" scoped>
.textBtn {
  padding: 0 5px !important;
}
</style>
