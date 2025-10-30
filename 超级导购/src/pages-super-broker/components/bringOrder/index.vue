<template>
  <view class="op-height-100vh op-flex-column">
    <view class="page-head">
      <!-- 搜索 -->
      <view class="search-box">
        <sl-search
          @onSearch="handleSearch"
          placeholder="客户手机号/客户姓名/报备人"
          v-model="params.searchKey"
          clearabled
          bgColor="#F7F7F7"
          padding="0"
        ></sl-search>
      </view>

      <!-- 筛选 -->
      <view class="cooperate-choose">
        <FilterTags ref="filterTagsRef" @confirm="screenConfirm"></FilterTags>
      </view>
      <template>
        <view class="op-flex op-flex-row op-flex-between op-p-l-lg op-p-r-lg op-p-b-10">
          <view class="op-flex-y-center">
            <view class="op-text-center cooperate-number" v-if="dataList.length">
              <view class="op-flex op-text-center">
                共
                <view class="number-text">{{ total }}</view>
                个客户
              </view>
            </view>
          </view>
          <view class="export-btn op-right op-flex-y-center">
            <u-button
              type="primary"
              shape="circle"
              text="批量接收"
              size="small"
              customStyle="margin-right: 5px;"
              v-if="checkPermission('permission_broker_receipt_batch')"
              @click="batchHandle('wait_confirm')"
            ></u-button>
            <u-button
              type="primary"
              shape="circle"
              text="批量分配"
              size="small"
              customStyle="margin-right: 5px;"
              v-if="checkPermission('permission_broker_allocation_batch')"
              @click="batchHandle('reported_order')"
            ></u-button>
            <u-button
              type="primary"
              shape="circle"
              text="导出"
              size="small"
              customStyle="margin-right: 5px;"
              v-if="checkPermission('permission_broker_export')"
              @click="exportData"
            ></u-button>
            <u-icon
              @click="showListFilterPopup"
              name="arrow-down"
              size="14"
              color="#2f7aff"
              label="筛选"
              labelColor="#2f7aff"
              labelSize="26rpx"
            ></u-icon>
          </view>
        </view>
      </template>
    </view>
    <view class="page-content op-flex-1 op-flex-shrink">
      <scroll-view
        id="scrollContent"
        class="scroll-content"
        :scroll-top="scrollTop"
        :style="scrollContentStyle"
        scroll-y
        @scrolltolower="reachBottom"
      >
        <view v-if="dataList.length">
          <view
            class="service-list"
            v-for="(item, index) in dataList"
            :key="index"
            :class="{ 'op-m-b-base': index !== dataList.length - 1 }"
          >
            <view class="service-list-item">
              <BringOrderItem
                :item="item"
                :index="index"
                :todoId="todoId"
                :btnPermission="btnPermission"
                @change="handleChangeReject"
                @showPopup="handleShowPopup"
                @rejectCustomer="handleShowRejectResonPopup"
                @showBrandCategoryPopup="handleShowBrandCategoryPopup"
                @telDecrypt="
                  (tel, index) => {
                    dataList[index].tel = tel
                  }
                "
                @wechatMsgToggle="getDataList()"
              ></BringOrderItem>
            </view>
          </view>
        </view>

        <view style="padding-bottom: 1rpx">
          <u-loadmore
            v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && dataList.length)"
            :status="loadingStatus"
            loading-text="努力加载中"
            loadmore-text="轻轻上拉"
            nomore-text="我是有底线的"
            bgColor="transparent"
          />
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </scroll-view>
    </view>
    <u-popup :show="showPopup" mode="center" @close="showPopup = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="dialog-content op-flex-column op-flex-y-center op-p-x-40 op-p-t-40">
        <view class="title op-flex-y-center op-p-b-50">温馨提示</view>
        <view class="content op-flex-y-center">是否确认接收该报备客户？</view>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="showPopup = false">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleReceive">接收</view>
      </view>
    </u-popup>
    <u-popup
      :show="showBrandCategoryPopup"
      mode="center"
      @close="showBrandCategoryPopup = false"
      round="12rpx"
      zIndex="999999"
      :safeAreaInsetBottom="false"
      :customStyle="{ width: '610rpx', 'max-height': '1000rpx' }"
    >
      <view class="dialog-content-brand op-flex-column op-flex-y-center op-p-t-40">
        <view class="title op-flex-y-center op-p-b-50">选择意向品类</view>
        <view class="content">
          <template v-for="(item, index) in brandCategoryList">
            <sl-cell
              :title="item.brandName"
              titleSize="30rpx"
              titleWidth="200rpx"
              padding="24rpx 36rpx 14rpx"
              borderIndent="0 24rpx 0 36rpx"
              :key="index"
              :border="brandCategoryList.length !== index + 1"
            >
              <view class="op-flex-y-center op-flex-end op-flex-wrap">
                <text
                  class="tag"
                  :class="[
                    brandCategorySelect.includes(categoryItem.brandCategory) ? 'active' : '',
                    brandCategorySelectBefore.includes(categoryItem.brandCategory) ? 'disabled' : ''
                  ]"
                  @click="clickCategory(categoryItem)"
                  v-for="(categoryItem, categoryIndex) in item.children"
                  :key="categoryIndex"
                >
                  {{ categoryItem.categoryName === '集成家居' ? '衣柜' : categoryItem.categoryName }}
                </text>
              </view>
            </sl-cell>
          </template>
        </view>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="showBrandCategoryPopup = false">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleReceiveAndCreate">确认</view>
      </view>
    </u-popup>
    <u-popup
      :show="showRejectResonPopup"
      mode="center"
      @close="showRejectResonPopup = false"
      round="12rpx"
      zIndex="999999"
      :safeAreaInsetBottom="false"
    >
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-50">温馨提示</view>
        <view class="content op-flex-column">
          <view class="op-required:before op-p-b-sm">驳回原因：</view>
          <u--textarea v-model="rejectReason" maxlength="100" count disabledColor="transparent" placeholder="请输入驳回原因"></u--textarea>
          <view class="op-p-b-sm op-m-t-20 op-m-b-20">上传佐证信息(限5张)</view>
          <sl-upload v-model="rejectAttachmentList" :maxCount="5"></sl-upload>
          <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx 0" :border="false">
            <sl-recorder v-model="rejectVoiceAttachments" :multiple="true" text-color="#4378ff"></sl-recorder>
          </sl-cell>
        </view>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="handleCloseRejectResonPopup">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleRejectCustomer">确认驳回</view>
      </view>
    </u-popup>
    <u-popup
      :show="showCommissionRustPopup"
      mode="center"
      @close="showCommissionRustPopup = false"
      round="12rpx"
      zIndex="999999"
      :safeAreaInsetBottom="false"
    >
      <view class="dialog-content op-flex-column op-p-x-40 op-p-t-40">
        <view class="title op-flex-xy-center op-p-b-50">温馨提示</view>
        <view class="content">系统检测到当前中介佣金规则有缺失，请完善后再操作。</view>
      </view>
      <view class="popup-bottom-btn op-flex-row op-flex-y-center op-flex-between op-m-t-40">
        <view class="button cancel op-flex-xy-center" @click="showCommissionRustPopup = false">取消</view>
        <view class="button confirm op-flex-xy-center" @click="handleCommissionRust">完善佣金规则</view>
      </view>
    </u-popup>
    <view id="safeBottomCustomer" class="safe-bottom-customer"></view>
    <ListFilterPopup ref="listFilterPopup" @confirm="handleListFilterConfirm"></ListFilterPopup>
  </view>
