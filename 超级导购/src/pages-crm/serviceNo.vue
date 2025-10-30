<template>
  <view class="customer__service-no">
    <view style="height: 20rpx"></view>
    <view class="op-p-x-lg op-p-t-lg op-flex-xy-center search-content-box">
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
      <view class="op-p-l-20" @click="showBatchOper = true">
        <u-icon name="list-dot" color="#4378ff" size="30px"></u-icon>
      </view>
    </view>
    <view class="search-select-box">
      <u-picker
        :show="showBatchOper"
        :immediateChange="true"
        :columns="[batchOperList]"
        @cancel="batchOperCancel"
        @confirm="batchOperConfirm"
      ></u-picker>

      <!-- 下拉选择 -->
      <view class="op-flex-xy-center op-flex-between op-p-x-lg">
        <sl-drop-down-select
          title="活跃排序"
          :list="sortTypeList"
          @confirm="sortTypeConfirm"
          v-model="sortTypeValue"
          class="op-flex op-p-r-10"
          v-if="sortTypeList && sortTypeList.length"
        ></sl-drop-down-select>
        <sl-drop-down-select
          title="客户状态"
          multiple
          :list="customerStatusList"
          @confirm="customerStatusConfirm"
          v-model="customerStatusValue"
          class="op-flex op-p-r-10"
          v-if="customerStatusList && customerStatusList.length"
        ></sl-drop-down-select>
        <sl-drop-down-select
          title="客户范围"
          :list="userScopeList"
          :isEssential="true"
          @confirm="scopeConfirm"
          v-model="params.scope"
          class="op-flex op-p-r-10"
          v-if="userScopeList && userScopeList.length"
        ></sl-drop-down-select>
        <sl-drop-down-select
          title="渠道来源"
          :list="sourceChannelList"
          @confirm="sourceChannelConfirm"
          v-model="params.sourceChannelList"
          class="op-flex op-p-r-10"
          v-if="sourceChannelList && sourceChannelList.length && tabType !== 'eCommerce'"
        ></sl-drop-down-select>

        <view class="op-flex select-all-button" @tap="showScreen">
          <sl-icon
            label="筛选"
            labelPos="right"
            labelSize="26rpx"
            labelColor="#333"
            space="5"
            name="shaixuan"
            color="#666"
            size="14"
          ></sl-icon>
        </view>
      </view>
    </view>
    <scroll-view
      id="scrollContent"
      class="scroll-content"
      :scroll-top="scrollTop"
      :style="scrollContentStyle"
      scroll-y
      @scrolltolower="reachBottom"
    >
      <view
        class="service-list"
        v-for="(item, index) in serviceNoList"
        :key="index"
        :class="{ 'op-m-b-base': index !== serviceNoList.length - 1 }"
      >
        <view class="service-list-item">
          <ServiceNoItem
            :ref="`serviceNoItemRef${index}`"
            :tabType="tabType"
            :item="item"
            :index="index"
            @read="readItem"
            @measure="handleMeasure"
            @showOtherAction="(e) => showOtherActionFun(e, item, $refs[`serviceNoItemRef${index}`])"
            :buttonList="buttonList"
            :params="params"
            @telDecrypt="
              (tel, index) => {
                serviceNoList[index].customerTel = tel
              }
            "
          ></ServiceNoItem>
        </view>
      </view>
      <view style="padding-bottom: 1rpx">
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
    </scroll-view>
    <view id="safeBottomCustomer" class="safe-bottom-customer"></view>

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

    <ServiceNoPopup
      ref="serviceNoPopupRef"
      :tabType="tabType"
      :userScopeList="userScopeList"
      :customerStatusList="customerStatusList"
      :customerOrderFlag="customerOrderFlag"
      :sourceChannelList="sourceChannelList"
      :customerSourceList="customerSourceList"
      :subsidyTypeOptions="subsidyTypeOptions"
      @confirm="screenConfirm"
      @close="screenClose"
      @onClickRead="screenOnClickRead"
    ></ServiceNoPopup>

    <!-- // 更多 -->
    <u-action-sheet
      :actions="otherActionList"
      :show="showOtherActionList"
      :closeOnClickOverlay="true"
      :safeAreaInsetBottom="true"
      :closeOnClickAction="true"
      @select="handleOperation"
      cancelText="取消"
      @close="showOtherActionList = false"
    ></u-action-sheet>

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
            <view class="op-brand" :class="['op-' + item.brand]"></view>
            <view class="op-category" :class="['op-' + item.category]"></view>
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
            <text class="op-brand" :class="['op-' + measureTips.brand]"></text>
            <text class="op-category" :class="['op-' + measureTips.category]"></text>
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
</template>

