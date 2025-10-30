<template>
  <view>
    <!-- 滚动列表模块 -->
    <sl-scroll-page
      :list="dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loading"
      ref="opScrollList"
      :customStyle="scrollStyle"
    >
      <view slot="head">
        <sl-navbar :showSearchBtn="false"></sl-navbar>
        <u-tabs
          class="op-p-l-20"
          lineColor="#4367FF"
          :activeStyle="{ color: '#4367FF' }"
          :list="tabsList"
          @change="tabChange"
          :current="currentTabIndex"
          v-if="showTab"
        ></u-tabs>
        <sl-search
          :placeholder="currentTab.placeholder"
          @onSearch="onSearch"
          :showAction="true"
          backgroundColor="#f5f5f5"
          bgColor="#fff"
          padding="16rpx 24rpx 4rpx"
          class="op-case-search"
          ref="opSearchRef"
        >
          <template #right>
            <view>
              <view class="search-right" v-if="!(query && query.excludeCustomerId)">
                <u-icon name="list" color="#4367FF" size="28" @click="showScreen"></u-icon>
                <u-icon name="man-add-fill" color="#4367FF" size="28" @click="jumtToAddService"></u-icon>
              </view>
            </view>
          </template>
        </sl-search>
      </view>
      <view class="op-case-content" slot="content" v-if="dataList.length">
        <view class="op-case-content-box">
          <view v-for="(item, index) in dataList" :key="index">
            <ServiceNoItem
              :value="dataList[index]"
              @input="(e) => itemCheckedChange(e, index)"
              :index="index"
              :showTag="item.isTop"
              v-if="currentTabIndex === 0 || currentTabIndex === 1"
              @telDecrypt="
                (tel, index) => {
                  dataList[index].customerTel = tel
                }
              "
            ></ServiceNoItem>
            <PotentialItem
              :value="dataList[index]"
              @input="(e) => itemCheckedChange(e, index)"
              :index="index"
              :showTag="item.isTop"
              v-if="currentTabIndex === 2"
            ></PotentialItem>
          </view>
        </view>
      </view>
      <view slot="foot">
        <view class="safe-padding-bottom">
          <view class="op-choose-footer op-p-lg" v-if="dataListLenght" @click="handlePostMessage">
            <view class="op-choose-footer-btn">确定</view>
          </view>
        </view>
      </view>
    </sl-scroll-page>
    <ScreenPopup ref="screenPopup" :type="currentTabType" :userScopeObj="userScopeObj" @confirm="screenConfirm"></ScreenPopup>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, hideHeader, hideHeaderBackBtn, asyncdDelay } from '@/utils/tools'
import { Toast } from '@/utils/dialog'
import ServiceNoItem from './components/service-no-item/index.vue'
import PotentialItem from './components/potential-item/index.vue'
import ScreenPopup from './components/screen-popup/index.vue'

// 客户搜索参数
const serviceNoParams = {
  customerName: '',
  customerTel: '',
  serviceNo: '',
  customerAddress: '',
  salesman: '',
  reportUserName: '',
  beginDt: 0, // 建档时间
  beginCreateDt: new Date().getTime() - 365 * 24 * 3600 * 1000, // 建档时间开始
  endCreateDt: new Date().getTime(), // 建档时间结束
  isRepeat: '', // 重复建档
  customerRank: '', // 星标客户
  isFollow: '', // 跟进状态
  isFollowTxt: '',
  orderBy: 'createDt', // 活跃排序
  orderByTxt: '创建时间', // 活跃排序名称
  isPayed: '', // 是否交款
  customerSource: '',
  sourceChannel: '', // 渠道来源sourceChannelList
  sourceChannelList: '', // 渠道来源
  sourceChannelListName: '',
  excludeSourceChannelList: ['108'],
  shopId: '',
  salesmanId: '',
  scope: 'self',
  scopeTxt: '我的客户',
  pageSize: 10,
  pageNo: 1,
  customerStatusList: '', // 客户状态
  searchText: '',
  client: 'wx',
  isArrears: '', // 是否欠款
  channelLabel: '', // 电商标签
  userStatus: '',
  labelIds: '', // 标签ID列表
  hasArrived: '', // 是否已进店，true/false
  correlateWechat: '' // 是否关联潜客微信，true/false
}

// 潜客搜索参数
const potentialParams = {
  searchText: '',
  shopId: '',
  salesmanId: '',
  isFollow: '',
  isFollowTxt: '',
  orderBy: 'activeDt', // 活跃排序
  // orderByTxt: '', // 活跃排序名称
  sourceChannel: '',
  sourceChannelList: '',
  sourceChannelListName: '',
  beginCreateDt: '',
  endCreateDt: '',
  scope: 'self',
  // scopeTxt: '',
  pageSize: 20,
  pageNo: 1,
  labelIds: '', // 标签ID列表
  customerSourceList: '' //客户来源
}

