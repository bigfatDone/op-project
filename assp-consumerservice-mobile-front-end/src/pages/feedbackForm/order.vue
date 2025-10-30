<template>
  <view class="page-content">
    <empty-holder
      v-if="!orderList || !orderList.length"
      :is-loading="isLoading"
      tip="未找到订单"
    >
      <wd-button
        type="primary"
        plain
        size="small"
        style="width: 100px;margin-left: 15px;font-size: 12px;background-color: #FFFFFF;"
        @click="toMini"
      >
        未找到订单
      </wd-button>
    </empty-holder>
    <view
      v-else
      style="padding: 12px"
    >
      <service-card
        v-for="(item, index) in orderList"
        :key="index"
        :item="item"
        :checked="index === currentIndex"
        @click="onItem(index, item)"
      />
    </view>
    <view
      class="tip"
      @click="toMini"
    >
      未找到订单?<span>点这里</span>
    </view>
    <safe-bottom
      style="padding-top: 64px"
    />
<!--    <uv-modal-->
<!--      :show="showTips"-->
<!--      title="系统提示"-->
<!--      confirm-color="#ff771c"-->
<!--      confirm-text="去查看"-->
<!--      cancel-text="我知道了！"-->
<!--      :content="showTipsMessage"-->
<!--      show-cancel-button-->
<!--      :show-confirm-button="isRepeatMessage"-->
<!--      @cancel="showTips=false"-->
<!--      @confirm="onTipsConfirm"-->
<!--    />-->
    <wd-message-box custom-class="custom-class" />
  </view>
</template>

<script setup>
import {onLoad, onShow} from "@dcloudio/uni-app";
import {getCurrentInstance, onMounted, reactive, ref, unref} from "vue";
import {isMiniprogramH5, uniNavigateTo} from "../../utils/uni";
import ServiceCard from "../../components/ServiceCard.vue";
import {__GET, __POST} from "../../service/request";
import {useUserStore} from "../../stores/user";
import {usePageLoad} from "../../hooks/usePageLoad";
import EmptyHolder from "../../components/EmptyHolder.vue";
import {__DEV__} from "../../utils/constant";
import {useMessage} from "wot-design-uni";
import SafeBottom from "../../components/safe-bottom/safe-bottom.vue";
import {SERVICE_LIST} from "./components/constant";

const urls = []

const orderList = ref([])
const total = ref(0)
const currentIndex = ref('')
const currentItem = ref({})
const isLoading = ref(false)
const showTips = ref(false)
const isRepeatMessage = ref(false)
const showTipsMessage = ref('')
const customerServiceOrderId = ref(null)
const userStore = useUserStore()
const title = import.meta.env.VITE_USER_NODE_ENV
const pageInfo = reactive({ pageNo: 1, pageSize: 100, pages: 0 });
const _currentInstance = getCurrentInstance().appContext.config.globalProperties
onMounted(() => {
  fetchData()
})
onShow(() => {
  currentIndex.value = '' // 进入页面重置选中效果
  if(__DEV__) {
    console.log('__DEV__:$u:', uni.$u)
  }
})
const from = ref('')
const otherCategory = ref('')
const actionType = ref(null)
onLoad((query) => {
  from.value = query.from
  otherCategory.value = query.otherCategory
  console.log(query.actionType)
  actionType.value = query.actionType // SERVICE_LIST马桶扫码选择服务单跳转过来的
})

usePageLoad(fetchData, pageInfo)

async function fetchData() {
  if (!userStore || !userStore.userInfo) return;
  const { phone, customerId } =  unref(userStore.userInfo);
  if (!phone) return;
  isLoading.value = true
  const { status, data } = await __POST('/consumerservice/serviceOrder/page/v2', {
    ...pageInfo,
    otherCategory: otherCategory.value,
    customerTel: phone //(customerId === '1383315272669794305')? '13590268846' : phone
  }).finally(() => {
        isLoading.value = false
        uni.stopPullDownRefresh()
      });
  if (status) {
    total.value = data.total
    pageInfo.pages = data.pages
    if (__DEV__) {
      if (customerId === '1383315272669794305') {
        data.records.map(r => {
          // console.log(r.category)
        })
      }
      data.records = data.records.filter((_) => !!_.otherCategory) //  === 'category_yigui'
    }
    if (pageInfo.pageNo === 1) {
      orderList.value = data.records
    } else {
      orderList.value.push(...data.records)
    }
  }
}