<script>
import { jumpTo } from '@/utils/uniapi.js'
import { DEFAULT_HEAD } from '@/utils/_var'
import { formatDate, initDateTime, objectToQuery, objectToStyle } from '@/utils/tools'
import { mapActions, mapGetters } from 'vuex'
import env from '@/utils/env'
import { btnCollector } from '@/utils/tools'
import { Alert, Confirm } from '@/utils/dialog'

import ServiceNoPopup from './components/service-no-popup.vue'
import ServiceNoItem from './components/service-no-item.vue'

export default {
  components: { ServiceNoPopup, ServiceNoItem },
  props: {
    currentParams: {
      type: Object,
      default: () => {}
    },
    tabType: {
      type: String,
      default: 'serviceNo'
    },
    scrollTop: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      //下拉筛选控制
      showDatetimePicker: false,
      showMeasurePopup: false,
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      timeSort: 'desc',
      userScopeList: [],
      selectTabsList: [],
      selectAllTitle: ['时间选择', '客户状态', '渠道来源'],
      // 时间排序选项
      sortTypeList: [],
      // 时间排序value
      sortTypeValue: 'createDt-desc',
      // 客户状态选项
      customerStatusList: [],
      // 客户状态value
      customerStatusValue: [],
      // 渠道来源选项
      sourceChannelList: [],
      // 客户来源选项
      customerSourceList: [],
      // 创建标识
      customerOrderFlag: [],
      // 国补类型
      subsidyTypeOptions: [],
      serviceNoList: [],
      total: 0,
      pickerKey: 'beginCreateDt',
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
        orderByNewCustomer: true, // 未读置顶
        isPayed: '', // 是否交款
        customerSource: '', //客户来源
        channelLabelList: [], //渠道来源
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
        desc: true,
        newCustomer: false,
        workflowNodeStatusList: [], // n_xuqiuqueren ，待派尺
        excludeCustomerStatusList: [], // cs_lost 待派尺
        subSearchType: '', // salestool_measure_assist 待量尺
        customerId: ''
      },
      // 客户模块权限
      serviceNoMenuDataList: null,
      buttonList: [
        {
          name: '轨迹',
          title: '客户详情',
          type: 'hudongleida',
          permission: '',
          isH5: true,
          isHaveAuth: false,
          url: '/serviceNo/#/pages/serviceNo/serviceNoInfo',
          params: {
            isNeedAuth: 'no',
            serviceId: '',
            customerId: '',
            serviceType: '',
            isIndex: 'yes'
          }
        },
        {
          name: '派尺',
          title: '分配设计师',
          type: 'paichi',
          permission: 'app_serviceNo_fenpei',
          isH5: true,
          isHaveAuth: false,
          url: '/serviceNo/#/pages/serviceNo/assignDesigner',
          params: {
            isNeedAuth: 'no',
            serviceId: '',
            customerId: '',
            serviceType: '',
            isIndex: 'yes'
          }
        },
        {
          name: '量尺',
          title: '量尺锁客',
          type: 'liangchi',
          permission: '',
          isH5: false,
          isHaveAuth: false,
          url: '',
          params: {
            isNeedAuth: 'no',
            serviceId: '',
            customerId: '',
            serviceType: '',
            isIndex: 'yes'
          }
        },
        {
          name: '收款',
          title: '款项管理',
          type: 'shoukuan',
          permission: '/service/financial',
          isH5: true,
          isHaveAuth: false,
          url: '/finance/#/pages/finance/refund',
          params: {
            isNeedAuth: 'no',
            serviceId: '',
            scope: '',
            isIndex: 'yes',
            ifReturn: 'no'
          }
        },
        {
          name: '合同',
          title: '款项管理',
          type: 'hetong',
          permission: '/service/contract',
          isH5: true,
          isHaveAuth: false,
          url: '/finance/#/pages/finance/refund',
          params: {
            isNeedAuth: 'no',
            serviceId: '',
            scope: '',
            isIndex: 'yes',
            ifReturn: 'no'
          }
        },
        {
          name: '更多',
          title: '客户详情',
          type: 'gengduo',
          permission: '/service/more',
          isH5: true,
          isHaveAuth: false,
          url: '/serviceNo/#/pages/serviceNo/serviceNoInfo',
          params: {
            isNeedAuth: 'no',
            serviceId: '',
            customerId: '',
            serviceType: '',
            isIndex: 'yes'
          }
        }
      ],

      showOtherActionList: false,
      serviceNoItemRef: null,
      otherActionDefaultList: [
        {
          name: '编辑',
          type: 'app/serviceNo_edit',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/addServiceNo`,
          disabled: true,
          opCollectId: 'app_serviceNo_edit'
        },
        {
          name: '电子签约',
          type: 'app/mtds_electronic_signing',
          disabled: true,
          opCollectId: 'app_serviceNo_mtds_electronic_signing'
        },
        {
          name: '申请',
          type: 'app/serviceNo_addApply',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/addApply`,
          disabled: true,
          opCollectId: 'app_serviceNo_addApply'
        },
        {
          name: '失单', // todo
          type: 'app/serviceNo_edit',
          disabled: true,
          opCollectId: 'app_serviceNo_lost'
        },
        {
          name: '失效', // todo
          type: 'app/serviceNo_edit',
          disabled: true,
          opCollectId: 'app_serviceNo_disabled'
        },
        {
          name: '变更潜客关系', // todo
          type: 'app/serviceNo_edit',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/unbindPotential`,
          disabled: true,
          opCollectId: 'app_serviceNo_unbindPotential'
        },
        {
          name: '补发验证码', // todo
          type: 'app/serviceNo_edit',
          disabled: true,
          opCollectId: 'app_serviceNo_reissueVerificationCode'
        },
        {
          name: '分配客户', // todo
          type: 'app/serviceNo_edit',
          disabled: true,
          opCollectId: 'app_serviceNo_assignedCustomer'
        },
        {
          name: '打标签',
          type: 'service/set_label',
          page: `${env.aiUrl}/serviceNo/#/pages/public/setLabel`,
          disabled: true,
          opCollectId: 'app_service_set_label'
        },
        {
          name: '填写发票',
          type: 'app_cross_mall_invoice',
          page: `${env.aiUrl}/serviceNo/#/pages/serviceNo/invoiceInfo`,
          disabled: true,
          opCollectId: 'app_cross_mall_invoice'
        },
        {
          name: '下定抽奖',
          type: 'app/serviceNo_lottery',
          disabled: false,
          opCollectId: 'app/serviceNo_lottery'
        },
        {
          name: '施工进度',
          type: 'app/serviceNo_edit',
          disabled: false,
          opCollectId: 'app_serviceNo_construction_progress'
        },
        {
          name: '国补标识申请',
          type: 'app/national_sign_apply',
          disabled: false,
          opCollectId: 'app/national_sign_apply'
        },
        {
          name: '确认进店',
          type: 'app/serviceNo_edit',
          disabled: true,
          opCollectId: 'app/confirm_entry_store'
        }
      ],
      otherActionList: [],
      selectObj: null,
      selectState: '',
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
      locked: false, // 事件🔒
      showBatchOper: false,
      batchOperList: [
        {
          text: '修改业务员',
          type: 'salesman',
          permission: 'service-salesman-permission'
        },
        {
          text: '修改设计师',
          type: 'designer',
          permission: 'service-designer-permission'
        },
        {
          text: '修改门店',
          type: 'stores',
          permission: 'service-stores-permission'
        }
      ],
      scrollContentStyle: 'height: calc(100vh - 185px)',
      hasMtdsESignManagement: false // 是否有经销商电子签约权限
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref']),
    // 是否已登录
    isLogined() {
      return this.userInfo && this.userInfo?.id
    }
  },
  watch: {
    isLogined: {
      immediate: true,
      deep: true,
      handler: async function (value) {
        if (value) {
          // isLogined在登录页面获取到用户信息后立即改变了，立即触发了这个地方
          // 但store中的token还未存（改变），导致获取不到token，所以延迟200ms
          setTimeout(() => {
            this.checkUserMenuToPostFun()
          }, 200)
        }
      }
    },
    params: {
      handler(n) {
        this.$emit('change', n.scope)
      },
      immediate: true,
      deep: true
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount', 'selectDictMapByCon', 'getDictHierarchyCacheList', 'checkUserMenuToPost']),
    formatDate: formatDate,
    objectToStyle,
    batchOperCancel() {
      this.showBatchOper = false
    },
    batchOperConfirm(e) {
      const { value } = e
      this.$jumpTo({
        name: 'customer-chooseCustomer',
        params: { fromType: value[0]['type'], selectState: value[0]['type'], scope: this.params.scope }
      })
      this.showBatchOper = false
    },
    async showOtherActionFun(e, item, serviceNoItemRef = null) {
      // const res = await this.$http('customer/getContractSignOrder', { serviceId: item.serviceId })
      this.serviceNoItemRef = serviceNoItemRef && serviceNoItemRef.length && serviceNoItemRef[0] // 保存当前实例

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
        // 当前时间
        const now = new Date()
        const oneDayInMs = 24 * 60 * 60 * 1000
        // 存在 待确认 并且（欧派品牌 并且  超过二十四小时还未发送验证码的 或者 非欧派品牌）的服务单需要展示 补发验证码
        const find = orderList.find((item) => {
          return (
            item.contractConfirmStatus === 'confirming' &&
            (item.brand !== 'brand_oppein' ||
              (item.brand === 'brand_oppein' && now - new Date(item?.sendDt) > oneDayInMs && !item.sentConfirmVerificationCode))
          )
        })
        if (find?.serviceId) {
          this.otherActionList = this.otherActionDefaultList //补发验证码
        } else {
          this.otherActionList = this.otherActionDefaultList.filter(
            (other) => other.opCollectId !== 'app_serviceNo_reissueVerificationCode'
          )
        }
        if (!item.zhHomeCustomerCO) {
          this.otherActionList = this.otherActionList.filter((other) => other.opCollectId !== 'app_serviceNo_construction_progress')
        }
        // 根据白色单提供入口，添加【添加跟进按钮】
        const hasInWhitelist = await this.$http('customer/checkWhitelist', {
          businessType: 'sale_tool_dynamicsFollow_login',
          businessId: this.userInfo.orgNo
        })
          .then((res) => res.data)
          .catch((_) => false)
        if (hasInWhitelist) {
          this.otherActionList.push({
            name: '添加跟进',
            type: 'app/followup_add',
            page: null,
            disabled: false,
            opCollectId: 'app_followup_add'
          })
        }
        this.selectObj = item
        this.showOtherActionList = true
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
    // 保留原橱柜电商量尺功能代码
    // async handleMeasure(item) {
    //   uni.removeStorageSync('measureDraftList')
    //   this.measureTips = {
    //     type: 'measure',
    //     brand: '',
    //     category: '',
    //     measureList: [],
    //     serviceId: '',
    //     instanceTaskId: '',
    //     cancelText: '重新填写',
    //     confirmText: '确定'
    //   }
    //   // 量尺签到页面需要校验省市区
    //   uni.setStorageSync('customerRegionText', item.measureCustomerRegionText)
    //   // 先查询服务号下的已提交但未办理量尺的服务单列表
    //   const res = await this.getMeasureTodoList(item.serviceId)
    //   if (res) {
    //     // 如果有，弹窗提示选责任人
    //     this.showMeasurePopup = true
    //   } else {
    //     // 如果无，查草稿
    //     const draftRes = await this.getDraft(item.serviceId)
    //     if (draftRes) {
    //       this.$jumpTo({
    //         name: 'commercial-measuring',
    //         params: { serviceId: item.serviceId }
    //       })
    //     } else {
    //       this.getSubmittedOrderMeasure(item.serviceId)
    //     }
    //   }
    // },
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
      const { customerId, customerName, nickName, customerAddress, serviceId, sourceChannel } = item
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
      if (this.tabType === 'eCommerce') {
        measureData.sourceChannel = sourceChannel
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
    async checkUserMenuToPostFun() {
      // checkUserMenuToPost接口有个大坑
      // 配置了使用范围的权限模块，如果不符合条件，status返回false
      // 会导致其他菜单都无法初始化成功 例：app/serviceNo_lotteryd
      await this.checkUserMenuToPost({
        href: [{ type: 'LOST_ARTICLES_SYS' }]
          .concat(this.otherActionDefaultList.filter((x) => x.type !== 'app/serviceNo_lottery'))
          .map((x) => x.type)
      })
      // 获取是否有经销商电子签约权限
      await this.getMtdsESignPermission()
      console.log(this.userMenuHref, 'this.userMenuHref')
      this.$nextTick(() => {
        this.otherActionDefaultList.forEach((x) => {
          x.disabled = !this.userMenuHref[x.type] || false
        })
        this.otherActionDefaultList = this.otherActionDefaultList.filter((item) => {
          if (item.type === 'app/mtds_electronic_signing') {
            return Boolean(this.userMenuHref[item.type]) && this.hasMtdsESignManagement
          }
          if (item.type === 'app/serviceNo_lottery') {
            return Boolean(this.userMenuHref[item.type])
          }
          return true
        })
        this.otherActionList = this.otherActionDefaultList.filter((other) => other.opCollectId !== 'app_serviceNo_reissueVerificationCode')
      })
    },
    // 欧铂丽下单抽奖海报
    async ouboliLottery(serviceId) {
      const { status, data } = await this.$http('finance/selectServiceLuckydrawInfo', { serviceId })
      if (status && data) {
        this.$jumpTo({
          name: 'common-poster',
          params: {
            activityType: 'OB-OBL1'
          }
        })
      } else {
        this.$Toast('暂无符合抽奖条件的订单')
      }
    },
    // 更多
    async handleOperation(item) {
      if (item.disabled) {
        return
      }
      const params = {
        serviceId: this.selectObj.serviceId,
        customerId: this.selectObj.customerId,
        opCollectId: item.opCollectId,
        isIndex: 'yes'
      }
      switch (item.name) {
        case '编辑':
          params.currentTab = this.tabType
          this.$jumpTo({
            name: 'add-customer',
            params
          })
          break
        case '申请':
          if (!this.selectObj.customerRegionText) {
            this.$Toast('该客户未完善地区信息')
            return
          }
          if (!this.selectObj.customerAddress) {
            this.$Toast('该客户未完善详细地址信息')
            return
          }
          break
        case '失单':
          this.$jumpTo({
            name: 'customer-chooseCustomer',
            params: { fromType: 'lost', selectState: 'lost', customerId: this.selectObj.customerId }
          })
          break
        case '失效':
          this.$jumpTo({
            name: 'customer-chooseCustomer',
            params: { fromType: 'disabled', selectState: 'disabled', customerId: this.selectObj.customerId }
          })
          break
        case '变更潜客关系':
          this.$jumpTo({
            name: 'potential-choosePotential',
            params: {
              customerId: this.selectObj.customerId
            }
          })
          break
        case '补发验证码':
          '待确认服务单均已发送验证码，无需补发'

          this.$http('customer/sendContractConfirmSms', {
            serviceId: this.selectObj.serviceId
          }).then((res) => {
            this.$Toast(res.message)
            return
          })
          break
        case '分配客户':
          this.$jumpTo({
            name: 'customer-chooseCustomer',
            params: {
              fromType: 'customer',
              selectState: 'assignedCustomer',
              currentParams: JSON.stringify(this.params),
              customerId: this.selectObj.customerId
            }
          })
          break
        case '填写发票':
          params.operationType = 'ADD'
          break
        case '下定抽奖':
          this.ouboliLottery(this.selectObj.serviceId)
          break
        case '施工进度':
          console.log('施工进度', this.selectObj)
          Alert(
            `是否复制链接到浏览器查看施工进度？`,
            () => {
              let fileLink = ''
              if (env.nodeEnvType === 'PRO') {
                // eslint-disable-next-line max-len
                fileLink = `https://ai.oppein.com/super-decoration/#/pages-common/h5/publish?toPath=projectDetail&customerId=${this.selectObj?.zhHomeCustomerCO?.customerId}`
              } else {
                // eslint-disable-next-line max-len
                fileLink = `https://aiuat.oppein.com/super-decoration/#/pages-common/h5/publish?toPath=projectDetail&customerId=${this.selectObj?.zhHomeCustomerCO?.customerId}`
              }
              this.$copyText(fileLink)
            },
            '点击复制'
          )
          break
        case '国补标识申请':
          this.$jumpTo({
            name: 'addNationalSignApply',
            params: {
              serviceId: this.selectObj.serviceId,
              customerId: this.selectObj.customerId
            }
          })
          break
        case '添加跟进':
          if (
            this.serviceNoItemRef &&
            this.serviceNoItemRef.jumpServiceNoInfo &&
            typeof this.serviceNoItemRef.jumpServiceNoInfo === 'function'
          ) {
            this.serviceNoItemRef.jumpServiceNoInfo(null, 'FOLLOW_UP_FORM_POPUP')
          }
          break
        case '确认进店':
          Confirm({
            content: '确认客户是否进店',
            confirmText: '确认',
            cancelText: '取消',
            confirm: () => {
              this.handleConfirmEntryStore()
            }
          })
          break
        case '电子签约':
          this.$jumpTo({
            name: 'contract-management',
            params: {
              serviceId: this.selectObj.serviceId
            }
          })
          break
        default:
      }
      btnCollector(item.opCollectId)
      const titleArr = ['申请', '打标签', '填写发票']
      if (titleArr.includes(item.name)) {
        this.$jumpTo({
          name: 'customer-h5',
          params: {
            page: encodeURIComponent(`${item.page}?${objectToQuery(params)}`),
            title: item.name
          }
        })
      }
    },
    async handleConfirmEntryStore() {
      const params = {
        serviceId: this.selectObj.serviceId,
        arriveStatus: 'true'
      }
      try {
        const { status, message } = await this.$http('customer/updateServiceArriveStatus', params)
        if (!status) {
          console.error('updateServiceArriveStatus error ', message)
          return
        }
        this.$Toast(message)
      } catch (error) {
        console.error('updateServiceArriveStatus error ', error)
      }
    },
    // count用于控制是否只获取新客户数
    async initStart(params) {
      this.loading = false
      this.sortTypeList = [
        { label: '建档时间降序', value: 'createDt-desc', checked: false },
        { label: '活跃时间降序', value: 'activeDt-desc', checked: true },
        { label: '活跃分数降序', value: 'activeScore-desc', checked: false },
        { label: '活跃分数升序', value: 'activeScore-asc', checked: false }
      ]
      if (this.isInitScope) {
        await this.getUserScope()
        await this.customerTypeInit()
        this.isInitScope = false
      }

      this.getCustomerDicts()
      await this.getButtonMenuList()
      this.resetParams()
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
          if (key === 'orderBy' && params[key]) {
            this.sortTypeValue = params[key] + '-desc'
          }
        })
      }
      const scrollContentRect = await this.$u.getRect('#scrollContent')
      const scrollContentTop = scrollContentRect?.top || 0
      const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
      const safeBottomHeight = safeBottomCustomerRect?.height || 0
      this.scrollContentStyle = objectToStyle({
        height: `calc(100vh - (${scrollContentTop + safeBottomHeight}px)`
      })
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
      if (this.tabType === 'eCommerce') {
        params.channelLabelList = ['108', '108328', '108327']
      } else if (this.tabType === 'serviceNo') {
        // params.excludeSourceChannelList = ['108']
      }
      // params['customerStatusList'] = customerStatusList.join(',')
      params['customerStatusList'] = customerStatusList
      params.sourceChannelList = params.sourceChannelList && params.sourceChannelList.split(',')
      params.createFlagList = params.createFlagList && params.createFlagList.split(',')

      // 总部电商客户查询置顶
      const zbdsQuery = uni.getStorageSync('zbdsQuery') || {}
      const topQuery = params?.topQuery || { customerId: '', customerTel: '' }
      topQuery.customerId = zbdsQuery?.customerId
      params.topQuery = topQuery

      if (this.currentParams?.customerId) {
        params.customerId = this.currentParams?.customerId
      }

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
        if (list.length) {
          // 获取按钮权限
          const enableRes = await this.$http('customer/getCheckEnable', {
            serviceIdList: list.map((item) => {
              return item.serviceId
            }),
            ecommerceCustomer: this.tabType === 'eCommerce'
          })
          // 获取商场白名单
          let measure = true
          if (this.tabType === 'eCommerce') {
            const whiteList = await this.$http('customer/checkWhitelist', {
              businessType: 'mtds_chugui_dianshang_liangchi',
              businessId: this.userInfo.orgNo
            })
            measure = whiteList.data
          }
          if (!enableRes.status) {
            this.$Toast(enableRes.message || '数据获取失败')
            return
          }
          if (enableRes.data.length) {
            list.forEach((item, index) => {
              enableRes.data.forEach((eitem) => {
                if (!measure) {
                  eitem.measureEnable = false
                }
                if (item.serviceId === eitem.serviceId) {
                  list[index] = { ...item, ...eitem }
                }
              })
            })
          }
        }
        // 计算新客户
        this.$emit('newCustomerCount', params, this.tabType === 'eCommerce' ? 2 : 0)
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
      // 客户状态字典数据
      const data = await this.selectDictMapByCon({
        dictTypeList: [
          'ROOT_MTDS_customer_status',
          'ROOT_MTDS_order_flag',
          'ROOT_MTDS_customer_subsidy_order_type',
          'ROOT_MTDS_customer_source'
        ]
      })
      const { ROOT_MTDS_customer_status, ROOT_MTDS_order_flag, ROOT_MTDS_customer_subsidy_order_type, ROOT_MTDS_customer_source } = data
      // 客户状态
      this.customerStatusList = ROOT_MTDS_customer_status.map((item) => {
        return { label: item.label, value: item.value, checked: false }
      })
      // 国补类型
      this.subsidyTypeOptions = ROOT_MTDS_customer_subsidy_order_type.map((item) => {
        return { label: item.label, value: item.value, checked: false }
      })
      // 客户来源
      this.customerSourceList = ROOT_MTDS_customer_source.map((item) => {
        return { label: item.label, value: item.value, checked: false }
      })
      this.customerSourceList.unshift({ label: '全部', value: '' })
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
    // 获取按钮权限
    async getButtonMenuList() {
      // 财务模块权限
      let shoukuanPermission = []
      const scopeConfig = {
        self: 'mine',
        shop: 'shop',
        department: 'department',
        team: 'group',
        branch: 'underling',
        all: 'all'
      }
      const paramsScope = scopeConfig[this.params.scope]
      if (paramsScope) {
        shoukuanPermission = await this.getListMenuByAccount({
          menuPermission: `/service/list-${paramsScope}/collection`,
          treeFlag: false,
          filterRangeFlag: false
        })
      }
      const buttonList = this.$deepClone(this.buttonList)
      this.buttonList = null
      this.buttonList = buttonList.reduce((prev, next) => {
        if (next.type === 'shoukuan') {
          next.isHaveAuth = !!(shoukuanPermission && shoukuanPermission.length)
        } else if (next.type === 'paichi') {
          next.isHaveAuth = true
        } else if (next.type === 'hudongleida') {
          next.isHaveAuth = true
        } else if (next.type === 'hetong') {
          next.isHaveAuth = true
        } else if (next.type === 'gengduo') {
          next.isHaveAuth = true
        } else if (next.type === 'liangchi') {
          // next.isHaveAuth = true
        }
        prev.push(next)
        return prev
      }, [])
    },
    // 获取是否有经销商电子签约权限
    async getMtdsESignPermission() {
      this.hasMtdsESignManagement = await this.getMarketClassifyWhitelist()
      if (!this.hasMtdsESignManagement) {
        this.hasMtdsESignManagement = await this.getPilotMallWhitelist()
      }
    },
    // 判断事业线是否在白名单内
    async getMarketClassifyWhitelist() {
      const marketClassify = await this.getMarketClassify()
      const { status, data } = await this.$http('customer/getWhitelistCode', {
        businessType: 'mtds_sign_Econtract_distributor',
        filterDataType: 'org_belong_market_classify',
        filterType: 'own'
      })
      if (!status) {
        return false
      }
      return marketClassify.some((item) => data.includes(item))
    },
    // 判断当前商场是否在白名单内
    async getPilotMallWhitelist() {
      const { data } = await this.$http('customer/checkWhitelist', {
        businessType: 'mtds_sign_Econtract_distributor',
        businessId: this.userInfo.orgNo
      })
      return !!data
    },
    // 获取商场事业线
    async getMarketClassify() {
      const { status, data } = await this.$http('common/selectOrgBelongMarketClassifyListByOrgId', { orgId: this.userInfo?.orgId })
      return status && data ? data.map((item) => item.orgBelongMarketClassify) : []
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
    showScreen() {
      this.$emit('changeScroll', true)
      this.$refs.serviceNoPopupRef && this.$refs.serviceNoPopupRef.show(this.params)
    },
    async screenConfirm(params) {
      Object.keys(params).forEach((key) => {
        this.params[key] = params[key]
        if (key === 'orderBy') {
          this.sortTypeValue = params[key] + '-desc'
        }
      })
      this.screenClose()
      this.resetParams()
      this.getList()
      this.getButtonMenuList()
    },
    screenClose() {
      this.$emit('changeScroll', false)
    },
    /* 一键已读 */
    async screenOnClickRead(params) {
      Object.keys(params).forEach((key) => {
        this.params[key] = params[key]
        if (key === 'orderBy') {
          this.sortTypeValue = params[key] + '-desc'
        }
      })
      this.doReadAll()
      this.params.newCustomer = false
      setTimeout(() => {
        this.screenClose()
        this.resetParams()
        this.getList()
        this.getButtonMenuList()
      }, 1500)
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
      if (this.tabType === 'eCommerce') {
        params.channelLabelList = ['108', '108328', '108327']
      } else if (this.tabType === 'serviceNo') {
        // params.excludeSourceChannelList = ['108']
      }
      // params['customerStatusList'] = customerStatusList.join(',')
      params['customerStatusList'] = customerStatusList
      params.sourceChannelList = params.sourceChannelList && params.sourceChannelList.split(',')
      params.createFlagList = params.createFlagList && params.createFlagList.split(',')

      // 总部电商客户查询置顶
      const zbdsQuery = uni.getStorageSync('zbdsQuery') || {}
      const topQuery = params?.topQuery || { customerId: '', customerTel: '' }
      topQuery.customerId = zbdsQuery?.customerId
      params.topQuery = topQuery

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
    // 时间排序选择
    async sortTypeConfirm(data) {
      const arr = data.split('-')
      const orderBy = arr[0]
      const desc = arr[1] === 'desc'
      if (this.params.orderBy !== orderBy || this.params.desc !== desc) {
        this.params.orderBy = arr[0]
        this.params.desc = arr[1] === 'desc'
        this.params.orderByNewCustomer = false
        this.resetParams()
        this.getList()
      }
    },
    // 客户状态选择
    customerStatusConfirm(data) {
      this.params.customerStatusList = data
      this.resetParams()
      this.getList()
    },
    // 客户范围选择
    async scopeConfirm(data) {
      this.params.scope = data
      this.resetParams()
      await this.getButtonMenuList()
      this.getList()
    },
    // 渠道来源选择
    sourceChannelConfirm(data) {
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
    }
  }
}
</script>

<style lang="scss" scoped>
.customer__service-no {
  .search-select-box {
    background: #ffffff;
  }
  .search-content-box {
    position: relative;
    z-index: 1;
    margin-bottom: 24rpx;
    margin-top: -50rpx;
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
  .select-all-button {
    padding-left: 10rpx;
    border-left: 1rpx solid #d8d8d8;
  }
  .scroll-content {
    padding: 16rpx 24rpx 0;
    box-sizing: border-box;
    color: #666;
    background: #f1f3f5;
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
  .safe-bottom-customer {
    /* 兼容 iOS < 11.2 */
    height: calc(50px + constant(safe-area-inset-bottom));
    /* 兼容 iOS >= 11.2 */
    height: calc(50px + env(safe-area-inset-bottom));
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
</style>
