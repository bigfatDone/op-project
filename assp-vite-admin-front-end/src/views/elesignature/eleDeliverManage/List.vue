<script setup lang="tsx">
import { Download, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { deleteEleDeliverManage } from './api'
import { useEleDeliverManageForm, useEleDeliverManageTable } from './composables'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
import { useUserStore } from '/@/store/modules/user.ts'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'EleDeliverManageList',
})

const router = useRouter()
const { userInfo } = useUserStore()
useUcPermissionWithAppCode('ASSP')

const { searchConfig } = useEleDeliverManageForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination, report } = useEleDeliverManageTable()

const opTableRef = ref<any>(null)
const reportLoading = ref(false)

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
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'EleDeliverManageDetail',
    params: {
      type: 'add',
    },
  })
}

async function handleEdit(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'EleDeliverManageDetail',
    query: {
      id: row.id,
    },
    params: {
      type: 'edit',
    },
  })
}

async function handleDelete(row: any) {
  loading.value = true
  const res = await deleteEleDeliverManage({ id: row.id })
  loading.value = false
  if (res.status) {
    ElMessage.success(`您已成功删除“${row.name}”！`)
    handleSearch()
  }
}

async function handleView(row: any, type: string) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'EleDeliverManageDetail',
    query: {
      id: row.id,
    },
    params: {
      type,
    },
  })
}
async function handleExport() {
  reportLoading.value = true
  await report()
  reportLoading.value = false
}

function handleSignDetail(row: any) {
  router.push({
    name: 'SignFilesDetail',
    query: { id: row.id },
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
        <div class="search-button-area">
          <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
          <advance-button class="mx-2" @click="handleAdvanceSearch" />
          <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
        </div>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <el-row class="w-full" :gutter="10">
          <el-col :span="6">
            <div class="ml-2 mt-2"></div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button v-permissions:ASSP="'createEleDeliverManage'" :icon="Plus" plain type="primary" @click="handleAdd">新增</el-button>
            <el-button v-permissions:ASSP="'exportEleDeliverManage'" :icon="Download" :loading="reportLoading" @click="handleExport">
              导出
            </el-button>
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
          :template="column.template"
          :type="column.type"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="200">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button
                v-if="scope.row.status === 'IN_DRAFT'"
                v-permissions:ASSP="'editEleDeliverManage'"
                plain
                size="small"
                type="primary"
                @click="handleEdit(scope.row)"
              >
                编辑
              </el-button>
              <el-button v-permissions:ASSP="'viewEleDeliverManage'" size="small" @click="handleView(scope.row, 'view')">查看</el-button>
              <el-popconfirm
                v-if="scope.row.status === 'IN_DRAFT'"
                title="确定删除该数据吗？"
                width="200px"
                @confirm="handleDelete(scope.row)"
              >
                <template #reference>
                  <el-button v-permissions:ASSP="'deleteEleDeliverManage'" plain size="small" type="danger">删除</el-button>
                </template>
              </el-popconfirm>
              <el-button v-if="scope.row.status === 'PUBLISHED'" size="small" @click="handleSignDetail(scope.row)">签署明细</el-button>
              <el-button
                v-if="scope.row.wfCurAssigneesId === userInfo?.userId"
                size="small"
                type="primary"
                @click="handleView(scope.row, 'task')"
              >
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
<style lang="scss">
.primaryColor {
  color: var(--el-color-primary);
}
</style>
