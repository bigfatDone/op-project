<template>
  <view class="customer__container">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <view class="customer__service-no">
      <sl-sticky eleId="serviceNoSticky" :scrollTop="scrollTop" :offsetTop="64" :safeAreaInsetBottom="true">
        <view style="height: 10rpx"></view>
        <view class="search-select-box">
          <view class="op-p-x-lg op-p-t-lg op-flex-xy-center">
            <!-- 搜索区域 -->
            <view class="op-flex-1 search-box">
              <sl-search
                v-model="params.searchText"
                class="op-flex-1"
                placeholder="搜索客户姓名/电话/地址/导购等"
                padding="0"
                backgroundColor="#FFF"
                @onSearch="onSearch"
                @onClear="onSearch"
                :showAction="false"
                :clearabled="true"
              >
                <template #right>
                  <view class="search-btn" @click="onSearch()">搜索</view>
                </template>
              </sl-search>
            </view>
            <view
              class="op-p-l-20"
              @click="
                () => {
                  disabledScroll = true
                  showBatchOper = true
                }
              "
            >
              <u-icon name="list-dot" color="#4378ff" size="30px"></u-icon>
            </view>
          </view>
          <u-picker
            :show="showBatchOper"
            :immediateChange="true"
            :columns="[batchOperList]"
            @cancel="batchOperCancel"
            @confirm="batchOperConfirm"
          ></u-picker>

          <!-- 下拉选择 -->
          <view class="op-flex-xy-center op-flex-around op-p-x-lg">
            <view class="create-time-sort op-flex-xy-center" @click="createTimeConfirm">
              <view class="title">建档时间</view>
              <view class="icon asc" style="margin-top: -4rpx">
                <sl-icon name="icon-paixu-shengxu" :color="createTimeSortType === 'asc' ? '#4578ff' : '#333333'" size="12"></sl-icon>
              </view>
              <view class="icon desc" style="margin-left: -10rpx">
                <sl-icon name="icon-paixu-shengxu" :color="createTimeSortType === 'desc' ? '#4578ff' : '#333333'" size="12"></sl-icon>
              </view>
            </view>
            <sl-drop-down-select
              title="是否超时"
              titleSize="28"
              iconSize="13"
              :list="timeoutList"
              @confirm="timeoutConfirm"
              v-model="params.isTodoTaskTimeout"
              class="op-flex op-p-r-10"
              @handleToggle="handleToggle"
            ></sl-drop-down-select>
            <sl-drop-down-select
              title="客户范围"
              titleSize="28"
              iconSize="13"
              :list="userScopeList"
              :isEssential="true"
              @confirm="scopeConfirm"
              v-model="params.scope"
              class="op-flex op-p-r-10"
              @handleToggle="handleToggle"
              v-if="userScopeList && userScopeList.length"
            ></sl-drop-down-select>
            <sl-drop-down-select
              title="渠道来源"
              titleSize="28"
              iconSize="13"
              :list="sourceChannelList"
              :isEssential="true"
              @confirm="sourceChannelConfirm"
              v-model="params.sourceChannelList"
              class="op-flex op-p-r-10"
              @handleToggle="handleToggle"
              v-if="sourceChannelList && sourceChannelList.length"
            ></sl-drop-down-select>
          </view>
        </view>
      </sl-sticky>
      <view class="scroll-content">
        <view
          class="service-list"
          v-for="(item, index) in serviceNoList"
          :key="index"
          :class="{ 'op-m-b-base': index !== serviceNoList.length - 1 }"
        >
          <view class="service-list-item">
            <CustomerItem
              :tabType="tabType"
              :item="item"
              :index="index"
              @read="readItem"
              @measure="handleMeasure"
              @showOtherAction="(e) => showOtherActionFun(e, item)"
              :params="params"
              @telDecrypt="
                (tel, index) => {
                  serviceNoList[index].customerTel = tel
                }
              "
            ></CustomerItem>
          </view>
        </view>
        <view class="op-p-b-10">
          <u-loadmore
            v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && serviceNoList.length)"
            :status="loadingStatus"
            loading-text="努力加载中"
            loadmore-text="轻轻上拉"
            nomore-text="我是有底线的"
            bgColor="transparent"
          />
          <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
      </view>

      <u-datetime-picker
        v-if="showDatetimePicker"
        :show="showDatetimePicker"
        :value="params[pickerKey]"
        :closeOnClickOverlay="true"
        @close="showDatetimePicker = false"
        @cancel="showDatetimePicker = false"
        @confirm="dateTimeConfirm"
        mode="date"
      ></u-datetime-picker>

      <!-- //合同弹框 -->
      <u-modal :show="showModal" title="请选择服务单" :showCancelButton="true" @confirm="confirmFun" @cancel="showModal = false">
        <view v-if="selectState === 'hetong'" class="radio-content">
          <u-radio-group v-model="radiovalue" placement="column">
            <view
              v-for="(item, index) in selectRadioList"
              :key="index"
              class="radio op-p-y-sm op-flex op-flex-y-center op-m-b-10"
              @click.stop="radioChange('', item, 'click')"
            >
              <view class="radio-item">
                <u-radio
                  activeColor="#3D7FFF"
                  labelColor="white"
                  :label="item.name"
                  :name="item.id"
                  @change="(e) => radioChange(e, item, 'select')"
                ></u-radio>
              </view>
              <view class="op-brand" :class="[`op-${item.brand}`]"></view>
              <view class="op-category" :class="[`op-${item.category}`]"></view>
              <view class="op-brand-category-desc">{{ item.customerStatusText }}</view>
            </view>
          </u-radio-group>
        </view>
      </u-modal>
      <!-- 量尺弹窗 -->
      <u-popup
        :show="showMeasurePopup"
        :safeAreaInsetBottom="false"
        overlayOpacity="0.5"
        round="20rpx"
        mode="center"
        @close="showMeasurePopup = false"
      >
        <view class="measure-popup">
          <view class="popup-close" @click="showMeasurePopup = false">
            <u-icon name="close-circle-fill" size="24" color="#ccc"></u-icon>
          </view>
          <view class="popup-title">温馨提示</view>
          <view class="popup-tips">
            <template v-if="measureTips.type === 'measure'">
              <text class="op-brand" :class="[`op-${measureTips.brand}`]"></text>
              <text class="op-category" :class="[`op-${measureTips.category}`]"></text>
              服务单已完成量尺锁客是否在已有的量尺信息上进行编辑?
            </template>
            <template v-else>该客户有已经完成量尺但未提交任务的服务单，请尽快选择责任人提交量尺任务</template>
          </view>
          <view class="popup-confirm">
            <view class="button reset" @click="handleMeasurePopup(measureTips.type, 'reset')">{{ measureTips.cancelText }}</view>
            <view class="button confirm" @click="handleMeasurePopup(measureTips.type, 'confirm')">{{ measureTips.confirmText }}</view>
          </view>
        </view>
      </u-popup>
    </view>

    <!-- <view
      class="create-btn"
      style="bottom: 450rpx"
      @click="toIM"
      v-if="selectState !== 'lost' && selectState !== 'disabled' && selectState !== 'assignedCustomer'"
    >
      <view class="message-btn op-flex-x-center">
        <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="messageBtn"></u-image>
        <view v-if="showNewMsg" class="new-message">NEW</view>
      </view>
      <view class="create-btn-text">群组消息</view>
    </view> -->
    <view
      class="create-btn"
      @click="addService"
      v-if="selectState !== 'lost' && selectState !== 'disabled' && selectState !== 'assignedCustomer'"
    >
      <view class="op-flex-x-center">
        <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="createBtn"></u-image>
      </view>
      <view class="create-btn-text">客户建档</view>
    </view>
    <view
      class="create-btn"
      style="bottom: 150rpx"
      @click="inviteService"
      v-if="selectState !== 'lost' && selectState !== 'disabled' && selectState !== 'assignedCustomer'"
    >
      <view class="op-flex-x-center">
        <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="inviteBtn"></u-image>
      </view>
      <view class="create-btn-text">邀请客户</view>
    </view>
    <u-popup :show="invitePopup" mode="bottom" bgColor="transparent" :safeAreaInsetBottom="false">
      <view class="invite-typelist op-bg-fff safe-padding-bottom">
        <div class="invite-typelist-content op-flex-xy-center">
          <div class="op-flex-1 op-flex-column op-flex-y-center" @click="inviteServiceQrcode">
            <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="inviteQrcodeBtn"></u-image>
            <div class="text">二维码建档</div>
          </div>
          <div class="op-flex-1 op-flex-column op-flex-y-center" @click="inviteWxFollow">
            <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="inviteWxFollowBtn"></u-image>
            <div class="text">分享关注公众号</div>
          </div>
          <div class="op-flex-1 op-flex-column op-flex-y-center" @click="inviteQrcodeFollow">
            <u-image width="100rpx" height="100rpx" mode="heightFix" :lazyLoad="true" :src="inviteQrcodeFollowBtn"></u-image>
            <div class="text">二维码关注公众号</div>
          </div>
        </div>
        <div class="invite-typelist-cancel" @click="inviteService">取消</div>
      </view>
    </u-popup>
    <u-popup :show="invitePopup2" mode="center" bgColor="transparent" :safeAreaInsetBottom="false">
      <view class="invite-popup">
        <view class="invite-popup-close" @click="inviteServiceQrcodeClose">
          <u-icon name="close-circle-fill" size="26" color="#b5b9c6"></u-icon>
        </view>
        <view class="invite-popup-title">{{ invitePopup2tips[invitePopup2type] }}</view>
        <view class="invite-popup-qrcode">
          <view class="invite-popup-qrcode-bg">
            <u-image width="290rpx" height="290rpx" mode="heightFix" :lazyLoad="true" :src="inviteQrcodeBg"></u-image>
          </view>
          <u-image width="250rpx" height="250rpx" mode="heightFix" :lazyLoad="true" :src="qrcode[invitePopup2type]"></u-image>
        </view>
      </view>
    </u-popup>
    <u-safe-bottom></u-safe-bottom>
  </view>
