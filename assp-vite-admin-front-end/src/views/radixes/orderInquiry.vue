<script setup lang="ts">
import { ElMessage } from 'element-plus'
import { uniqBy } from 'lodash-es'
import OrderItem from './components/OrderItem.vue'
import type { Category, GroupedResult, ProductionOrder, ProductionOrderQuery } from '/@/api/productionOrder.ts'
import {
  getChatAIPageByCriteria,
  getFactoryExpectedDeliveryDate,
  groupAndCountByStatus,
  sortItemsByCategory,
} from '/@/api/productionOrder.ts'
import { useUserStore } from '/@/store/modules/user.ts'
defineOptions({
  name: 'OrderInquiryList',
})

const statusList = ref<GroupedResult[]>([])
const orderList = ref<ProductionOrder[]>([])
const loading = ref<boolean>(false)
const { userInfo } = useUserStore()
const router = useRouter()

function orderSelect(row: any) {
  router.push({
    name: 'OrderInquiryDetail',
    query: {
      productionOrderContractNo: row.productionOrderContractNo,
    },
  })
}

const total = ref(0)

interface OrderSearch {
  customerTel: string | null
  orgNo: string | null
  singleNo: string | null
  servicenum: string | null
  moreNo: string | null
  pageNo: number
  pageSize: number
  syncStatus: number
}
const search = reactive<OrderSearch>({
  customerTel: null, // 18922767587
  orgNo: null,
  singleNo: null,
  servicenum: null,
  moreNo: null,
  pageNo: 1,
  pageSize: 500,
  syncStatus: 1,
})

const pagination = reactive({
  pageSizes: [10, 20, 30, 50],
  pageSize: 10,
  pageNo: 1,
  total: 0,
})

/**
 * 将空字符串转换为,
 */
function replaceMoreNo(str: string) {
  const regexp = /\s+/g
  if (str) {
    return str.replaceAll(regexp, ',')
  } else {
    return str
  }
}

const allList = ref<ProductionOrder[]>([])
const categoryList = ref<Category[]>([])

// 获取批量预计完工时间
async function getBatchPlanTime(orders: ProductionOrder[]) {
  if (orders.length === 0) return

  // 将所有productionOrderContractNo组合成逗号分隔的字符串
  const orderNos = orders.map((order) => order.productionOrderContractNo).join(',')

  try {
    const planTimeData = await getFactoryExpectedDeliveryDate(orderNos)
    if (planTimeData && planTimeData.length > 0) {
      // 创建一个映射，用orderSelfNum作为key
      const planTimeMap = new Map()
      planTimeData.forEach((item) => {
        planTimeMap.set(item.orderSelfNum, item.planEndDate)
      })

      // 匹配到orderList中的每一项
      orders.forEach((order) => {
        const planTime = planTimeMap.get(order.productionOrderContractNo)
        if (planTime) {
          order.planTime = planTime
        }
      })
    }
  } catch (error) {
    console.error('获取预计完工时间失败:', error)
  }
}

async function fetchData() {
  if (!search.customerTel && !search.singleNo && !search.moreNo && !search.servicenum) return ElMessage.warning('请输入搜索参数!')
  if (search.singleNo && search.moreNo) return ElMessage.warning('单个合同自编号和多个合同自编号搜索条件不可同时存在!')
  if (search.singleNo && search.singleNo.length < 8) return ElMessage.warning('合同自编号至少输入8位字符!')

  const searchParams: ProductionOrderQuery = {
    pageNo: pagination.pageNo,
    pageSize: pagination.pageSize,
  }
  const orgNo = userInfo?.attributesList[0].orgNo || ''
  if (orgNo && orgNo.toUpperCase() !== 'OPPEIN.COM') {
    searchParams.orgNo = orgNo
  }

  if (search.customerTel) {
    searchParams.customerTel = search.customerTel
  }

  if (search.servicenum) {
    searchParams.servicenum = search.servicenum
  }

  if (search.singleNo) {
    // TODO: 等俊凯接口开发完，再使用leftMatchProductionOrderContractNo
    searchParams.leftMatchProductionOrderContractNo = search.singleNo
    // searchParams.productionOrderContractNo = search.singleNo
  } else if (search.moreNo) {
    searchParams.productionOrderContractNo = replaceMoreNo(search.moreNo)
  }

  loading.value = true
  const { status, data } = await getChatAIPageByCriteria(searchParams).finally(() => (loading.value = false))
  if (status) {
    const records = data.records
    // 指定排序，根据Categories中的顺序排序
    allList.value = sortItemsByCategory(records)
    total.value = records.length
    // 表头显示为分类名称
    const _categoryList = allList.value.map((_) => ({ categoryName: _.category, category: _.category }))
    categoryList.value = uniqBy(_categoryList, 'category')
    // 按状态分组统计
    statusList.value = groupAndCountByStatus(allList.value)

    // 批量获取预计完工时间
    getBatchPlanTime(allList.value).then()

    // 第一页
    orderList.value = allList.value.slice(0, pagination.pageSize)
  }
}