export default {
  components: { ServiceNoItem, PotentialItem, ScreenPopup },
  props: {
    // 是否为组件引入
    isComponent: { type: Boolean, default: false },
    swiperHeight: {
      type: [Number, String],
      default: 0
    }
  },
  data() {
    return {
      showTab: true,
      query: null,
      isBack: 'yes', // 是否显示返回按钮 默认显示
      hideHead: null, // 是否隐藏导航栏 默认显示 yes
      model: null, // 是否单选 默认显示 single
      autoBack: null, // 是否自动返回
      isMiniprogram: null, // 是否小程序中引入
      loading: '',
      scrollStyle: {
        margin: '24rpx 24rpx 0',
        backgroundColor: '#f1f3f5',
        borderRadius: '12rpx'
      },
      total: 0,
      dataList: [],
      tabsList: [
        {
          name: '客户列表',
          type: 'serviceNo',
          placeholder: '搜索客户姓名/电话/地址/导购/业务员',
          apiUrl: 'customer/serviceNoPage',
          disabled: false
        },
        {
          name: '电商客户',
          type: 'serviceNo',
          placeholder: '搜索客户姓名/电话/地址/导购/业务员',
          apiUrl: 'customer/serviceNoPage',
          disabled: false
        },
        {
          name: '潜客列表',
          type: 'potential',
          placeholder: '搜索客户昵称、导购、备注名',
          apiUrl: 'customer/potentialPage',
          disabled: false
        }
      ],
      currentTabIndex: 0,
      serviceNoParams,
      potentialParams,
      scopeType: 'serviceNo',
      userScopeObj: {
        serviceNo: [],
        potential: []
      },
      openType: null,
      topList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    currentTab() {
      return this.tabsList[this.currentTabIndex]
    },
    currentTabType() {
      return this.tabsList[this.currentTabIndex]['type']
    },
    dataListLenght() {
      return this.dataList.length
    },
    aiUrl() {
      return process.env?.VUE_APP_AIURL
    }
  },
  methods: {
    showScreen() {
      this.$refs.screenPopup.show(this[this.currentTabType + 'Params'])
    },
    jumtToAddService() {
      if (!this.userInfo || !this.userInfo.shopId) {
        this.$Toast('当前登录账号不在门店内，不允许建档。')
        return
      }

      this.$jumpTo({
        name: 'add-customer',
        params: {
          // 添加客户时传入潜客id会自动默认把潜客的手机号、客户来源和渠道来源带入到建档页面（手机号无，则为空，渠道来源不显示），手机号可手动编辑，客户来源可编辑
          potentialCustomerId: this.query.potentialCustomerId || ''
        }
      })
    },
    async getUserScope() {
      try {
        const { status, data, message } = await this.$http('customer/getUserScope')
        if (!status) {
          console.error('getUserScope error ', message)
          return
        }
        const { customer, potentialCustomer } = data
        this.userScopeObj = {
          serviceNo: customer,
          potential: potentialCustomer
        }
      } catch (error) {
        console.error('getUserScope error ', error)
      }
    },
    screenConfirm({ scope }) {
      this[this.currentTabType + 'Params']['pageNo'] = 1
      this[this.currentTabType + 'Params']['scope'] = scope
      this.getDataList()
    },
    // 重置搜索参数
    resetParams() {
      this.serviceNoParams = JSON.parse(JSON.stringify(serviceNoParams))
      this.potentialParams = JSON.parse(JSON.stringify(potentialParams))
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        let pageNo = 0
        if (this.currentTabIndex === 0 || this.currentTabIndex === 1) {
          pageNo = this.serviceNoParams.pageNo + 1
        } else if (this.currentTabIndex === 2) {
          pageNo = this.potentialParams.pageNo + 1
        }
        this.getDataList(pageNo)
      }
    },
    // 输入框搜索 change
    onSearch(val) {
      this.loadStatus = 'loadmore'
      if (this.currentTabIndex === 0 || this.currentTabIndex === 1) {
        this.serviceNoParams.searchText = val
      } else if (this.currentTabIndex === 2) {
        this.potentialParams.searchText = val
      }
      this.getDataList()
    },
    // 初始化加载
    async initStart() {
      this.dataList = []
      await this.getUserScope()
      await this.resetParams()
      await this.getDataList()
      this.$refs.opScrollList.initScroll()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'

      let params = null
      if (this.currentTabIndex === 0 || this.currentTabIndex === 1) {
        this.serviceNoParams.pageNo = pageNo
        params = this.$deepClone(this.serviceNoParams)
      } else if (this.currentTabIndex === 2) {
        this.potentialParams.pageNo = pageNo
        params = this.$deepClone(this.potentialParams)
      }
      params.beginCreateDt = new Date().getTime() - 365 * 24 * 3600 * 1000 // 建档时间开始
      params.endCreateDt = new Date().getTime() // 建档时间结束
      if (this.query.potentialPhone) {
        params.topQuery = {
          // customerId: this.query.potentialCustomerId,
          customerTel: this.query.potentialPhone
        }
      }
      if (this.query.excludeCustomerId) {
        params.excludeCustomerId = this.query.excludeCustomerId
        params.beginCreateDt = ''
        params.endCreateDt = ''
      }
      const { status, data, message } = await this.$http(this.currentTab.apiUrl, params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'error'
        Toast(message || '数据获取失败')
        return
      }

      this.loading = 'success'
      const list = (data.records || []).reduce((prev, next) => {
        if (this.currentTabIndex === 0 || this.currentTabIndex === 1) {
          prev.push({
            ...next,
            title: next.businessName || '',
            info: next.introduce || '',
            imageUrl: next.imgUrl && handlePath(next.imgUrl)
          })
        } else if (this.currentTabIndex === 2) {
          prev.push({
            ...next,
            title: next.businessName || '',
            info: next.introduce || '',
            imageUrl: next.imgUrl && handlePath(next.imgUrl)
          })
        }
        return prev
      }, [])

      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
    },
    tabChange({ index }) {
      this.currentTabIndex = index
      this.resetParams()
      if (index === 1) {
        this.serviceNoParams.sourceChannel = '108'
        this.serviceNoParams.excludeSourceChannelList = ''
      } else if (index === 0) {
        this.serviceNoParams.sourceChannel = ''
        this.serviceNoParams.excludeSourceChannelList = ['108']
      }
      this.getDataList()
      this.$refs.opSearchRef.handlerClear()
    },
    itemCheckedChange(item, index) {
      if (this.model === 'single') {
        this.dataList.forEach((x) => {
          x.checked = false
        })
      }
      this.$set(this.dataList, index, item)
    },
    // 点击确认发送消息
    async handlePostMessage() {
      const selectDataList = this.dataList.reduce((prev, next) => {
        if (next.checked) {
          let itemData = null
          if (this.currentTabIndex === 0 || this.currentTabIndex === 1) {
            itemData = {
              customerName: next.customerName,
              serviceId: next.serviceId,
              customerId: next.customerId,
              tel: next.customerTel
            }
          } else if (this.currentTabIndex === 2) {
            itemData = {
              nickName: next.nickName,
              id: next.id
            }
          }
          prev.push(itemData)
        }
        return prev
      }, [])
      if (!selectDataList.length) {
        Toast('请选择数据')
        return
      }

      /* #ifdef H5 */
      console.log('H5========')
      this.postMessageH5(selectDataList)
      /* #endif */

      /* #ifdef MP-WEIXIN */
      this.postMessageWxMp(selectDataList)
      /* #endif */

      await asyncdDelay(100)
      if (this.autoBack === 'yes') {
        uni.navigateBack({
          delta: 1
        })
      }
    },
    // 小程序下的通信
    postMessageH5(selectDataList) {
      const type = this.currentTab.type
      if (this.isMiniprogram === 'yes') {
        try {
          uni.postMessage(
            {
              data: {
                type: type,
                selectDataList: selectDataList
              }
            },
            '*'
          )
        } catch (error) {
          console.error('当前页面不支持uni.postMessage')
        }
      } else if (window) {
        window.parent.postMessage(
          {
            data: {
              type: type,
              selectDataList: selectDataList
            }
          },
          '*'
        )
      } else {
        Toast('当前环境下不支持postMessage')
      }
    },
    // 小程序下的通信
    postMessageWxMp(selectDataList) {
      uni.$emit(this.query.callback || 'on-selector-customer', {
        type: this?.currentTab?.type,
        selectDataList: this.dataList.filter((d) => d.checked)
      })
    },
    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.dataList = []
      this.getDataList().finally(() => {
        uni.stopPullDownRefresh()
      })
    }
  },
  onShow() {
    this.initStart()
  },
  onLoad(options) {
    this.query = options
    this.showTab = options?.showTab ? false : true
    this.isBack = options.isBack || 'yes'
    this.autoBack = options.autoBack
    this.isMiniprogram = options.isMiniprogram
    this.hideHead = options.hideHead
    this.model = options.model || 'single'
    if (options?.hideTabs) {
      const hideTabs = options.hideTabs.split(',')
      this.tabsList = this.tabsList.reduce((prev, next) => {
        if (!hideTabs.includes(next.type)) {
          prev.push(next)
        }
        return prev
      }, [])
    }
    this.loading = ''
    if (this.isBack === 'no') {
      hideHeaderBackBtn()
    }
    if (this.hideHead === 'yes') {
      hideHeader()
    }
  },
  // 下拉刷新
  onPullDownRefresh() {
    this.pullDownRefresh()
  }
}
</script>
<style>
page {
  background-color: #f1f3f5;
}
</style>
<style lang="scss" scoped>
.search-right {
  width: 100rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.op-case-content-box {
  overflow: hidden;
}
.op-choose-footer {
  text-align: center;
  &-btn {
    color: #ffffff;
    border-color: #4367ff;
    background-color: #4367ff;
    height: 66rpx;
    line-height: 66rpx;
    font-size: 25rpx;
    font-weight: 400;
    border-radius: 5rpx;
  }
}
</style>