</template>

<script>
import { Confirm } from '@/utils/dialog'
import { hideLoading, showLoading } from '@/utils/loading.js'
import { asyncdDelay, btnCollector, objectToStyle } from '@/utils/tools'
import { mapActions, mapGetters } from 'vuex'
import BringOrderItem from './components/BringOrderItem.vue'
import FilterTags from './components/filter-tags.vue'
import ListFilterPopup from './components/ListFilterPopup.vue'
export default {
  components: { FilterTags, BringOrderItem, ListFilterPopup },
  props: {
    navBoxHeight: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      tabCurrent: 0,
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      options: {},
      params: {
        searchKey: '',
        id: '',
        companyId: '', // 企业ID
        brokerId: '', // 中介ID
        status: '', // 客户状态；待确认、已驳回、已报备、已签合同
        settleStatus: '', // 结算状态；未结算、已结算
        contractType: '', // 合同类型
        pageNo: 1,
        pageSize: 5
      },
      dataList: [],
      total: 0,
      scrollTopHeight: 0, // 滚动列表距离页面顶部距离
      screenBoxHeight: 0, // 筛选组件高度
      recommendData: false,
      currentBrand: '',
      scrollTop: 0,
      scrollContentStyle: 'height: calc(100vh - 155px)',
      tagList: [],
      brokerDictMap: null,
      customerStatusList: [],
      settleStatusList: [],
      contractTypeList: [],
      showPopup: false,
      showBrandCategoryPopup: false,
      brandCategoryList: [],
      showLine: true,
      brandCategorySelectBefore: [],
      brandCategorySelect: [],
      checkedBrandCategory: [],
      currentTel: '',
      currentBringOrderId: '',
      todoId: '',
      showRejectResonPopup: false,
      rejectReason: '',
      addCustomerPermission: false,
      btnPermission: [],
      showCommissionRustPopup: false,
      currentItem: {}, //当前选择的客户信息
      rejectAttachmentList: [],
      rejectVoiceAttachments: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission']),
    scrollHeight() {
      return `calc(100vh - ${this.scrollTopHeight}px)`
    }
  },
  watch: {
    brandCategorySelect: {
      handler(n) {
        const brandCategoryList = n.map((item) => {
          return {
            brand: item.split('-')[0],
            category: item.split('-')[1]
          }
        }, [])
        this.checkedBrandCategory = brandCategoryList
      },
      immediate: true,
      deep: true
    }
  },
  async mounted() {
    this.brokerDictMap = await this.selectDictMapByCon({
      dictTypeList: ['ROOT_MTDS_BROKER_customer_status', 'ROOT_MTDS_BROKER_contract_type', 'ROOT_MTDS_BROKER_settle_status']
    })
    if (!this.brokerDictMap) {
      return
    }
    this.customerStatusList = (this.brokerDictMap['ROOT_MTDS_BROKER_customer_status'] || []).map((item) => {
      return {
        name: item.label,
        code: item.value
      }
    })
    this.contractTypeList = (this.brokerDictMap['ROOT_MTDS_BROKER_contract_type'] || []).map((item) => {
      return {
        name: item.label,
        code: item.value
      }
    })
    this.settleStatusList = (this.brokerDictMap['ROOT_MTDS_BROKER_settle_status'] || []).map((item) => {
      return {
        name: item.label,
        code: item.value
      }
    })

    uni.$on('refreshBringOrder', (time) => {
      time && this.getDataList()
    })
    uni.$on('UPDATE_BRING_ORDER_LIST', () => {
      this.initStart({ ...this.params, bringOrderId: this.params.id, todoId: this.todoId })
    })
  },
  destroyed() {
    uni.$off('refreshBringOrder')
    uni.$off('UPDATE_BRING_ORDER_LIST')
  },
  methods: {
    ...mapActions(['checkUserMenuToPost', 'selectDictMapByCon']),
    showListFilterPopup() {
      this.$refs.listFilterPopup.show({
        createStartDt: this.params.createStartDt || '',
        createEndDt: this.params.createEndDt || '',
        companyId: this.params.companyId || ''
      })
    },
    handleListFilterConfirm(params) {
      if (params.createStartDt && params.createEndDt) {
        this.params.createStartDt = params.createStartDt
        this.params.createEndDt = params.createEndDt
      } else {
        delete this.params.createStartDt
        delete this.params.createEndDt
      }
      if (params.companyId) {
        this.params.companyId = params.companyId
      } else {
        delete this.params.companyId
      }
      this.getDataList()
    },
    async getAddCustomerPermission() {
      await this.checkUserMenuToPost({
        permission: ['app/serviceNo_create']
      })
      this.addCustomerPermission = this.userMenuPermission['app/serviceNo_create']
    },
    async initStart(query) {
      this.getAddCustomerPermission()
      await this.getPermission()
      this.cleanParams()
      this.todoId = query?.todoId
      this.params.id = query?.bringOrderId

      // 订阅消息跳转
      // 排除的行为类型
      query?.excludeBehaviorActionType && (this.params.excludeBehaviorActionType = query.excludeBehaviorActionType)
      // 时间戳 分配开始时间
      query?.allocateStartDt && (this.params.allocateStartDt = query.allocateStartDt)
      // 时间戳 分配结束时间
      query?.allocateEndDt && (this.params.allocateEndDt = query.allocateEndDt)
      // 布尔 是否创建crm客户
      Object.keys(query || {}).includes('createdCrmCustomer') && (this.params.createdCrmCustomer = query.createdCrmCustomer)
      // 字符串 结算类型
      query?.settleStatus && (this.params.settleStatus = query.settleStatus)
      // 字符串 客户类型
      query?.status && (this.params.status = query.status)
      // 字符串 客户类型 多种
      query?.statusList && (this.params.statusList = query.statusList.split(','))
      // 字符串 结算状态 多种
      query?.settleStatusList && (this.params.settleStatusList = query.settleStatusList.split(','))

      console.log('query===', query)

      await this.getTagTypeList(query?.settleStatus, query?.status, query?.statusList, query?.settleStatusList)
      await this.getDataList()
      await this.getUserBrandCategory()

      this.$nextTick(async () => {
        const scrollContentRect = await this.$u.getRect('#scrollContent')
        const scrollContentTop = scrollContentRect?.top || 0
        const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
        const safeBottomHeight = safeBottomCustomerRect?.height || 0

        this.scrollContentStyle = objectToStyle({
          height: `calc(100vh - (${scrollContentTop + safeBottomHeight}px)`
        })
      })
    },

    cleanParams() {
      this.params.status = ''
      this.params.settleStatus = ''
      this.params.searchKey = ''
      this.rejectReason = ''
      this.rejectAttachmentList = []
      this.rejectVoiceAttachments = []
    },

    biCollectFn() {
      btnCollector(`sale-tool-bring-order-list-click`)
    },

    async getScrollTop() {
      const scrollRect = await this.$u.getRect('#scrollRect')
      this.scrollTopHeight = scrollRect.top
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading) {
        return
      }
      this.params.pageNo = pageNo
      if (this.params.status === '' && !this.params.statusList) {
        this.params.statusList = this.customerStatusList.filter((item) => item.code !== 'all').map((item) => item.code)
      }
      const params = this.$deepClone(this.params)

      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('broker/getBringOrerPage', params)
        this.loading = false
        if (!status) {
          this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '带单列表获取失败')
          return
        }
        const list = (data?.records || []).map((item) => {
          return {
            ...item
          }
        })
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        this.loadingStatus = this.dataList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('带单列表获取失败', error)
      }
    },
    // 批量处理
    batchHandle(status) {
      this.$jumpTo({
        name: 'choose-broker-customer',
        params: { status }
      })
    },
    async exportData(pageNo = 1) {
      this.params.pageNo = pageNo
      if (this.params.status === '' && !this.params.statusList) {
        this.params.statusList = this.customerStatusList.filter((item) => item.code !== 'all').map((item) => item.code)
      }
      const params = this.$deepClone(this.params)
      showLoading('正在导出...')

      try {
        this.loading = true
        const { status, data, message } = await this.$http('broker/exportCustomerByOrg', params)
        this.loading = false
        hideLoading()
        if (!status) {
          this.$Toast(message || '导出失败')
          return
        }
        setTimeout(() => {
          this.$jumpTo({
            name: 'attachmentList',
            params: { type: 'bringOrder', id: data?.id, name: data?.name || '带单数据.xslx', ossKey: data?.ossKey, url: data?.url }
          })
        }, 500)
      } catch (error) {
        this.loading = false
        console.error('导出', error)
      }
    },

    handleCommissionRust() {
      try {
        const params = {
          orgId: this?.userInfo?.orgId
        }
        // 区分个人还是企业
        if (this.currentItem.companyId) {
          params.tagType = 'company'
          params.companyId = this.currentItem.companyId
        } else {
          params.cooperateId = this.currentItem.id
          params.channelMode = this.currentItem.channelMode
          params.brokerId = this.currentItem.brokerId
        }
        this.$jumpTo({
          name: 'cooperate-set-commission',
          params
        })
      } catch (error) {
        console.error('handleToDetail', error)
      }
    },
    handleShowPopup(data) {
      if (data.needUpdateSettleConfig) {
        this.showCommissionRustPopup = true
        this.currentItem = data
      } else {
        this.showPopup = true
        this.currentBringOrderId = data?.bringOrderId
        this.currentTel = data?.tel
      }
    },
    handleShowBrandCategoryPopup(data) {
      if (!this.addCustomerPermission) {
        this.$Toast('当前账号无建档权限，请联系商场管理员开通权限')
        return
      }
      this.showBrandCategoryPopup = true
      this.currentBringOrderId = data?.bringOrderId
    },
    // 接收
    async handleReceive() {
      if (!this.currentTel) {
        return
      }
      this.showPopup = false
      const result = await this.validCustomerTel()
      if (result) {
        Confirm({
          title: '温馨提示',
          content: '已存在相同手机号码的服务号，是否确认接收？',
          confirmText: '确认',
          confirm: async (e) => {
            this.receiveRequest()
          }
        })
      } else {
        this.receiveRequest()
      }
    },
    // 接收接口请求
    async receiveRequest() {
      const params = {
        customerId: this.currentBringOrderId,
        todoId: this.todoId
      }
      const { status, message } = await this.$http('broker/receiveBringOrderCustomer', params)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast('接收成功')
      this.getDataList()
    },
    async validCustomerTel() {
      if (!this.currentTel) {
        return false
      }
      const params = {
        tel: this.currentTel
      }
      let result = false
      try {
        const { status, data, message } = await this.$http('customer/customerVerifyPhone', params)
        if (!status) {
          this.$Toast(message || '手机号码校验失败')
          return
        }
        if (data.salesRepeat) {
          result = true
        }
        return result
      } catch (error) {
        throw new Error(error)
      }
    },
    async handleReceiveAndCreate() {
      if (!this.checkedBrandCategory.length) {
        this.$Toast('请选择品牌品类')
        return
      }
      this.showBrandCategoryPopup = false

      const params = {
        brandCategoryList: this.checkedBrandCategory,
        brokerCustomerId: this.currentBringOrderId,
        todoId: this.todoId
      }
      uni.showLoading({ mask: true, title: '保存中...' })
      const { status, data, message } = await this.$http('broker/createCrmCustomerByBroker', params, { hasToast: false })
      uni.hideLoading()
      if (!status) {
        this.$Toast(message || '新增建档失败')
        uni.hideLoading()
        return
      }
      uni.showToast({
        mask: true,
        duration: 2000,
        title: '建档成功并跳转服务号中，请稍后',
        icon: 'none'
      })
      this.getDataList()
      setTimeout(async () => {
        uni.hideLoading()
        this.jumpToEditCustomer(data)
      }, 2000)
    },
    // 建档成功 - 跳转编辑客户页
    jumpToEditCustomer(data) {
      const params = {
        serviceId: data.serviceId,
        customerId: data.customerId,
        opCollectId: 'app_serviceNo_edit',
        isIndex: 'yes',
        businessSource: 'bringOrder'
      }
      params.currentTab = 'serviceNo'
      this.$jumpTo({
        name: 'add-customer',
        params
      })
    },
    // 驳回客户
    async handleRejectCustomer() {
      if (!this.currentBringOrderId) {
        return
      }
      if (!this.rejectReason) {
        this.$Toast('请填写驳回原因')
        return
      }

      const params = {
        customerId: this.currentBringOrderId,
        todoId: this.todoId,
        orgRejectReason: this.rejectReason,
        rejectAttachmentList: this.rejectAttachmentList,
        rejectVoiceAttachments: this.rejectVoiceAttachments
      }

      const { status, message } = await this.$http('broker/rejectBringOrderCustomer', params)
      if (!status) {
        message && this.$Toast(message)
        return
      }
      this.$Toast('驳回成功')
      await asyncdDelay(500)
      this.handleChangeReject()
      this.rejectReason = ''
      this.rejectAttachmentList = []
      this.rejectVoiceAttachments = []
      this.showRejectResonPopup = false
    },
    handleShowRejectResonPopup(data) {
      this.showRejectResonPopup = true
      this.currentBringOrderId = data?.customerId
    },
    handleCloseRejectResonPopup() {
      this.showRejectResonPopup = false
      this.rejectReason = ''
      this.rejectAttachmentList = []
      this.rejectVoiceAttachments = []
    },
    // 获取用户品牌品类(专业能力)
    async getUserBrandCategory() {
      try {
        const { status, data, message } = await this.$http('common/getBrandListByUserId', { userId: this.userInfo.id || '' })
        if (!status) {
          this.$Toast(message || '标签品牌品类失败')
          return
        }
        const brandCategoryList = data.reduce((ele, item) => {
          if (!ele[item.brandName]) {
            ele[item.brandName] = {
              brand: item.brand,
              brandName: item.brandName,
              children: [{ ...item, brandCategory: item.brand + '-' + item.category }]
            }
          } else {
            ele[item.brandName].children.push({
              ...item,
              brandCategory: item.brand + '-' + item.category
            })
          }
          return ele
        }, [])
        this.brandCategoryList = Object.keys(brandCategoryList).map((i) => brandCategoryList[i])
      } catch (e) {
        console.log('获取品牌品类失败')
      }
    },
    // 选择、取消品牌品类
    clickCategory(item) {
      const index = this.brandCategorySelect.indexOf(item.brandCategory)
      if (index > -1) {
        this.brandCategorySelect.splice(index, 1)
      } else {
        this.brandCategorySelect.push(item.brandCategory)
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    handleChangeReject() {
      this.dataList = []
      this.getDataList()
    },

    async getTagTypeList(settleStatus = '', status = '', statusList = '', settleStatusList = '') {
      this.tagList = [
        {
          name: '客户状态',
          children: this.customerStatusList,
          select: statusList ? statusList.split(',') : [status ? status : 'all']
        },
        {
          name: '合同类型',
          children: this.contractTypeList,
          select: ['all']
        },
        {
          name: '结算状态',
          children: this.settleStatusList,
          select: settleStatusList ? settleStatusList.split(',') : [settleStatus ? settleStatus : 'all']
        }
      ]

      this.$refs.filterTagsRef.init(this.tagList)
    },

    handleSearchClick() {
      this.$emit('handleSearchClick')
    },
    handleSearch(text) {
      this.dataList = []
      this.params.searchKey = text
      this.getDataList()
    },
    // 筛选面板确认回调
    screenConfirm(tagList) {
      this.dataList = []
      const status = tagList[0]?.select[0] || ''
      // 消息订阅跳转
      if (status !== this.params.status) {
        delete this.params.statusList
        delete this.params.settleStatusList
      }
      // 已签合同入参合同类型
      if (this.params.status === 'signed_contract') {
        const contractType = tagList[1]?.select[0] || ''
        this.params.contractType = contractType !== 'all' ? contractType : ''
      } else {
        this.params.contractType = ''
      }
      const settleStatus = tagList[2]?.select[0] || ''
      this.params.status = status !== 'all' ? status : ''
      this.params.settleStatus = settleStatus !== 'all' ? settleStatus : ''

      this.getDataList()
    },
    async getPermission() {
      const menuList = [
        'permission_broker_receipt_batch',
        'permission_broker_allocation_batch',
        'permission_broker_confirm_receipt',
        'permission_broker_allocation',
        'permission_broker_filing',
        'permission_broker_confirm_commission',
        'permission_broker_update',
        'permission_broker_export'
      ]
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.btnPermission = data || []
    },
    checkPermission(permission) {
      return this?.btnPermission.find((item) => item.permission === permission) !== undefined
    }
  },
  async onLoad(query) {}
}
</script>

