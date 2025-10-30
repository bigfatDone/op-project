<template>
  <view class="page">
    <wd-tabs v-model="currentTab" @change="onTab" offset-top="0" swipeable sticky>
      <wd-tab v-for="item in list1" :key="item" :title="`${item.name}`" :name="item.name">
        <empty-holder
          v-if="!orderList || !orderList.length"
          :is-loading="isLoading"
        />
        <view
          v-else
          class="list"
        >
          <service-card
            v-for="(item, i) in orderList"
            :key="i"
            :item="item"
            @click="onCard(item)"
          >
            <template
              v-if="item.orderStatus !== 'TERMINATION'"
              #titleRight
            >
              <text>{{ orderStatusFilter(item.orderStatus) || item.statusName }}</text>
            </template>
            <template #buttons>
              <view
                v-if="currentTab === 1"
                style="text-align: right;"
              >
                <wd-button
                  type="primary"
                  shape="circle"
                  color="#F58E18"
                  plain
                  @click="onCard(item, 'info')"
                  size="small"
                >
                  查看详情
                </wd-button>
                <wd-button
                  type="primary"
                  color="#CCCCCC"
                  shape="circle"
                  plain
                  size="small"
                  @click="onCard(item, 'complaint')"
                >
                  不满意，投诉
                </wd-button>
              </view>
              <view
                v-else
                style="text-align: right"
              >
                <template v-if="item.orderStatus !== 'TERMINATION'">
                  <wd-button
                    v-if="!['CANCELED', 'FINISHED'].includes(item.orderStatus)"
                    type="primary"
                    shape="circle"
                    color="#F58E18"
                    plain
                    size="small"
                    @click="cancelOrder(item.id)"
                  >
                    取消申请
                  </wd-button>
                  <wd-button
                    v-else
                    type="primary"
                    shape="circle"
                    color="#F58E18"
                    plain
                    size="small"
                    @click="onCard(item)"
                  >
                    查看详情
                  </wd-button>
                  <wd-button
                    v-if="item.isShowComplaintButton"
                    type="primary"
                    color="#CCCCCC"
                    shape="circle"
                    plain
                    size="small"
                    @click="onShowFeedback(item.id, 'submit')"
                  >
                    不满意，投诉
                  </wd-button>
                  <wd-button
                    v-if="['NOT_REPLY', 'REPLIED', 'BE_EVALUATED'].includes(item.orderStatus)"
                    type="primary"
                    shape="circle"
                    plain
                    size="small"
                    @click="onMoreFeedback(item.id)"
                  >
                    补充内容
                  </wd-button>
                </template>
                <template v-else>
                  <p style="color: #ff771c;font-size: 14px;text-align: left;width: 100%;">
                    已升级集团处理，由专属客服跟进！
                  </p>
                </template>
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
      </wd-tab>
    </wd-tabs>
    <create-feedback-for-group-dialog
      ref="createFeedbackForGroupDialog"
      v-model:show="showFeedback"
      title="发起投诉"
      :order-id="currentOrderId"
      @close="onFeedback"
      @confirm="onFeedbackConfirm"
      @refresh="fetchData"
    />
<!--    <uv-modal-->
<!--      :show="showCancelService"-->
<!--      :show-cancel-button="true"-->
<!--      title="温馨提示"-->
<!--      confirm-color="#ff771c"-->
<!--      content="取消后，本司将不再处理此单！确定取消吗?"-->
<!--      @cancel="oncancel"-->
<!--      @confirm="onconfirm"-->
<!--    />-->
    <wd-message-box />
    <show-work-time-dialog
      v-model:show="showWorkTime"
    />
  </view>
</template>

<script setup>
import ServiceCard from "../../components/ServiceCard.vue";
import CreateFeedbackForGroupDialog from "../../components/CreateFeedbackForGroupDialog.vue";
import {getCurrentInstance, nextTick, onBeforeUnmount, onMounted, reactive, ref, unref} from "vue";
import {setHideNavigationBar, uniNavigateTo} from "../../utils/uni";
import {__GET, __POST, __PUT} from "../../service/request";
import {useUserStore} from "../../stores/user";
import EmptyHolder from "../../components/EmptyHolder.vue";
import {usePageLoad} from "../../hooks/usePageLoad";
import {brandFilter, categoryFilter} from "../../utils/constant";
import {onLoad, onShow} from "@dcloudio/uni-app";
import ShowWorkTimeDialog from "../../components/ShowWorkTimeDialog.vue";
import {checkWorkTime} from "../../utils/tool";
import {useMessage} from "wot-design-uni";

const list1 = [{ name: '试点', }, { name: '其他报修' }]
const _currentInstance = getCurrentInstance().appContext.config.globalProperties
const showCancelService = ref(false)
const showWorkTime = ref(false)
const showFeedback = ref(false)
const isLoading = ref(false)
const currentOrderId = ref('')
const currentTab = ref(0)
const message = useMessage()