async function onItem(index, item) {
  const _isAvailable = await isAvailable(item.id, item.otherCategory)
  if (_isAvailable && _isAvailable !== -1) {
    const params = {
      customerName: item.customerName,
      customerMobile: item.customerTel,
      customerStandbyMobile: item.customerOtherContact,
      customerAddress: item.customerAddress,
      customerRegion: item.customerRegion,
      customerRegionText: item.customerRegionText,
      serviceOrderId: item.id,
      serviceOrderNo: item.no,
      serviceId: item.serviceId,
      serviceNo: item.serviceNo,
      mainContractNo: item.mainContractNo,
      contractSignTime: item.contractSignDt,
      brand: item.brand,
      brandName: item.brandName,
      category: item.category,
      categoryName: item.categoryName,
      shopId: item.shopId,
      shopName: item.shopName,
      orgId: item.orgId,
      otherCategory: item.otherCategory,
      // ？ - belongMarketClassify
      // ？ - shopNo
      // ？ - orgName
    }
    if(actionType.value && actionType.value === SERVICE_LIST) {
      uni.$emit(SERVICE_LIST, params)
      uni.navigateBack()
    } else {
      uniNavigateTo({ url: `/pages/feedbackForm/form?item=${JSON.stringify(params)}&from=${from.value}`, })
    }
  } else if (!_isAvailable && _isAvailable !== -1) {
    let navigateTo = () => {
      uniNavigateTo({ url: '/pages/workOrder/index?queryType=REPAIR'}).catch(e => {
        console.log(e)
      })
    }

    //#ifndef h5
    if (!_currentInstance.isMiniProgramWebView()) {
      uni.showToast({ icon: 'none', title: "此跳转仅支持小程序webview"})
    }
    navigateTo = () => wx.miniProgram.navigateTo({url: '/pages/workOrder/index?queryType=REPAIR', })
    //#endif
    try {
      navigateTo()
    } catch (e) {
    }
  }
  currentIndex.value = index
  currentItem.value = item
}

function toMini() {
  if(isMiniprogramH5()) {
    wx.miniProgram.navigateTo({url: '/pages/workOrder/index?queryType=REPAIR'})
  } else {
    uni.navigateTo({url: '/pages/workOrder/index?queryType=REPAIR'})
  }
}
function isAvailable(serviceOrderId, otherCategory=null) {
  const params = {}
  if(otherCategory) {
    params.otherCategory = otherCategory
  }
  return __GET(`/consumerservice/serviceOrder/${serviceOrderId}/available`, params).then(res => {
    if (!res.status) {
      uni.showToast({ icon: 'none', title: res.message || '订单异常！'})
      return  false
    }
    if (!res.data.available) {
      // 该商场非试点商场:220006 , 该事业线非试点事业线:220007, 经营权异常:220008
      if(['220006', '220007', '220008'].includes(res.data.code)) {
        toMini();
        return false
      }
      // showTips.value = true // 错误确认框
      isRepeatMessage.value = res.data.code === '220001' // 是否为重复发起
      showTipsMessage.value = res.data.message // 错误提示信息
      customerServiceOrderId.value = res.data.orderId
      // 错误确认框
      confirm()
      return  -1
    }
    return true
  }).catch( _ => false)
}

function onTipsConfirm() {
  if (!customerServiceOrderId.value) return
  uniNavigateTo({ url: `/pages/feedbackForm/detail?id=${customerServiceOrderId.value}`})
}

const message = useMessage()

function confirm() {
  const option = {
    msg: showTipsMessage.value,
    title: '系统提示',
    showCancelButton: true,
    confirmButtonText: "去查看",
    cancelButtonText: "我知道了!"
  }
  if(isRepeatMessage.value) {
    message.confirm(option).then(({action}) => {
      if(action === 'confirm') {
        // 确认按钮，跳转反馈页面
        if (!customerServiceOrderId.value) return
        uniNavigateTo({ url: `/pages/feedbackForm/detail?id=${customerServiceOrderId.value}`})
      }
    }).catch(() => {})
  } else {
    option.confirmButtonText = "我知道了!"
    message.alert(option)
  }
}
</script>

<style>
page{
  background-color: #f5f5f5;
}
</style>
<style lang="scss" scoped>
.page-content{
  .tip {
    text-align: center;
    font-size: 16px;
    height: 30px;
    line-height: 30px;
    color: #027DB4;
    span{
      padding-left: 5px;
      text-decoration: underline;
    }
  }
}
::v-deep .uv-list-item {
  background-color: #ffffff;
  margin: 0 12px 12px;
  border-radius: 6px;
  display: flex;
  flex-direction: row;
  .item-left {
    width: 30px;
    display: flex;
    align-items: center;
    padding-left: 5px;
    box-sizing: border-box;
  }
  .item-right {
    flex: 1;
  }
}
::v-deep uv-cell:first-child{
  .uv-cell__body{
    padding: 10px;
  }
}
::v-deep uv-cell:not(:first-child){
  .uv-cell__body{
    padding: 5px 10px;
    .uv-cell__title-text, .uv-cell__value{
      font-size: 14px;
    }
  }
}
.custom-class {
}
:deep(.is-primary) {
  //background: $-color-theme !important;
}
</style>
