<script setup lang="ts">
import { getMarketManageRightDetailInfoList } from '/@/views/store/storeManage/api.ts'
import type { MarketData } from '/@/views/store/storeManage/composables/constant.ts'

const props = defineProps({
  options: {
    type: Object,
    default: () => ({}),
  },
  readonly: {
    type: Boolean,
    default: false,
  },
})

const modelValue = defineModel<any[]>({
  default: () => [],
})
const visible = ref(false)
const emits = defineEmits(['update:modelValue'])
const route = useRoute()
const loading = ref(false)
const tableData = ref<any[]>([])
const select = ref([])

const config = ref([
  {
    'min-width': '100',
    fixed: 'left',
    type: 'selection',
    option: {
      'reserve-selection': true,
    },
  },
  { label: '区域名称', fieldName: 'marketManageAreaName', 'min-width': '80' },
  { label: '招商渠道', fieldName: 'channelName', 'min-width': '100' },
  { label: '品牌', fieldName: 'brandName', 'min-width': '50' },
  { label: '品类', fieldName: 'categoryName', 'min-width': '50' },
  { label: '所属事业线', fieldName: 'belongMarketClassifyName', 'min-width': '50' },
  { label: '所属线别', fieldName: 'belongClassifyName', 'min-width': '50' },
  { label: '经营权编码', fieldName: 'marketManageRightCode', 'min-width': '60' },
  { label: '状态', fieldName: 'forbiddenStatus', 'min-width': '50', type: 'custom' },
  { label: '传单权限', fieldName: 'sendOrderStatus', 'min-width': '50', type: 'custom' },
])

const forbidenMapping = ref({
  0: '正常',
  1: '拟淘汰',
  2: '淘汰',
})

const sendOrderStatusMapping = ref({
  0: '关闭',
  1: '开启',
})

function save() {
  // let noList = select.value.filter(
  //   (i: any) => !chooise.value.find((c: any) => c.channelCode === i.channelCode && c.brand === i.brand && c.category === i.category)
  // )
  // emits('update:modelValue', [])
  visible.value = false
}

function findRows() {
  // if (table.value.length > 0 && props.value.length > 0) {
  //   let list = table.value.filter((i: any) => props.value.find((c: any) => c.id === i.id))
  //   if (list.length > 0) {
  //     chooise.value = table.value.filter((i: any) => props.value.find((c: any) => c.id === i.id))
  //   }
  // }
}

watch(visible, (val) => {
  if (val) {
    getList()
  }
})

async function getList() {
  let params = {
    belongMarketClassify: route.query.marketClassify || route.query.classify,
    orgId: route.query.orgId,
    forbiddenStatus: '0',
  }
  loading.value = true
  let { status, data } = await getMarketManageRightDetailInfoList(params).finally(() => {
    loading.value = false
  })

  if (status && Array.isArray(data)) {
    const channelCode_brand_category_list = new Set(modelValue.value.map((i: MarketData) => `${i.channelCode}-${i.brand}-${i.category}`))
    tableData.value = data.filter((i: MarketData) => !channelCode_brand_category_list.has(`${i.channelCode}-${i.brand}-${i.category}`))

    console.log(tableData.value, 'tableData.value')
    // findRows()
  }
}
const tableRef = ref<any>()
// const selected = ref([])
function onRowClick(row: any) {
  tableRef.value.toggleRowSelection(row)
}

function confirm() {
  modelValue.value = [...modelValue.value, ...tableRef.value.getSelectionRows()]
  visible.value = false
}
</script>

<template>
  <div class="flex flex-col">
    <el-button v-if="!readonly" class="ml-auto mb-2" size="small" style="margin-left: auto" type="primary" @click="visible = true">
      选择经营范围
    </el-button>
    <el-table class="w-full" :data="modelValue">
      <el-table-column label="区域名称" prop="marketManageAreaName" width="auto">
        <template #default="scope">{{ scope.row.marketManageAreaName || scope.row.areaName || '' }}</template>
      </el-table-column>
      <el-table-column label="招商渠道" prop="channelName" width="auto">
        <template #default="scope">{{ scope.row.channelName || '' }}</template>
      </el-table-column>
      <el-table-column label="品牌品类" prop="brandName" width="auto">
        <template #default="scope">{{ `${scope.row.brandName}-${scope.row.categoryName}` || '' }}</template>
      </el-table-column>
      <el-table-column label="所属事业线" prop="belongMarketClassifyName" width="auto">
        <template #default="scope">{{ scope.row.belongMarketClassify || '' }}</template>
      </el-table-column>
      <el-table-column v-if="!readonly" label="操作" prop="belongClassifyName" width="auto">
        <template #default="{ $index }">
          <el-button size="small" type="text" @click="modelValue.splice($index, 1)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
  <el-dialog v-model="visible" append-to-body title="选择经营权" width="60%">
    <el-table ref="tableRef" v-loading="loading" :data="tableData" row-key="id" @row-click="onRowClick">
      <el-table-column type="selection" width="50" />
      <el-table-column label="区域名称" prop="marketManageAreaName">
        <template #default="scope">{{ scope.row.marketManageAreaName || scope.row.areaName || '' }}</template>
      </el-table-column>
      <el-table-column label="招商渠道" prop="channelName">
        <template #default="scope">{{ scope.row.channelName || '' }}</template>
      </el-table-column>
      <el-table-column label="品牌品类" prop="brandName">
        <template #default="scope">{{ `${scope.row.brandName}-${scope.row.categoryName}` || '' }}</template>
      </el-table-column>
      <el-table-column label="所属事业线" prop="belongMarketClassifyName">
        <template #default="scope">{{ scope.row.belongMarketClassifyName || '' }}</template>
      </el-table-column>
    </el-table>
    <template #footer>
      <div class="text-center" style="margin-top: 10px">
        <el-button size="small" @click="visible = false">取消</el-button>
        <el-button size="small" type="warning" @click="confirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.line-item {
  margin-top: 5px;
  border-bottom: 1px dashed #ddd;
  padding: 5px 0;
  color: #fc9153;
}
:deep(.el-table__row) {
  &:hover {
    cursor: pointer;
  }
}
</style>
