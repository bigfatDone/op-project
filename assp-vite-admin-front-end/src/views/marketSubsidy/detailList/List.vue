<script setup lang="tsx">
import { Download, Refresh, Search } from '@element-plus/icons-vue'
import { useTableSelection } from '@oppein-component-plus/hooks'
import { OpAdvanceSearch, OpColumn, OpTable, OpTableHeaderConfig, SearchItemWrap } from '@oppein/vue-component-plus'
import { ElMessage } from 'element-plus'
import { ref } from 'vue'
import { useMergeCategory, useMergeClassify, useSystemSelect } from '../composables/index'
import { useMarketSubsidyDetailListForm, useMarketSubsidyDetailListTable } from './composables'
import * as workflow from '/@/api/workFlow'

const { searchConfig } = useMarketSubsidyDetailListForm()

defineOptions({
  name: 'MarketSubsidyDetailListList',
})

/**************** 补贴制度相关逻辑 */
const { selection, classifyList, yearList, allSubsidyTypes } = useSystemSelect()
const { getSortClassify } = useMergeClassify()
const { mergeSelection, mergeCategoryCode, mergeCategoryList } = useMergeCategory(selection)

const hasCategorySelector = computed(() => mergeCategoryList.value.length > 0)

// 是否通用补贴
const isCommonSubsidy = ref(false)
function handleSwitchChange(val: number) {
  if (val) {
    selection.value.businessType = 11
  } else {
    selection.value.businessType = undefined
  }
}

/**************** 补贴制度相关逻辑 */

const { header, data, tableId, search, paginationSearch, total, loading, pagination, bpmMyHandle, batchOperation } =
  useMarketSubsidyDetailListTable()
const opTableRef = ref()
const { selection: tableSelect, handleSelectionChange } = useTableSelection<any>(opTableRef)

// 高级搜索
const { resetParams, SimpleCondition, getSimpleParams } = OpAdvanceSearch(searchConfig, ['id', 'name'], {
  componentId: tableId,
})

async function handleSearch() {
  const { data: params } = await getSimpleParams()
  search(params, mergeSelection.value)
}

async function handleReset() {
  resetParams()
  handleSearch()
}

// 新增
async function handleView(row: any) {
  // FIXME: 根据需求需要自行调整跳转逻辑
}
async function handleExport() {
  console.log('导出')
}
async function handleBatchApprove() {
  console.log('批量审批', tableSelect.value)
  if (tableSelect.value.length === 0) {
    ElMessage.warning('请先选择要操作的明细单据！')
    return
  }
  const res = await workflow.batchOperateSubsidy({
    taskList: tableSelect.value.map((item: any) => {
      return {
        taskId: item.groupTaskId,
        processInstanceId: item.id,
      }
    }),
  })
  if (res.status) {
    ElMessage.success('批量审批成功！')
    setTimeout(() => {
      handleSearch()
    }, 2000)
  } else {
    ElMessage.error('批量审批失败！')
  }
}

onMounted(() => {
  loading.value = true
  setTimeout(() => {
    handleSearch()
  }, 300)
})
</script>

<template>
  <div class="base-table">
    <el-card class="search-area" shadow="hover">
      <el-row :gutter="10">
        <search-item-wrap content="所属事业线" :lg="4" :xl="4">
          <el-select v-model="selection.businessOnlineId" clearable placeholder="请选择事业线">
            <el-option v-for="item in getSortClassify(classifyList)" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </search-item-wrap>
        <search-item-wrap content="所属年份" :lg="3" :xl="3">
          <el-select v-model="selection.year" clearable placeholder="请选择年份">
            <el-option v-for="item in yearList" :key="item.year" :label="item.year" :value="item.year" />
          </el-select>
        </search-item-wrap>
        <search-item-wrap v-if="hasCategorySelector" content="所属品类" :lg="3" :xl="3">
          <el-select v-model="mergeCategoryCode" clearable placeholder="请选择品类">
            <el-option v-for="item in mergeCategoryList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </search-item-wrap>
        <search-item-wrap content="补贴类型" :lg="4" :xl="4">
          <el-select v-model="selection.businessType" clearable placeholder="请选择补贴类型">
            <el-option v-for="item in allSubsidyTypes" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </search-item-wrap>
        <search-item-wrap content="若要查通用补贴(集团)数据，需切换为是" label="是否通用补贴(集团)" :lg="4" :sm="8" :xl="4">
          <el-switch
            v-model="isCommonSubsidy"
            active-text="是"
            :active-value="11"
            inactive-text="否"
            inline-prompt
            @change="(val: any) => handleSwitchChange(val)"
          />
        </search-item-wrap>
        <search-item-wrap content="bpm我经办的" label="bpm我经办的" :lg="3" :sm="8" :xl="3">
          <el-switch v-model="bpmMyHandle" active-text="是" inactive-text="否" inline-prompt />
        </search-item-wrap>
        <search-item-wrap content="当前处理人为当前账号，才能批量审批" label="开启批量操作" :lg="3" :sm="8" :xl="3">
          <el-switch v-model="batchOperation" active-text="是" inactive-text="否" inline-prompt />
        </search-item-wrap>
        <simple-condition />
        <div class="search-button-area">
          <el-button :icon="Search" plain type="primary" @click="handleSearch">搜索</el-button>
          <el-button :icon="Refresh" plain @click="handleReset">重置</el-button>
        </div>
      </el-row>
    </el-card>
    <el-card class="table-area" shadow="hover">
      <template #header>
        <el-row class="w-full">
          <el-col :span="6">
            <div class="ml-2 mt-2 font-600">补贴明细管理</div>
          </el-col>
          <el-col class="text-right" :span="18">
            <el-button v-if="batchOperation" @click="handleBatchApprove">批量处理</el-button>
            <el-button :icon="Download" @click="handleExport">导出</el-button>
            <op-table-header-config class="ml-3" :table-id="tableId" :table-ref="opTableRef" />
          </el-col>
        </el-row>
      </template>
      <op-table
        ref="opTableRef"
        :bottom-offset="92"
        :data="data"
        :loading="loading"
        :table-id="tableId"
        @selection-change="handleSelectionChange"
      >
        <op-column v-if="batchOperation" align="center" fixed="left" type="selection" />
        <op-column
          v-for="column in header"
          :key="column.prop"
          align="center"
          :label="column.label"
          :prop="column.prop"
          :template="column.template"
          :width="column.width"
        />
        <op-column fixed="right" header-align="center" label="操作" width="200">
          <template #default="scope">
            <div class="my-1 bg-white">
              <el-button size="small" @click="handleView(scope.row)">查看</el-button>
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
