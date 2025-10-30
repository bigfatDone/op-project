<template>
  <view class="main_box">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <!-- 顶部框 -->
    <view class="top_main">
      <view class="op_flex top_box">
        <view class="op_flex op_flex_center input_box op_position_relative">
          <u-icon class="icon" name="search" size="26" color="#666"></u-icon>
          <input type="text" placeholder="请输入客户姓名/电话" v-model="params.searchKey" @confirm="toSearch()" />
          <i class="iconfont icon-guanbi" @tap="toSearch('clean')" v-if="params.searchKey"></i>
        </view>
        <view class="op_flex1 op_flex_center date_time">
          <image class="op_inline_block" :src="handlePath(mainDir + 'index-datetime.png')" @tap="toShowPicker()"></image>
          <span class="op_inline_block" @tap="toShowPicker()">{{ selectedDate || '量尺日期' }}</span>
          <i
            class="iconfont op_rotate90"
            :class="{ 'icon-guanbi': selectedDate, 'icon-bofang': !selectedDate }"
            @tap="toShowPicker('clean')"
          ></i>
        </view>
      </view>
    </view>
    <!-- 量尺日期 -->
    <u-datetime-picker
      v-if="pickerIsShow"
      :show="pickerIsShow"
      :value="dateTimeShow"
      :closeOnClickOverlay="true"
      @close="pickerIsShow = false"
      @cancel="pickerIsShow = false"
      @confirm="dateTimeConfirm"
      mode="date"
    ></u-datetime-picker>

    <!-- 列表 -->
    <scroll-view
      scroll-y
      refresher-enabled
      :lower-threshold="100"
      :refresher-triggered="triggered"
      @refresherrefresh="refresherrefresh"
      @refresherrestore="refresherrestore"
      @refresherabort="refresherabort"
      @scrolltolower="getMeasureList"
      class="scroll_view"
      :style="scrollHeight"
    >
      <ul class="record_ul" v-if="recordList.length">
        <li class="li" :class="{ selected: selectedItem.id === item.id }" v-for="(item, index) in recordList" :key="index">
          <view class="op_col_12" @tap="goToInfo(item)">
            <view class="op_flex title">
              <view class="op_flex">量尺日期</view>
              <view class="op_flex1">{{ item.createDtShow }}</view>
            </view>
            <view class="op_flex content">
              <view class="op_flex">客户姓名：</view>
              <view class="op_flex1">{{ item.customerName || defaultShowTips }}</view>
            </view>
            <view class="op_flex content">
              <view class="op_flex">客户电话：</view>
              <view class="op_flex1">{{ item.customerTel || defaultShowTips }}</view>
            </view>
            <view class="op_flex content">
              <view class="op_flex">量尺地址：</view>
              <view class="op_flex1">{{ (item.locationAddress && item.locationAddress.locationAddress) || defaultShowTips }}</view>
            </view>
            <view class="op_flex content">
              <view class="op_flex">更新时间：</view>
              <view class="op_flex1">{{ item.lastUpdateDtShow }}</view>
            </view>
          </view>
          <view class="op_flex li_button" v-if="!query.customerId || (query.customerId && query.customerId === item.customerId)">
            <view class="op_flex op_flex_center button1 active" @tap="chooseCustomer(item)" v-if="jumpFrom !== 'eCustomer'">
              <span>关联客户</span>
            </view>
            <view class="op_flex op_flex_center button2 active" @tap="addRecord(item)">
              <span>编辑</span>
            </view>
            <view class="op_flex op_flex_center button3 normal" @tap="deleteRecord(item, index)">
              <span>删除</span>
            </view>
          </view>
        </li>
        <li class="op_col_12" v-if="isLoading">
          <NoData minHeightRpx="50rpx" :isLoadEnd="false" />
        </li>
        <li class="op_col_12" v-if="params.pageNo >= allNo">
          <NoData :hasImg="false" minHeightRpx="50rpx" title="没有更多数据了" :isLoadEnd="true" />
        </li>
      </ul>
      <NoData class="record_ul" :isLoadEnd="isLoadEnd" :title="params.searchKey ? '没有搜索到数据哦' : '这里没有数据哦'" v-else />
    </scroll-view>

    <!-- 删除start -->
    <commonPopup ref="commonPopupRef2" minHeight="320rpx" @popupCallback="popupCallback">
      <template slot="content">
        <view class="delete_content">确认删除{{ deleteContent }}量尺记录？</view>
      </template>
    </commonPopup>
    <!-- 删除end -->

    <!-- 新增量尺记录start -->
    <add-record-confirm
      ref="addRecordConfirmRef"
      fromType="index"
      :jumpFrom="jumpFrom"
      title="新增量尺记录"
      @addRecordCallback="addRecordCallback"
      v-if="addRecordConfirmIsShow"
    />

    <footButton v-if="selectMode" title="确认同步" isHaveAdd="yes" @footClick="onConfirmSelect" />
    <footButton v-else title="新增量尺记录" :isHaveAdd="isHaveAdd" @footClick="footClick" />
    <!-- 新增量尺记录end -->
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
import commonPopup from '@/pages-measuring/components/common-popup.vue'
import AddRecordConfirm from '@/pages-measuring/components/add-record-confirm.vue'
import NoData from '@/pages-measuring/components/no-data.vue'
import footButton from '@/pages-measuring/components/foot-button.vue'
export default {
  components: {
    commonPopup,
    AddRecordConfirm,
    NoData,
    footButton
  },
  mixins: [CommonMixin],
  data() {
    return {
      query: {},
      isLoadEnd: false,
      isLoading: true,
      mainDir: 'MTDS/sale-tool-frontend/pages-measuring/',
      triggered: true,
      timer: null,
      scrollIsFreshing: false,
      scrollHeight: 'height:700px;',
      pickerIsShow: false,
      dateTimeShow: '',
      selectedDate: '',
      allNo: 1,
      params: {
        type: 1,
        searchKey: '',
        customerId: '',
        customerName: '',
        sourceChannel: '',
        createDtStart: '',
        createDtEnd: '',
        pageNo: 0,
        pageSize: 10
      },
      recordList: [],
      isHaveAdd: '',
      deleteKey: -1,
      deleteInfo: null,
      selectedCustomerInfo: null,
      addRecordConfirmIsShow: false,
      jumpFrom: '', // 跳转来源
      selectMode: false,
      selectedItem: {}
    }
  },
  computed: {
    deleteContent() {
      let content = this.deleteInfo?.customerName || ''
      if (this.deleteInfo?.customerTel) {
        content += `(${this.deleteInfo.customerTel})`
      }
      content = content ? `客户:${content}的` : ''
      return content
    }
  },
  methods: {
    handlePath,
    // 搜索
    async toSearch(type = '') {
      await this.buttonClickCollect('sale-tool-search')
      if (type === 'clean') {
        this.params.searchKey = ''
      }
      this.resetTimer()
      this.isLoadEnd = false
      this.params.pageNo = 0
      this.getMeasureList()
    },
    // 选择日期 - 回调
    dateTimeConfirm(e) {
      this.dateTimeShow = e?.value
      this.selectedDate = this.nowTime(1, e?.value, 0)
      this.pickerIsShow = false
      this.params.createDtStart = this.nowTime(0, `${this.nowTime(1, e?.value, 0)} 00:00:00`)
      this.params.createDtEnd = this.nowTime(0, `${this.nowTime(1, e?.value, 0)} 23:59:59`)
      this.toSearch()
    },
    // 选择日期
    toShowPicker(type = '') {
      if (type === 'clean') {
        this.dateTimeShow = ''
        this.selectedDate = ''
        this.params.createDtStart = ''
        this.params.createDtEnd = ''
        this.toSearch()
        return
      }
      this.dateTimeShow = this.selectedDate || new Date().getTime()
      this.pickerIsShow = true
    },
    // 下拉相关 - start
    resetTimer() {
      if (this.timer) {
        clearTimeout(this.timer)
      }
    },
    refresherrefresh(e) {
      if (this.scrollIsFreshing) {
        return
      }
      this.scrollIsFreshing = true
      this.timer = setTimeout(() => {
        this.triggered = false
        this.scrollIsFreshing = false
      }, 0.5 * 1000)
    },
    refresherrestore() {
      this.triggered = true
      this.toSearch()
    },
    refresherabort() {
      this.triggered = true
      this.toSearch()
    },
    // 下拉相关 - end
    // 关联客户
    async chooseCustomer(item) {
      this.addRecordConfirmIsShow = true
      this.$nextTick(async () => {
        await this.buttonClickCollect('sale-tool-select-customer', item)
        this.selectedCustomerInfo = item
        this.$refs.addRecordConfirmRef.chooseCustomer('choose-customer-list')
      })
    },
    // 删除记录-执行
    async popupCallback(item) {
      if (item.type === 'confirm') {
        const responseData = await this.$http(
          'measuring/measureDelete',
          {
            module: this.deleteInfo.id
          },
          {
            loading: true,
            hasToast: false
          }
        )
        if (responseData?.data) {
          this.recordList.splice(this.deleteKey, 1)
        }
        uni.showModal({
          title: '温馨提示',
          content: responseData?.data ? '删除成功' : responseData?.message || '系统出错，请稍候再试',
          showCancel: false,
          confirmText: '好的'
        })
      }
    },
    // 删除记录-弹窗确认
    async deleteRecord(item, index) {
      await this.buttonClickCollect('sale-tool-delete-record', item)
      this.deleteInfo = item
      this.deleteKey = index
      this.$refs.commonPopupRef2.setPopup(true)
    },
    async footClick() {
      this.addRecordConfirmIsShow = true
      this.$nextTick(async () => {
        await this.$refs.addRecordConfirmRef.resetMeasureData()
        this.addRecord()
      })
    },
    addRecordCallback() {
      this.addRecordConfirmIsShow = false
      this.$forceUpdate()
    },
    // 新增量尺记录
    async addRecord(item) {
      await this.buttonClickCollect(item?.id ? 'sale-tool-edit-record' : 'sale-tool-add-record', item?.id ? item : {})
      if (item?.id) {
        uni.setStorageSync('measureData', {
          id: item.id,
          customerId: item?.customerId || '',
          potentialCustomerId: item?.potentialCustomerId || '',
          customerName: item?.customerName || '',
          customerTel: item?.customerTel || '',
          locationAddress: {
            mapType: item?.locationAddress?.mapType || '',
            lat: item?.locationAddress?.lat || '',
            lng: item?.locationAddress?.lng || '',
            locationAddress: item?.locationAddress?.locationAddress || '',
            floorName: item?.locationAddress?.floorName || ''
          },
          measureGaugeColumnList: item?.measureGaugeColumnList,
          snapshotJsonId: item?.snapshotJsonId || '',
          snapshotJson: ''
        })
        this.$jumpTo({
          name: 'pages-measuring-book',
          params: { measuringId: item.id, serviceId: item.serviceId || '', jumpFrom: this.jumpFrom }
        })
        return
      }
      this.addRecordConfirmIsShow = true
      this.$nextTick(() => {
        this.$refs.addRecordConfirmRef.setPopup(true, [], null, this.query?.serviceId)
      })
    },
    // 跳转详情
    async goToInfo(item) {
      if (this.selectMode) {
        this.onSelect(item)
        return
      }
      await this.buttonClickCollect('sale-tool-view-info')
      this.$jumpTo({
        name: 'pages-measuring-info',
        params: {
          measuringId: item.id
        }
      })
    },
    onSelect(item) {
      this.selectedItem = item.id === this.selectedItem.id ? {} : item
    },
    async setScrollHeight() {
      const responseData = await this.getSelectorInfo('.top_main')
      if (responseData?.length && responseData[0].height) {
        const addHeight = this.isHaveAdd === 'yes' ? 71 : 0
        this.scrollHeight = `height:${this.systemInfo.windowHeight - responseData[0].height - addHeight}px;`
        this.$forceUpdate()
      }
    },
    async getMeasureList() {
      if (this.params.pageNo >= this.allNo) {
        return
      }
      this.isLoading = true
      if (this.params.pageNo === 0) {
        this.recordList = []
      }
      this.params.pageNo += 1
      const responseData = await this.$http('measuring/measureList', this.params, {
        loading: false,
        hasToast: false
      })
      const list = responseData?.data?.records?.length ? responseData.data.records : []
      list.forEach((item) => {
        item.createDtShow = this.nowTime(1, item.createDt, 0)
        item.lastUpdateDtShow = this.nowTime(1, item.lastUpdateDt, 1)
      })
      this.allNo = responseData?.data?.pages ? parseInt(responseData?.data?.pages) : 1
      this.recordList = this.recordList.concat(list)
      this.isLoading = false
      this.isLoadEnd = true
      this.$forceUpdate()
    },
    // 刷新列表
    refreshList() {
      this.isLoadEnd = false
      // this.params.pageNo = 0
      this.params = {
        type: 1,
        searchKey: '',
        createDtStart: '',
        createDtEnd: '',
        pageNo: 0,
        pageSize: 10
      }
      this.getMeasureList()
    },
    async initStart() {
      this.resetTimer()
      if (this.isLoadEnd) {
        return
      }
      await this.getMeasureList()
      this.isLoadEnd = true
      this.$nextTick(async () => {
        // todo
        this.setScrollHeight()
      })
    },
    setUniListener() {
      uni.$on('refresh-measuring-index', (responseData) => {
        this.addRecordConfirmIsShow = false
        if (responseData?.type) {
          this[responseData?.type](responseData?.data)
        }
      })
      uni.$on('choose-customer-list', (responseData) => {
        console.log('responseData', this.$deepClone(responseData))
        if (responseData?.selectDataList?.length) {
          this.addRecordConfirmIsShow = true
          setTimeout(async () => {
            await this.$refs.addRecordConfirmRef.setCustomerInfo(responseData, this.selectedCustomerInfo)
          }, 500)
        }
      })
    },
    onConfirmSelect() {
      uni.$emit('selectMeasure', this.selectedItem)
      this.$back()
    }
  },
  async onLoad(query) {
    this.setUniListener()
    this.query = query || {}
    this.isHaveAdd = query?.isHaveAdd || 'yes'
    this.params.customerName = query?.customerName || ''
    this.params.customerId = query?.customerId || ''
    this.params.sourceChannel = query?.sourceChannel || ''
    this.jumpFrom = query?.jumpFrom || ''
    this.selectMode = Boolean(query?.select)
    await this.initStart()
  },
  onShow() {
    uni.setNavigationBarTitle({
      title: this?.query?.fromMenu === 'tool' ? '线上量尺本' : '量尺记录'
    })
    this.resetTimer()
  },
  onUnload() {
    this.resetTimer()
    uni.$off('refresh-measuring-index')
    uni.$off('choose-customer-list')
  }
}
</script>
<style lang="scss">
@import './static/op_flex.scss';
.main_box {
  background: #f1f3f5;
}
.top_main {
  width: 750rpx;
  height: 118rpx;
  background: #ffffff;
  border-radius: 0rpx 0rpx 24rpx 24rpx;
  .top_box {
    padding: 16rpx 24rpx 32rpx;
    .icon-guanbi {
      margin-left: 10rpx;
    }
    .input_box {
      width: 433rpx;
      height: 70rpx;
      background: #edeff4;
      border-radius: 35rpx;
      padding: 19rpx 22rpx;
      input {
        width: 100%;
        height: 100%;
        font-size: 28rpx;
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        color: #191919;
        line-height: 40rpx;
      }
      .icon-guanbi {
        color: #aaaaaa;
        font-size: 26rpx;
      }
    }
    .date_time {
      image {
        width: 28rpx;
        height: 28rpx;
        background-size: 100% 100%;
      }
      span {
        font-size: 28rpx;
        font-family: PingFangSC-Regular, PingFang SC;
        font-weight: 400;
        line-height: 40rpx;
        margin: 0 10rpx;
        color: #666666;
      }
      i {
        font-size: 20rpx;
        color: #aaaaaa;
      }
    }
  }
}
.record_ul {
  padding: 24rpx;
  .li {
    background: #ffffff;
    padding: 24rpx;
    border-radius: 16rpx;
    margin-bottom: 16rpx;
    &.selected {
      border: 1px solid #4378ff;
    }
    .title {
      font-size: 28rpx;
      font-family: PingFangSC-Medium, PingFang SC;
      font-weight: bold;
      color: #333333;
      line-height: 30rpx;
      margin-bottom: 17rpx;
      .op_flex1 {
        text-align: right;
      }
    }
    .content {
      font-size: 24rpx;
      font-family: PingFangHK-Regular, PingFangHK;
      font-weight: 400;
      color: #666666;
      line-height: 36rpx;
      margin-bottom: 4rpx;
      .op_flex1 {
        text-align: right;
      }
    }
    .li_button {
      margin-top: 36rpx;
      .active,
      .normal {
        width: 207rpx;
        height: 70rpx;
        border-radius: 41rpx;
        span {
          font-size: 28rpx;
          font-family: PingFangSC-Semibold, PingFang SC;
          font-weight: bold;
          color: #ffffff;
          line-height: 40rpx;
        }
      }
      .active {
        background: #4378ff;
      }
      .normal {
        background: #bdbfc3;
      }
      .button2 {
        margin: 0 17rpx 0 16rpx;
      }
    }
  }
}

.delete_content {
  padding: 24rpx;
  font-size: 28rpx;
  font-weight: 400;
  line-height: 40rpx;
  color: #333333;
  text-align: center;
}
</style>