onMounted(() => {
  const route = useRoute()
  const { customerTel, singleNo, moreNo } = route.query
  if (customerTel) {
    search.customerTel = customerTel as string
  }
  if (singleNo) {
    search.singleNo = singleNo as string
  }
  if (moreNo) {
    search.moreNo = moreNo as string
  }
  if (customerTel || singleNo || moreNo) {
    fetchData()
  }
})

// 指定页码
function onCurrentChange(page: number) {
  orderList.value = allList.value.slice((page - 1) * pagination.pageSize, page * pagination.pageSize)
}

// 切换每页显示条数
function onPageSizeChange(size: number) {
  orderList.value = allList.value.slice((pagination.pageNo - 1) * size, pagination.pageNo * size)
}
</script>

<template>
  <div>
    <div v-loading="loading" class="overflow-y-auto h-full max-w-[1200px] mx-auto overflow-x-hidden">
      <el-row class="mb-[14px]" :gutter="10" type="flex">
        <el-col :span="11" :xs="10">
          <el-col :span="24">
            <el-input
              v-model="search.customerTel"
              clearable
              :maxlength="11"
              :minlength="11"
              placeholder="请输入手机号"
              type="tel"
              @keyup.enter="fetchData"
            />
          </el-col>
          <el-col class="my-2.5" :span="24">
            <el-input v-model="search.singleNo" clearable placeholder="请输入合同自编号前缀模糊搜索" @keyup.enter="fetchData" />
          </el-col>
          <el-col :span="24">
            <el-input v-model="search.servicenum" clearable placeholder="请输入服务号精准搜索" @keyup.enter="fetchData" />
          </el-col>
        </el-col>
        <el-col :span="11" :xs="10">
          <el-input
            v-model="search.moreNo"
            clearable
            placeholder="请输入多个合同自编号使用换行或英文逗号分隔精确搜索"
            rows="5"
            type="textarea"
            @keyup.enter="fetchData"
          />
        </el-col>
        <el-col :span="2" :xs="4">
          <el-button plain style="width: 80%; height: 100%" type="primary" @click="fetchData">搜索</el-button>
        </el-col>
      </el-row>

      <el-card>
        <el-table border :data="statusList" style="width: 100%">
          <el-table-column align="center" label="状态" prop="statusName" width="100" />
          <template v-for="item in categoryList" :key="item.category">
            <el-table-column align="center" :label="item.category" :prop="item.category" />
          </template>
        </el-table>
      </el-card>
      <el-card>
        <template #header>订单明细</template>
        <div>
          <order-item
            v-for="item in orderList"
            :key="item.productionOrderContractNo"
            :order="item"
            :plan-time="item.planTime"
            @order-select="orderSelect"
          />
        </div>
        <el-pagination
          v-model:current-page="pagination.pageNo"
          v-model:page-size="pagination.pageSize"
          layout="total,prev, pager, next"
          :pager-count="5"
          :total="total"
          @current-change="onCurrentChange"
          @size-change="onPageSizeChange"
        />
      </el-card>
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-dialog__body) {
  padding: 0;
}
</style>
