<template>
  <view class="customer__service-no">
    <sl-sticky eleId="serviceNoSticky" :safeAreaInsetBottom="true">
      <view class="search-select-box">
        <view class="op-p-x-lg op-p-t-lg">
          <!-- 搜索区域 -->
          <view class="op-flex-1 search-box">
            <sl-search
              v-model="params.searchText"
              class="op-flex-1"
              placeholder="搜索客户姓名/电话/地址/导购/业务员"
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
        </view>

        <!-- 下拉选择 -->
        <view class="op-flex-xy-center op-p-x-lg op-p-y-10">
          <sl-drop-down-select
            title="我的服务单"
            :list="serviceTypeList"
            @confirm="(e) => typeConfirm(e, 'serviceTypeConfirm')"
            v-model="serviceTypeValue"
            class="op-flex-1"
            v-if="serviceTypeList && serviceTypeList.length"
          ></sl-drop-down-select>
          <sl-drop-down-select
            title="服务单类型"
            :list="customerStatusList"
            @confirm="(e) => typeConfirm(e, 'customerStatusConfirm')"
            v-model="customerStatusValue"
            class="op-flex-1"
            v-if="customerStatusList && customerStatusList.length"
          ></sl-drop-down-select>

          <view class="op-flex select-all-button" @tap="showScreen">
            <sl-icon
              label="筛选"
              labelPos="right"
              labelSize="26rpx"
              labelColor="#333"
              space="10"
              name="shaixuan"
              color="#666"
              size="14"
            ></sl-icon>
          </view>
        </view>
      </view>
    </sl-sticky>
    <view class="scroll-content">
      <sl-scroll-list
        ref="opScrollList"
        :list="serviceList"
        :total="total"
        :loading="loadingStatus"
        @reachBottom="reachBottom"
        :bottom="80"
      >
        <view slot="content">
          <u-checkbox-group v-model="serviceVal" placement="column" @change="checkboxChange">
            <view class="service-list op-m-b-20" v-for="(item, index) in serviceList" :key="index">
              <view class="service-list-checkbox">
                <u-checkbox
                  activeColor="#3D7FFF"
                  labelColor="white"
                  :iconSize="14"
                  shape="circle"
                  :label="item.name"
                  :name="item.id"
                ></u-checkbox>
              </view>
              <view class="service-list-item">
                <ServiceItem :item="item" @changeParent="(e) => changeParentFun(e, item)"></ServiceItem>
              </view>
            </view>
          </u-checkbox-group>
        </view>
      </sl-scroll-list>
    </view>
    <!-- 全选继承 -->
    <view class="foot-fixed op-bg-fff">
      <u-row>
        <u-col span="4">
          <u-checkbox-group v-model="allCheck">
            <u-checkbox @change="checkChangeAll" name="all" shape="circle" label="全选"></u-checkbox>
          </u-checkbox-group>
        </u-col>
        <u-col span="4"></u-col>
        <u-col span="4">
          <u-button type="primary" shape="circle" @click="operate" v-if="serviceVal.length">确认绑定</u-button>
          <u-button type="info" shape="circle" @click="operate('no')" v-else>确认绑定</u-button>
        </u-col>
      </u-row>
    </view>
    <!-- 筛选面板 -->
    <ServicePopup
      ref="servicePopupRef"
      :tabType="tabType"
      :serviceTypeList="serviceTypeList"
      :sourceChannelList="sourceChannelList"
      @confirm="screenConfirm"
    ></ServicePopup>
  </view>
</template>

<script>
import { DEFAULT_HEAD } from '@/utils/_var'
import { mapGetters } from 'vuex'

import ServiceItem from './components/serviceItem'
import ServicePopup from './components/servicePopup'

