<template>
  <view :class="searchStatus ? 'main_box' : 'main_default'" v-show="isLoaded">
    <sl-navbar :showSearchBtn="false" :customStyle="navigationStyle"></sl-navbar>

    <template v-if="searchStatus">
      <view class="main_box_img">
        <u-image :src="imageBg" width="100%" :height="imgHeight"></u-image>
      </view>
      <view class="main_box_p-x-160" :style="{ paddingTop: `${imgHeight / 2.5 + 30}px` }">
        <view class="op-p-t-20 op-p-b-60">
          <u-text
            text="可通过准确的客户姓名、手机号、主合同号、合同自编号、订单编码查询商场内订单"
            color="white"
            :size="12"
            :lineHeight="20"
            :customStyle="{ textAlign: 'center' }"
          ></u-text>
        </view>
      </view>
      <view class="op-p-40">
        <u-search
          placeholder="姓名/手机号/主合同号/合同自编号/订单编码"
          v-model="params.searchKeyWordForWXWorkBench"
          @blur="(val) => handleSearch(val, true)"
          :animation="true"
          :clearabled="false"
          shape="square"
        ></u-search>
      </view>
    </template>
    <view v-else :style="{ height: customBarHeight }">
      <sl-scroll-page
        :list="dataList"
        :total="total"
        @reachBottom="reachBottom"
        :loading="loadStatus"
        ref="opScrollList"
        :emptyText="emptyText"
        :topHeight="isSelectionMode ? 67 : 0"
      >
        <view slot="head">
          <sl-search
            @onSearch="handleSearch"
            @onClear="handleSearch"
            :value="params.searchKeyWordForWXWorkBench"
            :clearabled="true"
            placeholder="姓名/手机号/主合同号/合同自编号/订单编码"
          >
            <!-- <template #right>
          <div class="op-flex">
            <div class="icon-btn op-flex op-flex-xy-center" @click="scanCodeStart">
              <u-icon name="scan" size="48rpx"></u-icon>
            </div>
            <div class="icon-btn op-flex op-flex-xy-center op-m-l-sm" @click="openFilterPanel">
              <sl-icon name="shaixuan" size="40rpx"></sl-icon>
            </div>
          </div>
        </template> -->
          </sl-search>
        </view>
        <template #content>
          <Item
            v-for="(item, index) in dataList"
            :key="item.id"
            :item="item"
            :model="model"
            @input="(e) => itemCheckedChange(e, index)"
            @telDecrypt="handleTelDecrypt"
          ></Item>
        </template>
        <template #foot>
          <FilterPanel ref="FilterPanel" v-model="params" :scopeList="scopeList" @confirm="getDataList(1, 'query')"></FilterPanel>

          <view v-if="isSelectionMode">
            <!-- 底部操作区占位 -->
            <view class="safe-padding-bottom">
              <view class="op-choose-footer op-p-lg op-flex op-flex-between" v-if="dataList.length">
                <view class="op-choose-footer-btn btn-cancle" @click="handleCancle">取消</view>
                <view class="op-choose-footer-btn btn-confirm" @click="handlePostMessage">确定</view>
              </view>
            </view>
          </view>
        </template>
      </sl-scroll-page>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { btnCollector, asyncdDelay } from '@/utils/tools'
import env from '@/utils/env'

import Item from './components/item.vue'
import FilterPanel from './components/filter-panel.vue'

