<template>
  <view class="page">
    <wd-tabs
      :list="list1"
      :current="currentTab"
      :scrollable="false"
      line-color="#ff771c"
      :active-style="{color: '#ff771c'}"
      line-width="60"
      :item-style="{ width: '60px', height: '44px' }"
      @change="onTab"
      sticky
      offset-top="0"
      swipeable
    >
      <wd-tab v-for="item in list1" :key="item" :title="`${item.name}`" :name="item.name">
        <view
          v-if="orderList && orderList.length || isLoading"
          class="list"
        >
          <service-card
            v-for="(item, i) in orderList"
            :key="i"
            :item="item"
          >
            <template #titleRight>
              <text>{{ orderStatusFilter(item.orderStatus) }}</text>
            </template>

            <template #buttons>
              <view
                style="text-align: right;"
              >
                <wd-button
                  type="primary"
                  shape="circle"
                  color="#F58E18"
                  plain
                  size="small"
                  @click="onCard(item)"
                >
                  {{ item.orderStatus==='FINISHED' ? "查看评价" : '去评价' }}
                </wd-button>
              </view>
            </template>
          </service-card>
          <view
            v-if="pageInfo.pageNo===pageInfo.pages && pageInfo.pages >= 0"
            style="text-align: center;font-size: 12px;color: #999999;margin-top: 30px;"
          >
            没有更多数据了~
          </view>
        </view>

        <empty-holder
          v-else
          :is-loading="isLoading"
        />
      </wd-tab>
    </wd-tabs>

  </view>
</template>

<script setup>
import ServiceCard from "../../components/ServiceCard.vue";
import {uniNavigateTo} from "../../utils/uni";
import { reactive, ref, unref} from "vue";
import {usePageLoad} from "../../hooks/usePageLoad";
import {__POST} from "../../service/request";
import EmptyHolder from "../../components/EmptyHolder.vue";
import {useUserStore} from "../../stores/user";
import {onShow} from "@dcloudio/uni-app";

const list1 = ref([{
  name: '未评价',
}, {
  name: '已评价',
}])
const pageInfo = reactive({ pageNo: 1, pageSize: 10, pages: 0 });
usePageLoad(fetchData, pageInfo)
const isLoading = ref(false)
const orderId = ref(null)
const total = ref(0)
const orderList = ref([])
const currentTab = ref(0)
const userStore = useUserStore()

onShow(async () => {
  await fetchData(0)
})

async function fetchData(currentTabIndex=null) {
  if (!userStore || !userStore.userInfo) return;
  const { phone, customerId } =  unref(userStore.userInfo);
  if (!phone) return;
  isLoading.value = true
  //  "orderStatus": "", //售服单状态：NOT_REPLY("未回复"), REPLIED("已回复"), BE_EVALUATED("待评价"), CANCELED("已取消"), FINISHED("已完结")'
  const { status, data } = await __POST('/consumerservice/order/page', {
    ...pageInfo,
    orderStatus: (currentTabIndex || currentTab.value === 1)? 'FINISHED' : 'BE_EVALUATED',
    customerId
  })
      .finally(() => {
        isLoading.value = false
      });
  if (status) {
    total.value = data.total
    pageInfo.pages = data.pages
    if (currentTab.value !== 1) {
      list1.value[0].name = total.value ? `未评价(${total.value})` : '未评价'
    }
    if (pageInfo.pageNo === 1) {
      orderList.value = data.records
    } else {
      let list = orderList.value;
      orderList.value = [...list, ...data.records]
    }
  }
}

function onTab({index}) {
  currentTab.value = index
  fetchData()
}

function onCard(item) {
  uniNavigateTo({ url: '/pages/evaluation/detail?id='+item.id })
}
</script>

<style lang="scss">
page {
  background-color: #f5f5f5;
  padding-bottom: 120px;
}
</style>
<style lang="scss" scoped>
.page{
  .list {
    padding: 8px 12px;
    background-color: #f5f5f5;
  }
}
:deep(.wd-tabs .wd-sticky .wd-sticky__container) {
  top: 0 !important;
}
</style>