</template>

<script>
import { jumpTo } from '@/utils/uniapi.js'
import { formatDate, initDateTime, handlePathV2, getOauth2AccessToken } from '@/utils/tools'
import { mapActions, mapGetters } from 'vuex'
import { OP_UC_MP_APPID, OP_DESIGNHOME_MP_APPID } from '@/utils/_var'
import { EventBus } from '@/utils/eventBus'
import env from '@/utils/env'

import CustomerItem from './components/customerItem.vue'
const getImgPath = (file) => handlePathV2({ path: '/MTDS/sale-tool-frontend/images/customer/' + file, ossIsPro: true, ossIsCdn: true })

export default {
  components: { CustomerItem },
  data() {
    return {
      messageBtn: getImgPath('message-btn.png'),
      createBtn: getImgPath('create-btn.png'),
      inviteBtn: getImgPath('invite-btn.png'),
      inviteQrcodeBg: getImgPath('invite-qrcode-bg.png'),
      inviteQrcodeBtn: getImgPath('invite-qrcode-btn.png'),
      inviteWxFollowBtn: getImgPath('invite-wx-follow-btn.png'),
      inviteQrcodeFollowBtn: getImgPath('invite-qrcode-follow-btn.png'),
      scrollTop: 0,
      params: {
        customerName: '',
        customerTel: '',
        serviceNo: '',
        customerAddress: '',
        salesman: '',
        reportUserName: '',
        beginCreateDt: initDateTime().startDate, // 建档时间开始
        endCreateDt: initDateTime().endDate, // 建档时间结束
        isRepeat: '', // 重复建档
        customerRank: '', // 星标客户
        isFollow: '', // 跟进状态
        isFollowTxt: '',
        orderBy: 'createDt', // 活创建时间倒序
        desc: true,
        orderByNewCustomer: true, // 未读置顶
        isPayed: '', // 是否交款
        customerSource: '',
        sourceChannel: '', // 渠道来源sourceChannelList
        sourceChannelList: '', // 渠道来源
        sourceChannelListName: '',
        excludeSourceChannelList: '',
        shopId: '',
        salesmanId: '',
        scope: 'self',
        pageSize: 20,
        pageNo: 1,
        customerStatusList: [], // 客户状态
        createFlagList: '', // 创建标识
        searchText: '',
        client: 'wx',
        isArrears: '', // 是否欠款
        channelLabel: '', // 电商标签
        userStatus: '',
        labelIds: '', // 标签ID列表
        hasArrived: '', // 是否已进店，true/false
        correlateWechat: '', // 是否关联潜客微信，true/false
        newCustomer: false,
        workflowNodeStatusList: [], // n_xuqiuqueren ，待派尺
        excludeCustomerStatusList: [], // cs_lost 待派尺
        subSearchType: '',
        searchType: 'customerDesignWorkflow', // 设计流程管理客户
        // searchType: '' // 设计流程管理客户
        isTodoTaskTimeout: '' // 是否超时
      },
      invitePopup: false,
      invitePopup2: false,
      qrcode: {
        register: '',
        follow: ''
      },
      invitePopup2type: '',
      invitePopup2tips: {
        register: '客户注册二维码',
        follow: '扫码关注公众号'
      },
      addCustomerPermission: true,
      selectState: '',
      disabledScroll: false,
      //下拉筛选控制
      showDatetimePicker: false,
      showMeasurePopup: false,
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      userScopeList: [],
      // 是否超时
      timeoutList: [
        { label: '全部', value: '' },
        { label: '已超时', value: true }
      ],
      // 渠道来源选项
      sourceChannelList: [],
      // 创建标识
      customerOrderFlag: [],
      serviceNoList: [],
      total: 0,
      pickerKey: 'beginCreateDt',
      selectObj: null,
      showModal: false,
      radiovalue: '',
      selectRadioList: [],
      measureTips: {
        type: 'measure',
        brand: '',
        category: '',
        measureList: [],
        serviceId: '',
        instanceTaskId: '',
        cancelText: '取消',
        confirmText: '确定'
      },
      isInitScope: true,
      currentFollowTab: 0,
      // 事件锁
      locked: false,
      showBatchOper: false,
      batchOperList: [
        {
          text: '修改设计师',
          type: 'designer',
          status: 'designer',
          permission: 'service-designer-permission'
        },
        {
          text: '修改门店',
          type: 'stores',
          status: 'stores',
          permission: 'service-stores-permission'
        },
        {
          text: '分配客户',
          type: 'customer',
          status: 'assignedCustomer',
          permission: 'app/serviceNo_edit'
        }
      ],
      showNewMsg: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'userMenuPermission', 'userInfo', 'userMenuHref']),
    // 是否已登录
    isLogined() {
      return this.userInfo && this.userInfo?.id
    },
    // 设计总监
    designDirector() {
      return this.userInfo?.positionType === 'designdirector'
    },
    // 创建时间排序类型
    createTimeSortType() {
      if (this.params.orderBy === 'createDt') {
        return this.params.desc ? 'desc' : 'asc'
      }
      return ''
    }
  },
  watch: {
    // 禁用页面滚动
    disabledScroll: {
      deep: true,
      handler(value) {
        //#ifdef MP-WEIXIN
        wx.setPageStyle({
          style: {
            overflow: value ? 'hidden' : 'unset'
          }
        })
        //#endif
      }
    },
    isLogined: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        if (value) {
          this.getAddCustomerPermission()
        }
      }
    }
  },
  methods: {
    ...mapActions(['userInfoInit', 'selectDictMapByCon', 'checkUserMenuToPost', 'getDictHierarchyCacheList']),
    formatDate: formatDate,
    async getAddCustomerPermission() {
      await this.checkUserMenuToPost({
        permission: ['app/serviceNo_create']
      })
      this.addCustomerPermission = this.userMenuPermission['app/serviceNo_create']
    },
    // 初始化当前激活面板
    initStart(queryParams) {
      this.getListData(queryParams)
      this.getCustomercenter()
      uni.removeStorageSync('zbdsQuery')
      this.getNewMsg()
    },
    async getCustomercenter() {
      const { status, data } = await this.$http('user/getCustomercenter', {
        phone: this?.userInfo?.mobile
      })
      if (!status) {
        return
      }
      if (data) {
        this.params.userId = data.id
      }
    },
    addService() {
      if (!this.addCustomerPermission) {
        this.$Toast('当前账号无建档权限，请联系商场管理员开通权限')
        return
      }
      if (!this.userInfo || !this.userInfo.shopId) {
        this.$Toast('当前登录账号不在门店内，不允许建档。')
        return
      }
      this.$jumpTo({
        name: 'add-customer',
        params: {
          workflowType: 'workflow_orderType_design'
        }
      })
    },
    // 邀请客户浮标
    async inviteService() {
      if (+this.userInfo.orgId === 1) {
        this.$Toast('当前账号不在门店内，不允许建档。')
        return
      }
      this.invitePopup = !this.invitePopup
    },
    // 邀请客户二维码建档
    async inviteServiceQrcode() {
      this.invitePopup = false
      this.invitePopup2type = 'register'
      !this.invitePopup2 && !this.qrcode.register && (await this.getQrcode())
      this.invitePopup2 = !this.invitePopup2
    },
    inviteServiceQrcodeClose() {
      this.invitePopup2 = false
    },
    // 分享关注公众号
    async inviteWxFollow() {
      this.invitePopup = false
      uni.navigateToMiniProgram({
        appId: OP_DESIGNHOME_MP_APPID,
        path: 'pages/index/share?token=' + getOauth2AccessToken(),
        extraData: {},
        envVersion: env.envVersion,
        success(res) {
          console.log('success', res)
          if (res.errMsg === 'openMiniProgram:ok') {
            // 打开成功
          } else {
            // 打开失败
            // this.$back()
          }
        },
        fail(res) {
          console.log('fail', res)
        }
      })
    },
    // 二维码关注公众号
    async inviteQrcodeFollow() {
      this.invitePopup = false
      this.invitePopup2type = 'follow'
      !this.invitePopup2 && !this.qrcode.follow && (await this.getQrcode2())
      this.invitePopup2 = !this.invitePopup2
    },
    async getQrcode() {
      const sharePage = 'pages/common/designForMe'
      const _appId = OP_UC_MP_APPID
      const scene = {
        mtdsUserId: this.userInfo.id
      }
      const params = {
        encrypt: true,
        appid: _appId,
        page: sharePage,
        originalScene: JSON.stringify(scene),
        envVersion: env.envVersion,
        width: 500,
        autoColor: false,
        isHyaline: false,
        lineColorR: 1,
        lineColorG: 1,
        lineColorB: 1
      }
      uni.showToast({ title: '生成邀请码', icon: 'loading' })
      const { status, data, message } = await this.$http('common/qrCodeCreate', params)
      uni.hideToast()
      if (!status) {
        this.$Toast(message || '生成邀请码失败')
        return
      }
      this.qrcode.register = data?.qrcodeUrl ? handlePathV2({ path: data?.qrcodeUrl }) : ''
    },
    // 获取IM小程序二维码
    async getQrcode2() {
      const scene = {
        mtdsUserId: this.userInfo.id
      }
      const params = {
        encrypt: true,
        appid: OP_DESIGNHOME_MP_APPID,
        page: 'pages/index/index',
        originalScene: JSON.stringify(scene),
        envVersion: env.envVersion,
        width: 500,
        autoColor: false,
        isHyaline: false,
        lineColorR: 1,
        lineColorG: 1,
        lineColorB: 1
      }
      uni.showToast({ title: '生成二维码', icon: 'loading' })
      const { status, data, message } = await this.$http('common/qrCodeCreate', params)
      uni.hideToast()
      if (!status) {
        this.$Toast(message || '生成二维码失败')
        return
      }
      this.qrcode.follow = data?.qrcodeUrl ? handlePathV2({ path: data?.qrcodeUrl }) : ''
    },
    async switchAccount(accountId) {
      const userInfo = this.userInfo || this.$storage.getItem('USERINFO')
      if (userInfo && accountId && accountId !== userInfo.id) {
        try {
          const { status, message } = await this.$http('common/switchPosition', { id: accountId }, { loading: '正在切换账号...' })
          if (!status) {
            this.$Toast(message || '账号切换失败')
            return
          }
          this.$storage.removeItem('checkShowTipTime')
          this.userInfoInit({ isLogin: false, isReload: true })
        } catch (error) {
          console.error('getDetail', error)
        }
      }
    },
    handleToggle(val) {
      this.disabledScroll = !!val
    },
    batchOperCancel() {
      this.showBatchOper = false
      this.disabledScroll = false
    },
    batchOperConfirm(e) {
      const { value } = e
      this.$jumpTo({
        name: 'customer-chooseCustomer',
        params: { fromType: value[0]['type'], selectState: value[0]['status'], currentParams: JSON.stringify(this.params) }
      })
      this.showBatchOper = false
      this.disabledScroll = false
      console.log(e)
    },
    async showOtherActionFun(e, item) {
      // const res = await this.$http('customer/getContractSignOrder', { serviceId: item.serviceId })

      const { status, data } = await this.$http('customer/getAccessInstanceTask', {
        type: 'userTask',
        assigneeId: this.userInfo.id,
        standardTaskCode: 't_hetongqianding',
        serviceId: item.serviceId
      })
      if (!status) {
        this.$Toast('请重试')
        return
      }

      const orderList = data ? data.records : []
      this.selectRadioList = orderList
      if (e === 'hetong') {
        if (!orderList.length) {
          this.$Toast('当前服务号没有你可办理的合同签订任务')
          return
        }
        if (orderList.length === 1) {
          // taskId:'756511709082484736',orderId:'756511709074096128',
          const params = {
            taskId: orderList[0].id,
            orderId: orderList[0].orderId,
            operateType: 'edit'
          }
          this.$jumpTo({ name: 'todo-task-contract', params })
        } else {
          this.showModal = true
          this.selectState = e
          this.selectObj = item
        }
      } else {
        this.selectObj = item
      }
    },
    getMeasureTodoList(serviceId) {
      return new Promise(async (resolve) => {
        const { status, data } = await this.$http('customer/getMeasureTodoList', { serviceId: serviceId })
        if (!status) {
          resolve(false)
        }
        if (data && data.length) {
          this.measureTips.type = 'task'
          this.measureTips.serviceId = serviceId
          this.measureTips.measureList = data
          this.measureTips.cancelText = '取消'
          resolve(true)
        } else {
          resolve(false)
        }
      })
    },
    async getSubmittedOrderMeasure(serviceId) {
      const { status, data, message } = await this.$http('customer/getSubmittedOrderMeasure', { serviceId: serviceId })
      if (!status) {
        this.$Toast(message || '客户数据获取失败')
        return
      }
      if (!data) {
        this.$jumpTo({
          name: 'commercial-measuring',
          params: { title: '量尺锁客', serviceId: serviceId }
        })
      } else {
        this.showMeasurePopup = true
        this.measureTips = {
          type: 'measure',
          serviceId: serviceId,
          instanceTaskId: data.instanceTaskId,
          measureList: data.measureList,
          brand: data.brand,
          category: data.category,
          cancelText: '重新填写',
          confirmText: '确定'
        }
      }
    },
    async getDraft(serviceId) {
      return new Promise(async (resolve) => {
        const { status, data, message } = await this.$http('customer/getMeasureDraft', { serviceId: serviceId })
        if (!status) {
          this.$Toast(message || '数据获取失败')
          resolve(false)
          return
        }
        if (data.measureList.length) {
          resolve(true)
        }
        resolve(false)
      })
    },
    // 获取服务号详情
    async getServiceNoInfo(serviceId) {
      if (!serviceId) {
        return {}
      }
      const { status, data } = await this.$http('customer/selectCustomerService', {
        telEncrypt: false,
        serviceId
      })
      if (!status) {
        return {}
      }
      return data
    },
    // 已读变更
    readItem(index) {
      this.serviceNoList[index].isRead = false
    },
    async handleMeasure(item) {
      if (this.locked) {
        return
      }
      this.locked = true
      const { total, records } = await this.getMeasureList(item.customerId)
      if (total === 0) {
        await this.addRuler(item)
      } else if (total === 1) {
        this.$jumpTo({
          name: 'pages-measuring-book',
          params: { measuringId: records[0].id, serviceId: item.serviceId, showRecords: 'no', jumpFrom: 'eCustomer' }
        })
      } else {
        this.$jumpTo({
          name: 'pages-measuring-index',
          params: { customerId: item.customerId, serviceId: item.serviceId, sourceChannel: item.sourceChannel, jumpFrom: 'eCustomer' }
        })
      }

      setTimeout(() => {
        // 解🔒
        this.locked = false
      }, 1500)
    },
    // 查询服务号下量尺本
    async getMeasureList(customerId) {
      return new Promise(async (resolve) => {
        const params = {
          searchKey: '',
          createDtStart: '',
          createDtEnd: '',
          sourceChannel: '108',
          customerId: customerId,
          pageNo: 1,
          pageSize: 1
        }
        const { status, message, data } = await this.$http('measuring/measureList', params, {
          loading: false,
          hasToast: false
        })
        if (!status) {
          this.$Toast(message)
          resolve(null)
          return
        }
        resolve(data)
      })
    },
    // 新增量尺记录
    async addRuler(item) {
      const data = await this.getServiceNoInfo(item.serviceId)
      if (!data?.tel) {
        return this.$Toast('获取客户电话号码失败')
      }
      const { customerId, customerName, nickName, customerAddress, serviceId } = item
      const measureData = {
        id: '',
        customerId: customerId,
        potentialCustomerId: '',
        customerName: customerName || nickName,
        customerTel: data.tel,
        locationAddress: {
          mapType: '',
          lat: '',
          lng: '',
          locationAddress: customerAddress || '',
          floorName: ''
        },
        measureGaugeColumnList: [],
        snapshotJsonId: '',
        snapshotJson: ''
      }
      const responseData = await this.measureAdd(measureData, true)
      if (responseData?.data) {
        measureData.id = responseData.data
        uni.$emit('refresh-measuring-index', { type: 'toSearch', data: '' })
        // showRecords 是否显示量尺记录
        this.$jumpTo({
          name: 'pages-measuring-book',
          params: { measuringId: responseData?.data, serviceId: serviceId, showRecords: 'no', jumpFrom: 'eCustomer' }
        })
      }
    },
    async measureAdd(params, tipsIsShow = true) {
      const responseData = await this.$http('measuring/measureSave', params, {
        loading: tipsIsShow,
        hasToast: false
      })
      if (!responseData?.data) {
        uni.showModal({
          title: '温馨提示',
          content: responseData?.message || '系统出错，请稍候再试',
          showCancel: false,
          confirmText: '好的'
        })
        return
      }
      return responseData
    },
    handleMeasurePopup(type, handle) {
      if (type === 'task') {
        if (handle === 'confirm') {
          // uni.setStorageSync('measureServiceOrderList', this.measureTips.measureList)
          const taskIds = this.measureTips.measureList
            .map((item) => {
              return item.instanceTaskId
            })
            .join(',')
          this.$jumpTo({
            name: 'commercial-todo-task',
            params: { taskIds: taskIds }
          })
        }
      } else {
        const params = { title: '量尺锁客', serviceId: this.measureTips.serviceId }
        if (handle === 'confirm') {
          params.handle = 'cover'
          uni.setStorageSync('measureDraftList', this.measureTips.measureList)
        } else {
          params.handle = 'reset'
        }
        this.$jumpTo({
          name: 'commercial-measuring',
          params: params
        })
      }
      this.showMeasurePopup = false
    },
    getTaskListFun(orderId) {
      return new Promise(async (resolve, reject) => {
        this.$http('todoTask/getTaskList', {
          scope: 'self',
          type: 'orderTask',
          pageNo: 1,
          pageSize: 100,
          orderId: orderId,
          standardTaskCode: 't_hetongqianding'
        }).then((res) => {
          resolve(res)
        })
      })
    },
    // count用于控制是否只获取新客户数
    async getListData(params) {
      this.loading = false
      if (this.isInitScope) {
        await this.getUserScope()
        await this.customerTypeInit()
        this.isInitScope = false
      }

      this.getCustomerDicts()
      this.resetParams()
      if (params) {
        Object.keys(this.params).forEach((key) => {
          params[key] && (this.params[key] = params[key])
        })
      }
      await this.getList()
    },
    // 下拉刷新
    pullDownRefresh() {
      this.resetParams()
      this.getList()
    },
    resetParams() {
      this.params.pageNo = 1
      this.total = 0
      this.serviceNoList = []
    },
    setCreateTime(begin, timestamp) {
      let time = begin ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(timestamp, 'yyyy-mm-dd')} ${time}`).valueOf()
      return time
    },
    // 输入框搜索 change
    async onSearch() {
      this.$refs.selectTabs && this.$refs.selectTabs.toSelectOne('cancel', -1)
      this.resetParams()
      await this.getList()
    },

    async getList(pageNo = 1) {
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.serviceNoList = [])
      pageNo === 1 && (this.selectState = '')
      this.params.pageNo = pageNo
      const customerStatusList = this.params?.customerStatusList || []
      const params = this.$deepClone(this.params)
      params['customerStatusList'] = customerStatusList
      params.sourceChannelList = params.sourceChannelList && params.sourceChannelList.split(',')
      params.createFlagList = params.createFlagList && params.createFlagList.split(',')

      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const { status, data, message } = await this.$http('customer/serviceNoPage', params)
        if (!status) {
          this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '客户列表获取失败')
          return
        }
        const list = (data?.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            measureCustomerRegionText: next.customerRegionText,
            customerRegionText: next.customerRegionText ? next.customerRegionText.replace(/\./g, '') : ''
          })
          return prev
        }, [])
        // 计算新客户
        this.serviceNoList = this.serviceNoList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        setTimeout(() => {
          uni.setStorageSync('zbdsQuery', {})
        }, 200)
      } catch (error) {
        this.loadingStatus = this.serviceNoList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('客户列表获取', error)
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.serviceNoList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    async getUserScope() {
      try {
        const { status, data, message } = await this.$http('customer/getUserScope')
        if (!status) {
          console.error('getUserScope error ', message)
          return
        }
        const customer = data?.customer || [
          {
            scope: 'all',
            name: '全部',
            menuId: '',
            sort: 1,
            checked: false
          }
        ]
        this.userScopeList = customer
          .sort((a, b) => {
            return a.sort - b.sort
          })
          .reduce((ele, item) => {
            ele.push({
              label: item.name,
              value: item.scope,
              id: item.menuId || '',
              checked: false
            })
            return ele
          }, [])
      } catch (error) {
        console.error('getUserScope error ', error)
      }
    },
    // 初始化客户类别
    async customerTypeInit() {
      if (this.userScopeList && this.userScopeList.length) {
        const scopeValList = this.userScopeList.map(({ value }) => value)
        const defaultDirectorScope = () => {
          if (scopeValList.includes('all')) {
            return 'all'
          } else if (scopeValList.includes('department')) {
            return 'department'
          } else if (scopeValList.includes('shop')) {
            return 'shop'
          } else if (scopeValList.includes('self')) {
            return 'self'
          }
        }
        // 导购，设计师默认我的，店长默认本店，部门经理默认部门
        const positions = this.$store.getters?.userInfo?.positionList || []
        const positionsStr = JSON.stringify(positions)
        const userScopeListStr = JSON.stringify(this.userScopeList)
        const scopeObj = [
          { name: 'daogou', value: 'self' },
          // { name: 'designer', value: 'self' },
          { name: 'designer', value: 'relation' },
          { name: 'dianzhang', value: 'shop' },
          { name: 'BuMenJiLi', value: 'department' },
          { name: 'ZhiYiJiLiRen', value: 'all' },
          { name: 'LaoBan', value: 'all' },
          { name: 'sysmanager', value: 'all' }
        ]
        if (this.designDirector) {
          scopeObj.push({
            name: 'designdirector',
            value: defaultDirectorScope()
          })
        }
        scopeObj.forEach((item) => {
          // 如果存在对应角色并有对应角色权限则
          if (positionsStr.indexOf(item.name) > -1 && userScopeListStr.indexOf(item.value) > -1) {
            this.params.scope = item.value
          }
        })
        const selectedScope = this.userScopeList.find((item) => item.value === this.params.scope)
        if (!selectedScope) {
          const customerType = JSON.parse(JSON.stringify(this.userScopeList))[0]
          this.params.scope = customerType.value
        }
      }
    },
    async getCustomerDicts() {
      const data = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_order_flag']
      })
      const { ROOT_MTDS_order_flag } = data
      // 创建标识字典数据
      const otherFlag = []
      this.customerOrderFlag = ROOT_MTDS_order_flag.filter((item) => {
        if (item.code === 'ROOT_MTDS_order_flag_normal_wxcp') {
          item.description = '其它'
        }
        if (item.description === '其它') {
          otherFlag.push(item.value)
        }
        return item.description !== '其它'
      }).map((item) => {
        return { label: item.label, value: item.value, checked: false }
      })
      this.customerOrderFlag = [...this.customerOrderFlag, { label: '其它', value: otherFlag.join(',') }]

      // 渠道来源字典数据
      const data1 = await this.getDictHierarchyCacheList({
        type: 'ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL'
      })
      const { ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL } = data1
      const sourceChannelList = ROOT_DICT_RELATION_CONFIGURE_TYPE_SOURCE_CHANNEL.reduce((prev, next) => {
        const composeDescription = next.composeDescription
        if (next.composeIsAvailable === 1 && composeDescription) {
          if (prev[composeDescription]) {
            prev[composeDescription].value.push(next.composeDictValues)
          } else {
            prev[composeDescription] = {
              label: next.composeDescription,
              value: [next.composeDictValues]
            }
          }
        }
        return prev
      }, {})
      this.sourceChannelList = Object.keys(sourceChannelList).reduce((prev, next) => {
        const value = sourceChannelList[next]?.value || []
        prev.push({
          label: next,
          value: value.join(',')
        })
        return prev
      }, [])
      this.sourceChannelList.unshift({ label: '全部', value: '' })
    },
    dateTimeConfirm({ value }) {
      this.params[this.pickerKey] = this.setCreateTime(this.pickerKey.indexOf('begin') > -1, value)
      this.showDatetimePicker = false
      if (this.params.beginCreateDt > this.params.endCreateDt) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
        return
      }
      this.params.pageNo = 1
      this.total = 0

      this.getList()
    },
    /* 一键已读 */
    async doReadAll(pageNo = 1) {
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.serviceNoList = [])
      pageNo === 1 && (this.selectState = '')
      this.params.pageNo = pageNo
      const customerStatusList = this.params?.customerStatusList || []
      const params = this.$deepClone(this.params)
      params['customerStatusList'] = customerStatusList
      params.sourceChannelList = params.sourceChannelList && params.sourceChannelList.split(',')
      params.createFlagList = params.createFlagList && params.createFlagList.split(',')

      try {
        const { status, message } = await this.$http('customer/readAllCustomer', params)
        if (!status) {
          console.error('doReadAll error ', message)
          return
        }
      } catch (error) {
        console.error('doReadAll error ', error)
      }
    },
    // 分值提示
    showActiveScoreTips() {
      uni.showModal({
        title: '温馨提示',
        content: '活跃度分是指根据消费者的线上行为轨迹及导购的跟进服务的综合评分。评分越高，代表客户越活跃，意向更高。',
        showCancel: false
      })
    },
    jumpServiceNoInfo(item) {
      jumpTo({
        name: 'h5',
        params: {
          page: encodeURIComponent(
            `${env.aiUrl}/serviceNo/#/pages/serviceNo/serviceNoInfo?customerId=${item.customerId}&serviceId=${item.serviceId}`
          ),
          title: '服务号详情',
          opCollectId: 'sale-tool-page-h5-fuwuhaoxiangqing'
        }
      })
    },
    // 创建时间排序
    createTimeConfirm() {
      this.params.desc = !this.params.desc
      this.resetParams()
      this.getList()
    },
    // 客户范围选择
    scopeConfirm(data) {
      this.params.scope = data
      this.resetParams()
      this.getList()
    },
    // 渠道来源选择
    sourceChannelConfirm(data) {
      this.params.sourceChannelList = data
      this.resetParams()
      this.getList()
    },
    // 是否超时选择
    timeoutConfirm(data) {
      this.params.isTodoTaskTimeout = data
      this.resetParams()
      this.getList()
    },
    // 单选合同
    radioChange(e, item, type) {
      if (type === 'click') {
        this.radiovalue = item.id
      } else {
      }
    },
    async confirmFun() {
      if (!this.radiovalue) {
        this.$Toast('请选择服务单')
      } else {
        this.showModal = false
        const find = this.selectRadioList.find((item) => item.id === this.radiovalue)
        if (find?.id) {
          const params = {
            taskId: find.id,
            orderId: find.orderId,
            operateType: 'edit'
          }
          this.$jumpTo({ name: 'todo-task-contract', params })
          this.radiovalue = ''
        }
      }
    },
    async getNewMsg() {
      const { status, data } = await this.$http('customer/haveNewMsg')
      if (status) {
        this.showNewMsg = data
      }
    },
    toIM() {
      // 取消新消息标识
      this.$http('customer/readNewMsg')
      this.showNewMsg = false
      // 打开im小程序
      const options = {
        appId: OP_DESIGNHOME_MP_APPID,
        extraData: {
          token: getOauth2AccessToken()
        },
        envVersion: env.envVersion,
        allowFullScreen: true
      }
      if (uni.openEmbeddedMiniProgram) {
        uni.openEmbeddedMiniProgram(options)
      } else if (uni.navigateToMiniProgram) {
        uni.navigateToMiniProgram(options)
      }
    }
  },
  async onLoad(query) {
    const params = {
      ...query
    }
    if (query?.beginCreateDt) {
      params.beginCreateDt = Number(query.beginCreateDt)
    }
    if (query?.endCreateDt) {
      params.endCreateDt = Number(query.endCreateDt)
    }
    if (query?.accountId) {
      await this.switchAccount(query.accountId)
    }
    if (query?.paichi) {
      params.workflowNodeStatusList = ['n_xuqiuqueren']
      params.excludeCustomerStatusList = ['cs_lost']
    }
    // 页面直接进入客户模块 如果token失效 会在续签之后刷新onLoad 所以这里强制isLoad为false
    this.isLoad = false

    this.initStart(params)

    uni.$on('refreshCustomer', (params) => {
      this.getListData(params)
    })
  },
  onShow() {
    uni.hideTabBar({ animation: false })
    this.isLoad = false
  },
  onPageScroll(data) {
    // 关闭当前所有激活的选择项
    EventBus.$emit('DROP_DOWN_SELECT_TOGGLE')
    uni.$u.throttle(() => {
      this.scrollTop = data.scrollTop + Math.random()
    }, 0)
  },
  // 上拉加载
  onReachBottom() {
    this.reachBottom()
  },
  // 下拉刷新
  async onPullDownRefresh() {
    if (this.disabledScroll) {
      return
    }
    uni.showLoading({ title: 'loading...' })
    this.isLoad = false
    this.$refs.shoppersCardRef && this.$refs.shoppersCardRef.getBizcard()
    this.pullDownRefresh()
    uni.stopPullDownRefresh()
    uni.hideLoading()
  },
  onUnLoad() {
    uni.$off('refreshCustomer')
  }
}
</script>

