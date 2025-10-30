<template>
  <view class="customer__potential">
    <u-navbar @leftClick="handlerbackTabbar" placeholder title="选择客户"></u-navbar>
    <view style="height: 20rpx"></view>
    <view class="search-select-box">
      <view class="op-p-x-lg op-p-t-lg op-flex">
        <!-- 搜索区域 -->
        <view class="op-flex-1 search-box">
          <sl-search
            class="op-flex-1"
            placeholder="客户姓名/电话/地址/导购/业务员"
            padding="0"
            backgroundColor="#FFF"
            v-model="params.searchText"
            @onSearch="onSearch"
            @onClear="onSearch"
            :showAction="false"
          >
            <template #right>
              <view class="search-btn" @click="onSearch()">搜索</view>
            </template>
          </sl-search>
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
      <u-checkbox-group placement="column" v-model="checkboxSelectList">
        <view
          class="service-list op-flex op-p-l-10"
          v-for="(item, index) in potentialList"
          :key="index"
          :class="{ 'op-m-b-base': index !== potentialList.length - 1 }"
        >
          <u-checkbox
            class="top-checkbox op-p-t-20"
            activeColor="#3D7FFF"
            labelColor="white"
            :iconSize="10"
            shape="circle"
            :name="item.id"
          ></u-checkbox>
          <PotentialItem
            class="op-flex-1"
            @clickFunt="clickCheckboxItem"
            :item="item"
            :index="index"
            @read="readItem"
            :params="params"
          ></PotentialItem>
        </view>
      </u-checkbox-group>
      <view style="padding-bottom: 1rpx">
        <u-loadmore
          v-if="loadingStatus === 'loading' || (loadingStatus !== 'loading' && potentialList.length)"
          :status="loadingStatus"
          loading-text="努力加载中"
          loadmore-text="轻轻上拉"
          nomore-text="我是有底线的"
          bgColor="transparent"
        />
        <u-empty v-else mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
      </view>
    </scroll-view>
    <view class="op-flex op-flex-y-between footer-but-box">
      <view class="op-flex op-flex-xy-center">
        <u-checkbox-group @change="checkboxChangeAll">
          <u-checkbox
            class="top-checkbox op-p-t-20"
            activeColor="#3D7FFF"
            label="全选"
            labelColor="#333"
            :iconSize="10"
            shape="circle"
            name="1"
          >
            全选
          </u-checkbox>
        </u-checkbox-group>
      </view>
      <view class="delete-btn" @click="deletePotential">删除</view>
    </view>
  </view>
</template>

<script>
import { mapActions } from 'vuex'
import { objectToStyle } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'

import PotentialItem from '../components/potential-item'
import { switchTab } from '@/utils/uniapi'

