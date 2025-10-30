<script setup lang="ts">
import OrderDetailInfo from './components/OrderDetailInfo.vue'
import { getChatAIPageByCriteria } from '/@/api/productionOrder.ts'
defineOptions({
  name: 'OrderInquiryDetail',
})

const loading = ref<boolean>(false)
const orderDetail = ref<any>(true)
const router = useRouter()
const route = useRoute()

async function fetchData() {
  loading.value = true
  const { status, data } = await getChatAIPageByCriteria({
    pageNo: 1,
    pageSize: 10,
    productionOrderContractNo: route.query.productionOrderContractNo as string,
  })
  if (status) {
    orderDetail.value = data.records[0]
    loading.value = false
  }
}
function goback() {
  router.go(-1)
}
onMounted(() => {
  fetchData()
})
</script>

<template>
  <el-container v-loading="loading" class="h-full max-w-[1200px] mx-auto pt-2">
    <el-header class="px-2! h-[40px]!">
      <el-button @click="goback()">返回</el-button>
    </el-header>
    <el-main class="p-2!">
      <order-detail-info :order="orderDetail" />
    </el-main>
    <!-- <el-footer> -->
    <!-- <el-button class="absolute bottom-[20px] left-[50%] translate-x-[-50%]" @click="goback()">返回</el-button> -->
    <!-- </el-footer> -->
  </el-container>
</template>

<style scoped lang="scss">
:deep(.el-dialog__body) {
  padding: 0;
}
</style>
