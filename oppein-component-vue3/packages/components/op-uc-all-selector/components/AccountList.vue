<script setup lang="ts">
import { request } from '@oppein-component-plus/services'
import type { ListData } from '@oppein-component-plus/services'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { ElButton, ElCol, ElInput, ElPagination, ElRow } from 'element-plus'
import { useScreenInfo, useTableSelection } from '@oppein-component-plus/hooks'
import type { UserData } from '../types.ts'
import { OpColumn, OpTable } from '../../op-table/index'

defineOptions({
  name: 'AccountList',
})
const props = withDefaults(defineProps<{
  tableHeight?: string
  excludeUserNoList?: string[]
  outList?: UserData[]
  type: 'agent' | 'group'
}>(), {
  type: 'group',
  tableHeight: '50vh',
  excludeUserNoList: () => ['op.00001'],
})
const accounts = ref<UserData[] | []>([])
const isLoading = ref(false)

// 列表选择
const tableRef = ref<InstanceType<typeof OpTable>>()
const { selection, initSelection, handleSelectionChange, handleRowClick, updateRowSelection } = useTableSelection<UserData>(tableRef, 'id')
const selected = defineModel<UserData[]>()

watch(selection, (val) => {
  selected.value = val
})

// 列表表头
const tableHeader = computed(() => {
  if (props.type === 'agent') {
    return [
      { label: '姓名', prop: 'name', width: 120 },
      { label: '账号', prop: 'no', width: 100 },
      { label: '组织编码', prop: 'orgNo', width: 140 },
      { label: '商场名称', prop: 'orgName', width: 140 },
      { label: '岗位', prop: 'positionName' },
    ]
  }
  else {
    return [
      { label: '姓名', prop: 'name', width: 120 },
      { label: '工号', prop: 'no', width: 100 },
      { label: '岗位', prop: 'positionName' },
      { label: '部门', prop: 'departmentName' },
    ]
  }
})

// 列表搜索
const { isLgScreen } = useScreenInfo()
const pageInfo = reactive({
  pageNo: 1,
  pageSize: 20,
  total: 0,
})
const searchStr = ref('')
const searchDepartmentName = ref('')
const orgNo = ref('')
const orgName = ref('')
const layout = computed(() => {
  return isLgScreen ? 'sizes, prev,pager, next, jumper, total' : 'sizes, prev, next, total'
})

async function fetchAccounts() {
  if (props.outList) {
    accounts.value = props.outList
    pageInfo.total = props.outList.length
    return
  }
  isLoading.value = true
  const params = {
    pageNo: pageInfo.pageNo,
    pageSize: pageInfo.pageSize,
    excludeUserNoList: [] as string[],
    orgId: '',
    searchDepartmentName: '',
    searchStr: searchStr.value,
    orgNo: '',
    searchOrgName: '',
  }
  if (props.type === 'agent') {
    params.orgNo = orgNo.value
    params.searchOrgName = orgName.value
  }
  else {
    params.orgId = '1'
    params.searchDepartmentName = searchDepartmentName.value
    params.excludeUserNoList = props.excludeUserNoList
  }
  const { status, data } = await request<ListData<UserData>, any>('GET_USER_PAGE_LIST_BY_CON_TO_POST', params).finally(() => { isLoading.value = false })
  if (status) {
    accounts.value = data.records
    pageInfo.total = data.total || 0
    // 加载完列表后，选中已选中的行
    initSelection(selected.value)
  }
}

function onCurrentChange(current: number) {
  pageInfo.pageNo = current
  fetchAccounts()
}
function onPageSizeChange(size: number) {
  pageInfo.pageSize = size
  fetchAccounts()
}

function onRemove(row: UserData) {
  updateRowSelection(row)
}

defineExpose({
  onRemove,
})
onMounted(async () => {
  await fetchAccounts()
})
</script>

<template>
  <div class="flex flex-col">
    <ElRow :gutter="10" class="mb-2">
      <template v-if="type === 'group'">
        <ElCol :span="9">
          <ElInput
            v-model="searchStr"
            placeholder="请输入工号或者姓名搜索"
            style="width: 100%"
            clearable
          />
        </ElCol>
        <ElCol :span="9">
          <ElInput
            v-model="searchDepartmentName"
            placeholder="请输入部门名称搜索"
            style="width: 100%"
            clearable
          />
        </ElCol>
      </template>
      <template v-else>
        <ElCol :span="6">
          <ElInput
            v-model="searchStr"
            placeholder="请输入工号姓名搜索"
            style="width: 100%"
            clearable
          />
        </ElCol>
        <ElCol :span="6">
          <ElInput
            v-model="orgNo"
            placeholder="请输入商场编号"
            style="width: 100%"
            clearable
          />
        </ElCol>
        <ElCol :span="6">
          <ElInput
            v-model="orgName"
            placeholder="请输入商场名称"
            style="width: 100%"
            clearable
          />
        </ElCol>
      </template>

      <ElCol :span="6">
        <div>
          <ElButton type="primary" @click="fetchAccounts">
            搜索
          </ElButton>
        </div>
      </ElCol>
    </ElRow>
    <OpTable
      ref="tableRef"
      v-loading="isLoading"
      :data="accounts"
      :style="{ width: '100%' }"
      :height="tableHeight"
      row-key="id"
      size="small"
      border
      stripe
      @row-click="handleRowClick"
      @selection-change="handleSelectionChange"
    >
      <OpColumn
        type="selection"
        reserve-selection
        width="60"
        align="center"
      />

      <OpColumn
        v-for="column in tableHeader"
        :key="column.prop"
        :prop="column.prop"
        :label="column.label"
        :width="column.width"
        align="center"
      />
    </OpTable>
    <div class="mt-[10px] flex justify-between">
      <slot name="left" />
      <ElPagination
        style="justify-content: flex-end;"
        :page-size="pageInfo.pageSize"
        :total="pageInfo.total"
        :layout="layout"
        background
        @size-change="onPageSizeChange"
        @current-change="onCurrentChange"
      />
    </div>
  </div>
</template>

<style scoped lang="postcss">
:deep(.el-table__row) {
  cursor: pointer;
}
</style>