export default {
  components: { ServiceItem, ServicePopup },
  data() {
    return {
      defaultHead: DEFAULT_HEAD,
      //下拉筛选控制
      showDatetimePicker: false,
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      timeSort: 'desc',
      userScopeList: [],
      selectTabsList: [],
      // 时间排序选项
      serviceTypeList: [],
      // 时间排序value
      serviceTypeValue: '',
      // 客户状态选项
      customerStatusList: [
        { label: '全部', value: 'allServiceType' },
        { label: '测未定', value: 'CE_WEI_DING' },
        { label: '任务超时', value: 'TIME_OUT' },
        { label: '定未测', value: 'DING_WEI_CE' },
        { label: '合同库存', value: 'CONTRACT_COUNT' },
        { label: '定单库存', value: 'DINGDAN_COUNT' }
      ],
      // 客户状态value
      customerStatusValue: '',
      // 渠道来源选项
      sourceChannelList: [],
      serviceList: [],
      total: 0,
      params: {
        searchKeyword: '',
        no: '', // 服务单号
        serviceNo: '', // 服务号
        orderName: '', // 客户姓名
        orderTel: '', // 客户手机号
        orderAddress: '', // 客户地址
        brand: '', // 品牌
        category: '', // 品类
        shopId: '', // 门店
        arriveStatus: '', // 进店状态
        customerStatusList: '', // 客户状态
        registrar: '', // 报备员
        salesmanId: '', // 导购ID
        // standardTaskCodeList: [], // 当前任务
        workflowNodeStatusList: '', // (节点)售后状态
        designerId: '', // 设计师Id
        isRead: '', // 已读状态
        taskTimeout: '', // 任务是否超时
        hasDesigner: '', // 是否有设计师
        productionOrderContractNo: '', // 工厂合同自编号
        append: '', // 是否补单
        repeatTag: '', // 是否撞单
        pay: '', // 转定日期
        createEndDt: '', // 创建结束日期
        contractSign: '', // 合同签约日期
        orderPalce: '', // 订单下单完成日期
        contractPriceVerification: '', // 合同审价日期
        measure: '', // 初尺完成日期
        design: '', // 出图日期
        scope: 'self',
        searchType: 'order',
        orderStatusQueryType: 'allServiceType', // 服务单类型
        createStartDt: '', // 三盯查询开始日期
        pageNo: 1,
        pageSize: 10
      },
      // 客户模块权限
      serviceNoMenuDataList: null,

      allCheck: [],
      serviceVal: [],
      measureId: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'userMenuHref'])
  },
  watch: {
    params: {
      handler(n) {
        this.$emit('change', n.scope)
      },
      immediate: true,
      deep: true
    }
  },
  mounted() {
    // / 设置更多菜单
    this.$nextTick(() => {
      if (this.$refs.opScrollList) {
        if (this.systemInfo.uniPlatform === 'mp-weixin') {
          if (this.systemInfo.windowHeight / 100 > 7.3) {
            this.$refs.opScrollList.scrollListHeight = this.systemInfo.osName === 'ios' ? '75vh' : '80vh'
          } else {
            this.$refs.opScrollList.scrollListHeight = '74vh'
          }
        }
      }
    })
  },
  onLoad(query) {
    this.measureId = query?.id || ''
    this.getList()
    this.getUserScope()
  },
  // 下拉刷新
  onPullDownRefresh() {
    this.resetParams()
    this.getList()
  },
  methods: {
    async getUserScope() {
      const { status, data, message } = await this.$http('customer/getUserScope')
      if (!status) {
        console.error('getUserScope error ', message)
        return
      }

      this.serviceTypeList = (data.order || [])
        .sort((a, b) => {
          return a.sort - b.sort
        })
        .reduce((ele, item) => {
          ele.push({
            label: item.name,
            value: item.scope,
            menuId: item.menuId
          })
          return ele
        }, [])
    },
    // 复选框选择
    changeParentFun(item) {
      if (this.serviceVal.find((x) => x === item.id)) {
        this.serviceVal = this.serviceVal.filter((x) => x !== item.id)
      } else {
        this.serviceVal.push(item.id)
      }
    },
    checkboxChange(val) {},
    // 全选
    checkChangeAll(e) {
      if (e) {
        this.serviceVal = this.serviceList.map((item) => item.id)
      } else {
        this.serviceVal = []
      }
    },
    // 绑定操作
    async operate(type) {
      if (type === 'no') {
        this.$Toast('请选择服务单')
      } else {
        const { status, message } = await this.$http('todoTask/saveMeasureRelation', {
          measureId: this.measureId,
          orderIdList: this.serviceVal
        })
        if (!status) {
          this.$Toast(message)
          return
        } else {
          this.$Toast('绑定成功')
          setTimeout(() => {
            uni.navigateBack()
          }, 1000)
        }
      }
    },
    resetParams() {
      this.params.pageNo = 1
      this.total = 0
      this.serviceList = []
    },
    // 输入框搜索 change
    async onSearch() {
      this.resetParams()
      await this.getList()
    },
    async screenConfirm(params) {
      Object.keys(params).forEach((key) => {
        if ((params[key] instanceof Array && params[key].length) || (!(params[key] instanceof Array) && params[key] !== null)) {
          this.params[key] = params[key]
        }
      })
      this.resetParams()
      this.getList()
    },
    async getList(pageNo = 1) {
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.serviceList = [])
      this.params.pageNo = pageNo
      if (!this.params.createStartDt) {
        this.params.createStartDt = (new Date().getTime() - 365 * 24 * 3600 * 1000).toString()
      }
      if (!this.params.createEndDt) {
        this.params.createEndDt = new Date().getTime().toString()
      }

      const customerStatusList = this.params?.customerStatusList || []
      const standardTaskCodeList = this.params?.standardTaskCodeList || []
      const workflowNodeStatusList = this.params?.workflowNodeStatusList || []
      const params = this.$deepClone(this.params)
      params['customerStatusList'] = customerStatusList.join(',')
      params['standardTaskCodeList'] = standardTaskCodeList.join(',')
      params['workflowNodeStatusList'] = workflowNodeStatusList.join(',')

      try {
        this.loading = true
        this.loadingStatus = 'loading'
        const res = await this.$http('customer/serviceOrderList', params)
        const { status, data, message } = res
        if (!status) {
          this.loadingStatus = this.serviceList.length < this.total ? 'loadmore' : 'nomore'
          this.$Toast(message || '客户列表获取失败')
          return
        }
        const list = (data?.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            customerRegionText: next.customerRegionText ? next.customerRegionText.replace(/\./g, '') : ''
          })
          return prev
        }, [])
        this.serviceList = this.serviceList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.serviceList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
      } catch (error) {
        this.loadingStatus = this.serviceList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('客户列表获取', error)
      }
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.serviceList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    readItem(index) {
      this.serviceList[index]['newCustomer'] = false
    },
    showScreen() {
      this.$refs.servicePopupRef && this.$refs.servicePopupRef.show(this.params)
    },
    // 服务单选择/客户状态选择
    async typeConfirm(data, type) {
      if (type === 'customerStatusConfirm') {
        this.params.orderStatusQueryType = data
      } else {
        this.params.scope = data
      }

      this.resetParams()
      this.getList()
    }
  }
}
</script>

<style lang="scss" scoped>
.customer__service-no {
  height: 100vh;
  overflow: hidden;
  // padding-bottom: 50px;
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
  .select-all-button {
    padding-left: 15rpx;
    border-left: 1rpx solid #d8d8d8;
  }
  .scroll-content {
    padding: 16rpx 24rpx;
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
        padding-top: 28rpx;
      }
      &-item {
        flex: 1;
      }
    }
  }
  .foot-fixed {
    padding: 20rpx 24rpx;
    position: fixed;
    width: calc(100% - 48rpx);
    bottom: 0;
    z-index: 99;
    padding-bottom: constant(safe-area-inset-bottom); /* 兼容 iOS < 11.2 */
    padding-bottom: env(safe-area-inset-bottom); /* 兼容 iOS >= 11.2 */
  }
}
</style>