<style lang="scss" scoped>
.page-head {
  background: #ffffff;
  border-radius: 0 0 24rpx 24rpx;
  .search-box {
    padding: 24rpx;
    .input-box {
      height: 70rpx;
      background: #f7f7f7;
      border-radius: 35rpx;
      overflow: hidden;
    }
  }
  .cooperate-number {
    color: #999999;
    font-size: 24rpx;
    font-weight: 400;
    padding: 24rpx 24rpx 13rpx 24rpx;
    .number-text {
      color: #4378ff;
      font-size: 28rpx;
      font-weight: 600;
    }
  }
}
.page-content {
  height: 0;
  .scroll-content {
    padding: 16rpx 24rpx 24rpx;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
    .service-list {
      background: #fff;
      border-radius: 16rpx;
      display: flex;
      .service-list-item {
        flex: 1;
      }
    }
  }
}
.dialog-content {
  width: 545rpx;
  font-size: 28rpx;
  color: #666666;
  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 48rpx;
  }
}
.dialog-content-brand {
  width: 610rpx;
  max-height: 1000px;
  box-sizing: border-box;
  overflow: auto;

  .title {
    text-align: center;
    font-size: 36rpx;
    color: #333333;
    font-weight: bold;
    padding-bottom: 48rpx;
  }
  .content {
    text-align: center;
    font-size: 32rpx;
    .tag {
      display: inline-block;
      margin: 0 16rpx 10rpx 0;
      padding: 10rpx 18rpx;
      font-size: 28rpx;
      font-weight: 400;
      color: #787b82;
      border-radius: 4rpx;
      background: #eceff5;
      &.disabled {
        opacity: 0.5;
      }
    }
    .active {
      background: $u-primary;
      color: #fff;
    }
  }
}
.popup-bottom-btn {
  width: 100%;
  border-top: 1rpx solid #eee;
  .button {
    width: calc(100% / 2);
    height: 120rpx;
    line-height: 100rpx;
    text-align: center;
    font-size: 34rpx;
    color: #333333;
    font-weight: bold;
  }
  .cancel {
    color: #333333;
    border-right: 1rpx solid #eee;
  }
  .confirm {
    color: #3278ff;
  }
}
.safe-bottom-customer {
  /* 兼容 iOS < 11.2 */
  height: calc(50px + constant(safe-area-inset-bottom));
  /* 兼容 iOS >= 11.2 */
  height: calc(50px + env(safe-area-inset-bottom));
}
.export-btn {
  height: 60rpx;
}
</style>