<style lang="scss" scoped>
.customer__container {
  height: 100vh;
  padding-bottom: 50px;
  box-sizing: border-box;
  .create-btn {
    position: fixed;
    width: 112rpx;
    bottom: 300rpx;
    right: 15rpx;
    z-index: 3;
    .create-btn-text {
      width: 112rpx;
      height: 34rox;
      line-height: 34rpx;
      border-radius: 999rpx;
      font-size: 24rpx;
      font-weight: 600;
      color: #fff;
      position: absolute;
      bottom: -10rpx;
      left: 0;
      background-color: #86a8ff;
      text-align: center;
    }
    .message-btn {
      position: relative;
      .new-message {
        position: absolute;
        top: 0;
        right: -10rpx;
        width: 58rpx;
        height: 28rpx;
        line-height: 28rpx;
        font-size: 18rpx;
        text-align: center;
        background: #ff3141;
        color: #fff;
        border-radius: 14rpx 14rpx 14rpx 0;
      }
    }
  }

  .invite-popup {
    width: 574rpx;
    height: 622rpx;
    // background-image: linear-gradient(180deg, #dde7ff 0%, #ffffff 66%, #ffffff 100%);
    background-color: #fff;
    border-radius: 28rpx;
    position: relative;
    .invite-popup-close {
      position: absolute;
      top: 30rpx;
      right: 30rpx;
    }
    .invite-popup-title {
      margin-top: 80rpx;
      font-size: 36rpx;
      font-weight: 600;
      color: #333;
      text-align: center;
    }
    .invite-popup-qrcode {
      margin: 60rpx auto 0;
      position: relative;
      width: 290rpx;
      height: 290rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      .invite-popup-qrcode-bg {
        position: absolute;
        left: 0;
        top: 0;
      }
    }
  }
  .customer-tabs-item {
    padding-left: 75px;
    align-items: center;
    align-self: center;
  }

  .customer__service-no {
    .search-select-box {
      background: #ffffff;
    }
    .search-box {
      background: #f1f3f5;
      border: 2rpx solid #c4d5ff;
      border-radius: 999rpx;
      box-sizing: content-box;
      overflow: hidden;
    }
    .search-btn {
      line-height: 1;
      padding: 20rpx 30rpx;
      background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
      border-radius: 999rpx;
      border: 4rpx solid #c4d5ff;
      font-size: 28rpx;
      font-weight: 400;
      color: #ffffff;
      text-align: center;
    }

    .create-time-sort {
      .title {
        font-size: 28rpx;
        font-weight: 400;
        color: #333333;
        font-weight: 500;
      }
      .icon {
        margin-left: 6rpx;
        &.asc {
          transform: rotate(180deg);
        }
      }
    }
    .scroll-content {
      padding: 16rpx 24rpx;
      box-sizing: border-box;
      .service-list {
        background: #fff;
        border-radius: 12rpx;
        display: flex;
        &-checkbox {
          width: 36rpx;
          padding-left: 10rpx;
          padding-top: 114rpx;
        }
        &-item {
          flex: 1;
        }
      }
    }
    .foot-fixed {
      padding: 16rpx 24rpx 0 24rpx;
      position: fixed;
      width: calc(100% - 48rpx);
      bottom: 160rpx;
    }
    .loadmore-tips {
      padding: 12rpx 0;
    }
    .radio-content {
      max-height: 300px;
      overflow: auto;
      width: 80%;
      .radio {
        background: #eee;
        border-radius: 10rpx;
        padding: 10rpx;
        .radio-item {
          width: 46rpx;
        }
      }
    }
    .blue {
      color: #5581ed;
    }
  }

  .measure-popup {
    width: 560rpx;
    box-sizing: border-box;
    padding: 60rpx 0 50rpx 0;
    position: relative;
    .popup-close {
      position: absolute;
      top: 24rpx;
      right: 24rpx;
    }
    .popup-tips {
      padding: 40rpx 75rpx;
      font-size: 30rpx;
      font-weight: 400;
      color: #333;
    }
    .popup-title {
      text-align: center;
      font-size: 36rpx;
      font-weight: 500;
      color: #333;
    }
    .popup-confirm {
      margin-top: 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-around;
      .button {
        border-radius: 45rpx;
        width: 220rpx;
        display: inline-block;
        text-align: center;
        padding: 20rpx 0;
        font-size: 34rpx;
        font-weight: 400;
      }
      .confirm {
        background: #4378ff;
        color: #fff;
        font-weight: 600;
      }
      .reset {
        background: #fff;
        border: 1rpx solid #ccc;
        color: #999;
      }
    }
  }
}
.invite-typelist {
  border-radius: 30rpx 30rpx 0 0;
  &-content {
    padding: 50rpx 21rpx 44rpx;
    .text {
      margin-top: 23rpx;
      height: 37rpx;
      line-height: 37rpx;
      font-family: PingFangSC-Regular;
      font-weight: 400;
      font-size: 26rpx;
      color: #666666;
    }
  }
  &-cancel {
    border-top: 10rpx solid #f2f2f2;
    height: 123rpx;
    line-height: 123rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 36rpx;
    color: #333333;
    text-align: center;
  }
}
</style>