const pageInfo = reactive({
  pageNo: 1,
  pageSize: 10,
  pages: 0
})
const total = ref(0)
const orderList = ref([])
const userStore = useUserStore()
usePageLoad(fetchData, pageInfo)
const query = ref({fromType: null})
onLoad(_query => {
  query.value = _query
})
function handlePopstate() {
    const len = getCurrentPages().length
    const delta = len === 2 ? 1 : len - 1
    uni.navigateBack({ delta } )
}
onMounted(async () => {
  fetchData()
  if(query.value.fromType === 'submit') {
    nextTick(() => setHideNavigationBar())
    window.addEventListener('popstate', handlePopstate)
    if(!await checkWorkTime()) {
      showWorkTime.value = true
    }
  }
})
onBeforeUnmount(() => {
  if(query.value.fromType === 'submit') {
    window.addEventListener('popstate', handlePopstate)
  }
})
onShow(() => {
  fetchStatus()
})

const createFeedbackForGroupDialog = ref(null)
function onShowFeedback(id) {
  createFeedbackForGroupDialog.value.prompt(id)
  if (!id) return uni.showToast({ icon: 'none', title: '订单信息异常！'})
  showFeedback.value = true
  currentOrderId.value = id
}
function onMoreFeedback(id) {
    uniNavigateTo({ url: `/pages/serviceProgress/moreFeedback?id=${id}`})
}

function onFeedback(e) {
  console.log(e)
}
function onFeedbackConfirm() {
  fetchData()
}

function onTab({ index }) {
  currentTab.value = index
  pageInfo.pageNo = 1
  pageInfo.pages = 0
  orderList.value = []
  fetchData()
}

function cancelOrder(id) {
  message.confirm({
    title: "温馨提示",
    msg: "取消后，本司将不再处理此单！确定取消吗?"
  }).then(() => onconfirm(id)).catch(() => {})
}
function onconfirm(id) {
  if (!id) return
  uni.showLoading()
  __PUT(`/consumerservice/order/cancel/${id}`).then(res => {
    if (res.status) {
      fetchData()
    }
  }).finally(() => uni.hideLoading())
}

function onCard(item, type) {
  if (currentTab.value === 1) {
    //#ifndef h5
    if (!_currentInstance.isMiniProgramWebView()) {
      uni.showToast({ icon: 'none', title: "此跳转仅支持小程序webview"})
    }
    const url = `/pages/workOrder/info?queryType=REPAIR&type=${type}&id=${item.id}&bizId=${item.bizId}&bizSys=${item.bizSys}`
    console.warn(url)
    wx.miniProgram.navigateTo({url})
    //#endif
  } else  {
    uniNavigateTo({ url: "/pages/feedbackForm/detail?id="+item.id})
  }
}

async function fetchData() {
  isLoading.value = true
  if (currentTab.value === 1) {
    const { status, data } = await __GET('/personalcenter/workorder/queryWorkOrderList',
        {
          queryType: 'REPAIR',
          customerId: userStore.userInfo.customerId,
          status: 'handle',
        }).finally(() => {
            isLoading.value = false
          });
    if (status && data && data.length) {
      orderList.value = data.map(_ => {
        return {
          ..._,
          contractSignDt: null,
          customerRegion: _.purchaseRegionName,
          customerAddress: _.installAddress,
          categoryName: categoryFilter(_.category),
          brandName: brandFilter(_.brand),
          orderNo: _.reporterId
        }
      });
    }
  } else {
    if (!userStore || !userStore.userInfo) return;
    const { phone, customerId } =  unref(userStore.userInfo);
    if (!phone) return;
    const { status, data } = await __POST('/consumerservice/order/page', {
      ...pageInfo,
      exclude30Termination: true,
      orderDescs: [
        {
          "col": "create_dt",
          "desc": true
        }
      ],
      customerId
    }).finally(() => {
      isLoading.value = false
    });

    if (status) {
      total.value = data?.total || 0
      pageInfo.pages = data?.pages || 0
      data.records.map(_ => {
        _.no = _.serviceOrderNo
        _.isShowComplaintButton = (new Date().valueOf()-_.createDt >= 24 * 2 * 60 * 60 * 1000) || ['REPLIED', "BE_EVALUATED"].includes(_.orderStatus)
        return _
      })
      if (pageInfo.pageNo === 1) {
        orderList.value = data.records
      } else {
        data.records.length && orderList.value.push(...data.records)
      }
    }
  }

}

function fetchStatus() {
  __PUT(`/consumerservice/order/${userStore.userInfo.customerId}/new`)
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
    box-sizing: border-box;
    width: 100vw;
  }
  :deep(.wd-button) {
    margin-left: 10px;
  }
  :deep(.wd-tabs .wd-sticky .wd-sticky__container) {
    top: 0 !important;
  }
}
</style>