export default {
  components: {
    Item,
    FilterPanel
  },
  data() {
    return {
      imageBg: `${env.ossUrl}/MTDS/sale-tool-frontend/images/order-query/bg.png`,
      total: 0,
      loadStatus: '',
      dataList: [],
      scopeList: [],
      GroupQueryOrder: false, // 集团账号订单查询权限
      params: {
        pageNo: 1,
        pageSize: 10,
        scenarioFlag: 'productionOrderQueryPageWXWorkBench',
        searchKeyWordForWXWorkBench: '', // 搜索输入框
        itemCode: '', // 板件编码(扫码功能)
        // 以下在筛选面板中
        // orderCategory: 'GCD', // 订单类型 默认零售单
        orderCategoryInclude: ['LSD', 'GCD', 'WMD'],
        queryScope: '', // 查询范围
        brandInclude: [], // 品牌
        categoryInclude: [], // 品类
        statusInclude: [], // 状态
        syncDtStart: '', // 开始时间
        syncDtEnd: '', // 结束时间
        productionOrderContractNoInclude: '' // 批量查单号
      },
      searchStatus: true,
      customBarHeight: 'calc(100vh - 60px)',
      model: 'none',
      query: null,
      isLoaded: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'environmentInfo']),
    navigationStyle() {
      return {
        bgColor: '#ffffff00', // 导航栏背景颜色
        leftBgColor: '#fff', // 左边模块背景颜色
        leftBorderColor: '#e0e0e0', // 左边模块边框颜色
        iconColor: '#333', // 左边模块ICON颜色
        iconSize: '32rpx', // 左边模块ICON大小
        titleColor: this.searchStatus ? 'white' : '#333', // 标题颜色
        titleSize: '28rpx' // 标题大小
      }
    },
    emptyText() {
      if (!this.loadStatus || this.loadStatus === 'loading') {
        return '正在查询，请稍候...'
      }
      if (this.loadStatus === 'success' && this.params.searchKeyWordForWXWorkBench) {
        return '暂无符合条件的订单'
      }
      if (this.loadStatus === 'success' && !this.dataList.length && this.isSelectionMode) {
        return '暂无符合条件的订单'
      }
      const isGroup = this.userInfo.orgNo.toUpperCase() === 'OPPEIN.COM'
      return isGroup
        ? '温馨提示：\r\n您暂无订单查询的相关权限\r\n请联系事业线超管配置管理线别。'
        : '温馨提示：\r\n您暂无订单查询列表的相关权限\r\n但仍可通过手机号码查询订单'
    },
    imgHeight({ systemInfo }) {
      return systemInfo.windowWidth / (652 / 370) || 225
    },
    isSelectionMode() {
      return this.model !== 'none'
    }
  },
  methods: {
    // 获取客户列表筛选权限
    async getUserScopeList() {
      const { status, data } = await this.$http('orderQuery/getUserScope')

      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      this.scopeList = (data.produtionOrder || [])
        .sort((a, b) => a.sort - b.sort)
        .map((x) => ({ label: x.name, value: x.scope, menuId: x.menuId }))
    },
    // 获取集团账号列表权限
    async checkGroupUserMenu() {
      const { status, data } = await this.$http('common/checkUserMenuToPost', {
        userId: this.userInfo.id,
        menuPermissionList: ['GroupQueryOrder'],
        menuPlatformType: 'MTDS_GROUP'
      })
      if (!status || !data) {
        this.loadStatus = 'error'
        return false
      }
      this.GroupQueryOrder = data.GroupQueryOrder
    },
    // 输入框搜索 change
    handleSearch(val, flag) {
      // if (flag) {
      //   this.searchStatus = false
      // }

      this.params.labelList = ''
      this.params.searchKeyWordForWXWorkBench = val || ''
      if (this.isSelectionMode && !this.params.searchKeyWordForWXWorkBench) {
        return this.$Toast('请输入关键字进行搜索！')
      }
      uni.showLoading({ title: '正在加载数据', mask: true })
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList(1, 'query').then((res) => {
        uni.hideLoading()
      })
      // uni.hideLoading()
    },
    scanCodeStart() {
      // 【需在APP和企微端新增查询订单进度快捷入口-企微端】https://www.tapd.cn/23181131/prong/stories/view/1123181131001107306
      uni.scanCode({
        success: (rs) => {
          // console.log('条码', rs)
          // console.log('条码类型：' + rs.scanType)
          // console.log('条码内容：' + rs.result)
          const data = rs.result
          let code = ''
          if (data && data.includes(',') && data.split(',').length >= 3) {
            code = data.split(',')[2]
          } else {
            this.$Toast('扫码内容错误')
          }
          this.params.itemCode = code
          this.getDataList()
        }
      })
    },
    openFilterPanel() {
      const panel = this.$refs.FilterPanel
      panel.open()
    },
    setBarHeight() {
      uni.getSystemInfo({
        success: (e) => {
          // this.compareVersion(e.SDKVersion, '2.5.0')
          let statusBar = 0
          let customBar = 0

          // #ifdef MP
          statusBar = e.statusBarHeight
          customBar = e.statusBarHeight + 45
          if (e.platform === 'android') {
            // this.$store.commit('SET_SYSTEM_IOSANDROID', false)
            customBar = e.statusBarHeight + 50
          }
          // #endif

          // #ifdef MP-WEIXIN
          statusBar = e.statusBarHeight
          // @ts-ignore
          const custom = wx.getMenuButtonBoundingClientRect()
          customBar = custom.bottom + custom.top - e.statusBarHeight
          // #endif

          // #ifdef MP-ALIPAY
          statusBar = e.statusBarHeight
          customBar = e.statusBarHeight + e.titleBarHeight
          // #endif

          // #ifdef APP-PLUS
          console.log('app-plus', e)
          statusBar = e.statusBarHeight
          customBar = e.statusBarHeight + 45
          // #endif

          // #ifdef H5
          // eslint-disable-next-line no-unused-vars
          statusBar = 0
          customBar = e.statusBarHeight + 45
          // #endif
          this.customBarHeight = `calc(100vh - ${customBar + 4}px)`
        }
      })
    },

    async getDataList(pageNo = 1, str) {
      if (this.loadStatus === 'loading') {
        this.$Toast('正在查询，请重试')
        return false
      }
      if (str === 'query') {
        await btnCollector('sale-tool-order-query')
      }

      // 【导购工具V1.2.0--优化订单查询权限】https://www.tapd.cn/23181131/prong/stories/view/1123181131001133667
      if (!this.GroupQueryOrder && !this.scopeList.length && !this.params.searchKeyWordForWXWorkBench) {
        // this.$Toast('当前登录账号没有订单列表相关权限，请联系ADMIN处理')
        // this.emptyText = '温馨提示：\r\n您暂无订单查询列表的相关权限\r\n但仍可通过手机号码查询订单'
        this.loadStatus = 'error'
        this.searchStatus = true
        // this.$Toast('暂无相关数据')
        return false
      }
      if (!this.params.queryScope && this.scopeList.length) {
        this.params.queryScope = this.scopeList[0]['value'] || ''
      }
      this.params.pageNo = pageNo
      const params = { ...this.params }

      if (this.params.searchKeyWordForWXWorkBench) {
        // 订单搜索框可以允许无订单列表权限账号根据，根据手机号码/订单号/工厂合同自编号精确搜索。
        params.queryScope = 'all'
      }

      params.productionOrderContractNoInclude = params.productionOrderContractNoInclude
        ? params.productionOrderContractNoInclude.split(',')
        : []

      pageNo === 1 && (this.dataList = [])
      this.loadStatus = 'loading'

      const { status, data } = await this.$http('orderQuery/page', params)
      if (!status || !status) {
        this.loadStatus = 'error'
        return false
      }
      this.total = data.total
      const list = data.records
      if (pageNo === 1 && !list.length) {
        // this.searchStatus = true
        this.$Toast('暂无相关数据')
      }
      this.searchStatus = false
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.loadStatus = 'success'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    async initStart() {
      if (!this.searchStatus) {
        this.loadStatus = 'loadmore'
        this.dataList = []
        await this.getDataList()
        const scrollList = this.$refs.opScrollList
        scrollList.initScroll()
      }
    },
    handleCancle() {
      if (this.query?.autoBack === 'yes') {
        uni.navigateBack({
          delta: 1
        })
      }
    },
    // 点击确认发送消息
    async handlePostMessage() {
      const selectDataList = this.dataList.filter((d) => d.checked)
      if (!selectDataList.length) {
        this.$Toast('请选择数据')
        return
      }

      this.postMessageWxMp(selectDataList)

      await asyncdDelay(100)
      if (this.query?.autoBack === 'yes') {
        uni.navigateBack({
          delta: 1
        })
      }
    },
    // 小程序下的通信
    postMessageWxMp(selectDataList) {
      console.log('selectDataList===')
      console.log(selectDataList)
      uni.$emit(this.query?.callback || 'on-selector-order', {
        selectDataList
      })
    },
    itemCheckedChange(item, index) {
      if (this.model === 'single') {
        this.dataList.forEach((x) => {
          x.checked = false
        })
      }
      this.$set(this.dataList, index, item)
    },
    // 处理手机号解密事件
    handleTelDecrypt({ id, customerTel }) {
      const index = this.dataList.findIndex((item) => item.id === id)
      if (index !== -1) {
        // 使用 $set 确保响应式更新
        this.$set(this.dataList[index], 'customerTel', customerTel)
      }
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    if (!this.searchStatus && this.model === 'none') {
      this.loadStatus = 'loadmore'
      this.dataList = []
      this.getDataList().finally(() => {
        uni.stopPullDownRefresh()
      })
    }
  },
  async onLoad(options) {
    this.model = options.model || 'none'
    this.query = options
    if (!this.userInfo) {
      return
    }
    if (this.userInfo.orgNo.toUpperCase() === 'OPPEIN.COM') {
      this.params.queryScope = 'all'
      await this.checkGroupUserMenu()
    } else {
      await this.getUserScopeList()
    }
    if (this.model !== 'none') {
      this.searchStatus = false
      this.loadStatus = 'success'
      this.params.orderCategoryInclude = ['LSD']
    }

    this.isLoaded = true

    this.model === 'none' && this.initStart()
  },
  onShow() {
    this.setBarHeight()
  }
}
</script>
<style lang="scss" scoped>
.main_box {
  background: #f5f5f5;
  min-height: 100vh;
  overflow-y: hidden;
  background: linear-gradient(360deg, #f1f3f5 0%, #4378ff 100%);
  position: relative;
  &_p-x-160 {
    padding: 0 160rpx;
  }
  &_img {
    position: absolute;
    left: 0;
    z-index: 0;
    width: 100%;
    padding-top: 60rpx;
  }
  &_title {
    position: relative;
    &_tag {
      position: absolute;
      top: 28rpx;
      &::after {
        content: '';
        display: block;
        width: 12rpx;
        height: 12rpx;
        background: white;
        border-radius: 50%;
        position: absolute;
        top: -4rpx;
      }
    }
    &_tag_left {
      left: -50rpx;
      &::after {
        right: 0;
      }
    }
    &_tag_right {
      right: -60rpx;
      &::after {
        left: 0;
      }
    }
  }
}
.main_default {
  overflow-y: hidden;
}
.op-choose-footer {
  text-align: center;
  padding-bottom: 60rpx;
  &-btn {
    height: 66rpx;
    line-height: 66rpx;
    font-size: 25rpx;
    font-weight: 400;
    border-radius: 5rpx;
    width: 48%;
  }
  .btn-confirm {
    border-color: #4367ff;
    background-color: #4367ff;
    color: #ffffff;
  }
  .btn-cancle {
    border-color: #ffffff;
    background-color: #ffffff;
    color: #333333;
  }
}
</style>