const paramsData = {
  searchText: '',
  shopId: '',
  salesmanId: '',
  isFollow: '',
  orderBy: 'createDt', // 创建时间排序
  orderByNewCustomer: true, // 未读置顶
  sourceChannel: '',
  sourceChannelList: '',
  beginCreateDt: new Date().getTime() - 365 * 24 * 3600 * 1000,
  endCreateDt: new Date().getTime(),
  scope: 'self',
  pageSize: 20,
  pageNo: 1,
  labelIds: [], // 标签ID列表
  customerSourceList: [], //客户来源
  createFlagList: '', // 创建标识
  newCustomer: false,
  allocationStateList: ['NOT_ASSIGN', 'ASSIGN'], //分配状态
  latentGuestStateList: ['NOT_RELATION', 'RELATION'], //潜客状态
  potCusStatusQueryList: [],
  isUpdate: false
}
export default {
  components: { PotentialItem },

  data() {
    return {
      scrollTop: 0,
      // 滚动组件距离顶部的高度
      scrollContainerTop: 0,
      params: JSON.parse(JSON.stringify(paramsData)),
      // 是否正在加载
      loading: false,
      // 加载状态 loading loadmore nomore
      loadingStatus: 'loading',
      potentialList: [],
      total: 0,
      userScopeList: [],
      createTimeList: {
        beginCreateDt: new Date().getTime() - 365 * 24 * 3600 * 1000,
        endCreateDt: new Date().getTime()
      },
      followupTypeList: [
        { label: '全部', value: '', checked: true },
        { label: '待跟进', value: 'true', checked: false },
        { label: '超时跟进', value: 'false', checked: false }
      ],
      sortTypeList: [
        { label: '创建时间降序', value: 'createDt', checked: false },
        { label: '活跃时间降序', value: 'activeDt', checked: false },
        { label: '活跃分数升序', value: 'activeScore', checked: true }
      ],
      sourceChannelList: [],
      // 创建标识
      customerOrderFlag: [],
      selectTabsList: [],
      latentGuestStateList: [
        { label: '未关联', value: 'NOT_RELATION', checked: false },
        { label: '已建档', value: 'RELATION', checked: false },
        { label: '已删除', value: 'DELETED', checked: false }
      ], //潜客状态
      allocationStateList: [
        { label: '未分配', value: 'NOT_ASSIGN', checked: false },
        { label: '已分配', value: 'ASSIGN', checked: false }
      ], //分配状态
      selectAllTitle: ['跟进', '活跃排序', '渠道来源'],
      createTimeType: 'beginCreateDt',
      createTimeIsShow: false,
      showOtherActionList: false,
      otherActionList: [
        {
          name: '批量删除', // todo
          type: 'app/potential_all_delete',
          disabled: false,
          opCollectId: 'app_potential_all_delete'
        },
        {
          name: '删除', // todo
          type: 'app/potential_delete',
          disabled: false,
          opCollectId: 'app_potential_delete'
        }
      ],
      selectObj: null,
      isInitScope: true,
      scrollContentStyle: 'height: calc(100vh - 170px)',
      checkboxSelectList: []
    }
  },
  methods: {
    ...mapActions(['getListMenuByAccount', 'getDictHierarchyCacheList', 'selectDictMapByCon']),
    handlerbackTabbar() {
      uni.setStorageSync('zbdsQuery', {
        currentTabIndex: '1',
        isUpdate: this.isUpdate
      })
      switchTab('customer')
    },
    //
    async getUserScope() {
      try {
        const { status, data, message } = await this.$http('customer/getUserScope')
        if (!status) {
          console.error('getUserScope error ', message)
          return
        }
        const potentialCustomer = data?.potentialCustomer || [
          {
            scope: 'all',
            name: '全部',
            menuId: '',
            checked: false
          }
        ]
        this.userScopeList = potentialCustomer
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
    // 初始化潜客范围类别
    scopeTypeInit() {
      if (this.userScopeList && this.userScopeList.length) {
        const positions = this.$store.getters?.userInfo?.positionList || []
        const positionsNames = positions.map((e) => e.type)
        const userScopeListNames = this.userScopeList.map((e) => e.value)
        const scopeObj = [
          { name: 'daogou', value: 'self' },
          { name: 'designer', value: 'self' },
          { name: 'dianzhang', value: 'shop' },
          { name: 'BuMenJiLi', value: 'department' },
          { name: 'ZhiYiJiLiRen', value: 'all' },
          { name: 'LaoBan', value: 'all' },
          { name: 'sysmanager', value: 'all' }
        ]

        scopeObj.forEach((item) => {
          if (positionsNames.includes(item.name) && userScopeListNames.includes(item.value)) {
            this.params.scope = item.value
          }
        })

        const selectedScope = this.userScopeList.find((item) => item.value === this.params.scope)
        if (!selectedScope) {
          const potentialScope = JSON.parse(JSON.stringify(this.userScopeList))[0]
          this.params.scope = potentialScope.value
        }
      }
    },
    //
    setTelectTabsList() {
      this.selectTabsList = [
        {
          ...this.followupTypeList.filter((x) => x.checked)[0],
          isMultiple: false,
          children: this.followupTypeList
        },
        {
          ...this.sortTypeList.filter((x) => x.checked)[0],
          isMultiple: false,
          children: this.sortTypeList
        },
        {
          ...this.sourceChannelList.filter((x) => x.checked)[0],
          isMultiple: false,
          children: this.sourceChannelList
        }
      ]
    },

    // 获取字典数据
    async getCustomerDicts() {
      // 客户状态字典数据
      const data = await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_order_flag']
      })
      const { ROOT_MTDS_order_flag } = data
      // 创建标识字典数据
      const otherFlag = []
      this.customerOrderFlag = ROOT_MTDS_order_flag.filter((item) => {
        if (item.description === '其它') {
          otherFlag.push(item.value)
        }
        return item.description !== '其它' && item.code !== 'ROOT_MTDS_order_flag_normal_caxa'
      }).map((item) => {
        return { label: item.label, value: item.value, checked: false }
      })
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
    async getList(pageNo = 1) {
      // if (!this.addCustomerPermission) {
      //   this.loadingStatus = 'nomore'
      //   this.loading = false
      //   return
      // }
      if (this.loading) {
        return
      }
      pageNo === 1 && (this.potentialList = [])
      this.params.pageNo = pageNo

      const params = this.$deepClone(this.params)
      params.sourceChannelList = params.sourceChannelList && params.sourceChannelList.split(',')
      params.createFlagList = params.createFlagList && params.createFlagList.split(',')
      try {
        this.loading = true
        this.loadingStatus = 'loading'
        params.hasRelationCus = true
        params.potCusStatusQueryList = params.allocationStateList.concat(params.latentGuestStateList)
        delete params.allocationStateList
        delete params.latentGuestStateList
        const { status, data, message } = await this.$http('customer/potentialPage', params)
        if (!status) {
          this.loadingStatus = this.potentialList.length < this.total ? 'loadmore' : 'nomore'
          this.loading = false
          this.$Toast(message || '潜客列表获取失败')
          return
        }
        const list = (data?.records || []).reduce((prev, next) => {
          prev.push({
            ...next,
            customerRegionText: next.customerRegionText ? next.customerRegionText.replace(/\./g, '') : ''
          })
          return prev
        }, [])
        // 计算新客户
        this.$emit('newCustomerCount', params)
        this.potentialList = this.potentialList.concat(list)
        this.total = data?.total || 0
        this.loadingStatus = this.potentialList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
      } catch (error) {
        this.loadingStatus = this.potentialList.length < this.total ? 'loadmore' : 'nomore'
        this.loading = false
        console.error('客户列表获取', error)
      }
    },
    async resetList() {
      this.params = JSON.parse(JSON.stringify(paramsData))
      await this.getList()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.potentialList.length < this.total) {
        this.getList(this.params.pageNo + 1)
      }
    },
    //
    async onSearch() {
      this.params.pageNo = 1
      this.total = 0
      this.$forceUpdate()
      await this.getList()
    },
    //
    setCreateTime(type) {
      let nowTime = new Date().getTime()
      nowTime = type === 'beginCreateDt' ? nowTime - 365 * 24 * 3600 * 1000 : nowTime
      let time = type === 'beginCreateDt' ? '00:00:00' : '23:59:59'
      time = new Date(`${this.$u.timeFormat(nowTime, 'yyyy/mm/dd')} ${time}`).valueOf()
      this.createTimeList[type] = +time
      this.params[type] = +time
      paramsData[type] = +time
      this.$forceUpdate()
    },
    clickCheckboxItem(item) {
      const index = this.checkboxSelectList.findIndex((id) => item.id === id)
      if (this.checkboxSelectList.includes(item.id)) {
        this.checkboxSelectList.splice(index, 1)
      } else {
        this.checkboxSelectList.push(item.id)
      }
    },
    // count用于控制是否只获取新客户数
    async initStart(params) {
      this.loading = false
      this.total = 0
      if (this.isInitScope) {
        await this.getUserScope()
        this.scopeTypeInit()
        this.isInitScope = false
      }

      this.getCustomerDicts()
      this.setCreateTime('beginCreateDt')
      this.setCreateTime('endCreateDt')
      this.setTelectTabsList()
      if (params) {
        Object.keys(params).forEach((key) => {
          this.params[key] = params[key]
        })
      }
      console.log('getlist=============')

      await this.getList()
      const scrollContentRect = await this.$u.getRect('#scrollContent')
      const scrollContentTop = scrollContentRect?.top || 0
      const safeBottomCustomerRect = await this.$u.getRect('#safeBottomCustomer')
      const safeBottomHeight = safeBottomCustomerRect?.height || 0
      this.scrollContentStyle = objectToStyle({
        height: `calc(100vh - (${scrollContentTop + safeBottomHeight}px)`
      })
    },
    // 下拉刷新
    pullDownRefresh() {
      this.resetParams()
      this.getList()
    },
    resetParams() {
      this.params.searchText = ''
      this.params.pageNo = 1
      this.total = 0
      this.potentialList = []
    },
    sortTypeConfirm() {
      this.params.orderByNewCustomer = false
      this.params.pageNo = 1
      this.total = 0
      this.getList()
    },
    async deletePotential() {
      if (!this.checkboxSelectList.length) {
        this.$Toast('请选择要删除的潜客')
        return
      }
      Confirm({
        title: '温馨提示',
        content: `确定删除 ${this.checkboxSelectList.length} 个潜客吗？`,
        confirm: async () => {
          const { status, message } = await this.$http('customer/deletePotentialCustomer', {
            potentialCustomerIds: this.checkboxSelectList
          })
          if (!status) {
            this.$Toast(message || '删除潜客失败')
          } else {
            this.isUpdate = true
            this.checkboxSelectList = []
            this.$Toast('删除潜客成功')
            this.getList()
          }
        }
      })
    },
    checkboxChangeAll(val) {
      const arr = []
      if (val.length) {
        this.potentialList.map((_) => [arr.push(_.id)])
        this.checkboxSelectList = arr
      } else {
        this.checkboxSelectList = []
      }
    }
  },
  onShow() {
    this.initStart()
  }
}
</script>

<style lang="scss" scoped>
.customer__potential {
  .search-select-box {
    background: #ffffff;
  }
  .add-service {
    font-size: 50rpx;
    color: #4367ff;
    margin-right: 10rpx;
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
    /* padding-top: 30rpx; */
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
    }
    /deep/ .u-checkbox {
      align-items: baseline;
      padding-top: 32rpx;
    }
  }
  .loadmore-tips {
    padding: 12rpx 0;
  }

  .safe-bottom-customer {
    /* 兼容 iOS < 11.2 */
    height: calc(50px + constant(safe-area-inset-bottom));
    /* 兼容 iOS >= 11.2 */
    height: calc(50px + env(safe-area-inset-bottom));
  }
  .footer-but-box {
    position: absolute;
    left: 0;
    bottom: 0;
    width: 100%;
    background: #fff;
    z-index: 1;
    justify-content: space-between;
    padding: 10px 20px;
    box-sizing: border-box;
    .delete-btn {
      width: 160rpx;
      height: 60rpx;
      line-height: 60rpx;
      border-radius: 30rpx;
      background: #fb5a5a;
      font-size: 32rpx;
      color: #fff;
      text-align: center;
    }
  }
}
</style>
