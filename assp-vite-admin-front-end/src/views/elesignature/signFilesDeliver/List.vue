<script setup lang="tsx">
import { Plus, Refresh, Search } from '@element-plus/icons-vue'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { Base64 } from 'js-base64'
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { deleteSignFilesDeliver, getOrgBrandListByOrgId, statusSignFilesDeliver } from './api'
import { useSignFilesDeliverForm, useSignFilesDeliverTable } from './composables'
import { useUcPermissionWithAppCode } from '/@/composables/useUcPermissionWithAppCode.ts'
import { useUserStore } from '/@/store/modules/user.ts'

// FIXME: 这里要跟路由配置的name一致
defineOptions({
  name: 'SignFilesDeliverList',
})
const emit = defineEmits(['handleViewApplyDetail'])

const router = useRouter()
const route = useRoute()
useUcPermissionWithAppCode('ASSP')

const { userInfo } = useUserStore()

const { searchConfig, isMarket } = useSignFilesDeliverForm()
const { header, data, tableId, search, paginationSearch, total, loading, pagination, listExport } = useSignFilesDeliverTable()

const opTableRef = ref()

const searchOption = searchConfig.value.map((x) => x.property)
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
    name: 'SignFilesDeliverDetail',
    params: {
      type: 'add',
    },
  })
}

async function handleEdit(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  router.push({
    name: 'SignFilesDeliverDetail',
    query: {
      businessId: row.id,
      data: JSON.stringify(row),
    },
    params: {
      type: 'edit',
    },
  })
}

async function handleDelete(row: any) {
  loading.value = true
  const res = await deleteSignFilesDeliver({
    id: row.id,
  })
  loading.value = false
  if (res.status) {
    ElMessage.success('删除成功！')
    handleSearch()
  }
}

async function handleStatus(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
  loading.value = true
  const res = await statusSignFilesDeliver({
    id: row.id,
    status: row.status === 'UP' ? 'DOWN' : 'UP',
  })
  loading.value = false
  if (res.status) {
    ElMessage.success('变更状态成功！')
    handleSearch()
  }
}
async function handleExport() {
  listExport()
}
function handleDetail(row: any) {
  router.push({
    name: 'SignFilesDeliverDetailList',
    query: {
      id: row.id,
    },
  })
}
function toViewApplyDetail(row: any) {
  emit('handleViewApplyDetail', row)
}

async function handleStartApply(row: any) {
  const res = await getOrgBrandListByOrgId({
    orgId: userInfo?.attributes?.orgId,
  })
  if (res.status) {
    let queryOb: any = {}
    queryOb['user'] = userInfo
    queryOb['row'] = row
    queryOb['org'] = res.data[0]
    // sessionStorage跨域
    sessionStorage.setItem('flowQueryOb', Base64.encode(JSON.stringify(queryOb)))
    router.push({
      name: 'SignFilesDeliverDetailDetail',
      query: {
        flowKey: 'ZLSJSQ',
        type: 'eleSign',
        routeName: route.name as string,
      },
    })
  }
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
        <el-row class="w-full">
          <el-col :span="6">
            <div class="ml-2 mt-2 font-600"></div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button v-if="!isMarket" v-permissions:ASSP="'signFilesDeliverCreate'" :icon="Plus" plain type="primary" @click="handleAdd">
              新增
            </el-button>
            <!--            <el-button v-if="!isMarket" v-permissions:ASSP="'signFilesDeliverExport'" :icon="Download" @click="handleExport">导出</el-button>-->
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
        <op-column fixed="right" header-align="center" label="操作" width="250">
          <template #default="scope">
            <div v-if="!isMarket" class="my-1 bg-white">
              <el-button class="textBtn" size="small" text type="primary" @click="handleDetail(scope.row)">签署资料申请明细</el-button>
              <el-button
                v-permissions:ASSP="'signFilesDeliverEdit'"
                class="textBtn"
                size="small"
                text
                type="primary"
                @click="handleEdit(scope.row)"
              >
                编辑
              </el-button>
              <el-popconfirm title="是否变更状态？" width="200px" @confirm="handleStatus(scope.row)">
                <template #reference>
                  <el-button v-permissions:ASSP="'signFilesDeliverStatus'" class="textBtn" size="small" text type="danger">
                    {{ scope.row.status === 'UP' ? '下线' : '上线' }}
                  </el-button>
                </template>
              </el-popconfirm>
              <el-popconfirm title="确定删除该数据吗？" width="200px" @confirm="handleDelete(scope.row)">
                <template #reference>
                  <el-button v-permissions:ASSP="'signFilesDeliverDelete'" class="textBtn" size="small" text type="danger">删除</el-button>
                </template>
              </el-popconfirm>
            </div>
            <div v-else class="my-1 bg-white">
              <el-button class="textBtn" size="small" text type="primary" @click="handleStartApply(scope.row)">发起申请</el-button>
              <el-button class="textBtn" size="small" text type="primary" @click="toViewApplyDetail(scope.row)">查看已发起的申请</el-button>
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
