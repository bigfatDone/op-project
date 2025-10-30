<template>
  <commonPopup ref="commonPopupRef" :title="title" @popupCallback="popupCallback" v-if="imgNoCdn">
    <template slot="content">
      <view class="op_flex">
        <view class="op_col_12 op-m-b-20 content_box2">
          <view class="op_col_12 op_flex children">
            <view class="op_flex left_content">关联客户</view>
            <view
              class="op_flex1 center_padding"
              :class="{ center_content: !customerShowData, left_content: customerShowData }"
              @tap="chooseCustomer()"
            >
              {{ customerShowData || '请关联客户' }}
            </view>
            <view class="op_flex right_content" @tap="chooseCustomer()" v-if="jumpFrom !== 'eCustomer'">
              <u-icon name="arrow-right" color="#999999" size="24"></u-icon>
            </view>
          </view>
        </view>
      </view>
      <view class="op_flex1">
        <view class="op_col_12 op-m-b-20 content_box2">
          <view class="op_col_12 op_flex children">
            <view class="op_flex left_content">量尺地址</view>
            <view
              class="op_flex1 center_padding"
              :class="{
                center_content: !measureData.locationAddress.locationAddress,
                left_content: measureData.locationAddress.locationAddress
              }"
              @tap="selectAddress('input')"
            >
              <textarea
                auto-height
                :maxlength="200"
                class="op_col_12"
                placeholder="请选择并完善地址"
                v-model="measureData.locationAddress.locationAddress"
                v-if="measureData.locationAddress.locationAddress"
              />
              <text v-else>请选择并完善地址</text>
            </view>
            <view class="op_flex right_content" @tap="selectAddress('button')">
              <i class="iconfont icon-weizhi"></i>
            </view>
          </view>
        </view>
      </view>
      <view class="op-m-b-20 op-p-b-20" v-if="showInviteJson">
        <sl-cell title="邀约日期" padding="20rpx 39rpx" :border="false" :required="!!customerShowData">
          <view @click="showPickerDate = true">
            <u-input
              :value="formatDate(invitationTimeJson.invitationTime, 'yyyy-MM-dd')"
              disabled
              inputAlign="right"
              disabledColor="#fff"
              suffixIcon="arrow-right"
              placeholder="请选择日期"
              border="none"
            ></u-input>
          </view>
        </sl-cell>
        <sl-cell title="邀约时间段" padding="20rpx 39rpx" :border="false" :required="!!customerShowData">
          <view>
            <u-radio-group v-model="invitationTimeJson.invitationTimeDict" placement="row">
              <view class="op-flex op-flex-wrap op-flex-end">
                <u-radio
                  v-for="(item, index) in dictListMapData['ROOT_MTDS_super_guide_measure_gauge_yaoyueshijian_yaoyueshijianduan']"
                  :key="index"
                  :label="item.label"
                  :name="item.value"
                  :customStyle="{ margin: '10rpx' }"
                ></u-radio>
              </view>
            </u-radio-group>
          </view>
        </sl-cell>
        <sl-cell :border="showCellBorder" :padding="showCellBorder ? '20rpx 39rpx 30rpx' : '20rpx 39rpx'">
          <view slot="title" @click="showMsgTip">
            <u-text suffixIcon="question-circle" text="短信提醒"></u-text>
          </view>
          <view>
            <u-checkbox-group v-model="sendMsg">
              <u-checkbox name="1" label="开启" :disabled="!customerShowData"></u-checkbox>
            </u-checkbox-group>
          </view>
        </sl-cell>
      </view>
      <view class="op-m-b-20 sync_records" v-if="serviceOrderList.length">
        <view class="op-flex op-m-b-10">
          <view class="op-flex-1">同步完成量尺记录</view>
          <view class="op-flex-end"><u-switch v-model="syncValue" @change="switchChange"></u-switch></view>
        </view>
        <view class="op-p-20" v-if="syncValue">
          <u-checkbox-group v-model="checkboxArr" placement="column" iconPlacement="right">
            <view class="op-flex op-m-b-20" v-for="(order, index) in serviceOrderList" :key="index">
              <view class="op-flex op-flex-1">
                <view class="op-flex-start op-m-r-20">{{ order.brandName }}{{ order.categoryName }}</view>
              </view>
              <view class="op-flex-end"><u-checkbox :name="order.id" :disabled="serviceOrderList.length === 1"></u-checkbox></view>
            </view>
          </u-checkbox-group>
        </view>
      </view>
      <view v-if="floorNameIsExist" class="floor-name_tips">提示：当前地址无楼盘标签信息，建议重新点击定位获取</view>

      <!-- 选择日期 -->
      <u-calendar
        :show="showPickerDate"
        mode="single"
        :defaultDate="defaultDate"
        @confirm="pickerDateConfirm"
        @close="showPickerDate = false"
      ></u-calendar>
    </template>
  </commonPopup>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
import CommonMixin from '@/pages-measuring/static/mixins/CommonMixin'
import commonPopup from '@/pages-measuring/components/common-popup.vue'

import { chooseLocation } from '@/utils/uniapi'
import { request } from '@/services'
export default {
  components: {
    commonPopup
  },
  mixins: [CommonMixin],
  props: {
    title: {
      type: String,
      default: ''
    },
    fromType: {
      type: String,
      default: ''
    },
    jumpFrom: {
      type: String,
      default: ''
    },
    snapshotJsonId: {
      type: String,
      default: ''
    },
    // 邀约时间段
    invitationTimeJson: {
      type: Object,
      default: () => {
        return {
          invitationTime: '',
          invitationTimeDict: '',
          sendMsg: []
        }
      }
    },
    measuringId: {
      type: String,
      default: ''
    },
    showInviteJson: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      defaultDate: [formatDate(Date.now(), 'yyyy-MM-dd')], // 默认选中今天
      showPickerDate: false,
      // 字典列表
      dictListMapData: {
        ROOT_MTDS_super_guide_measure_gauge_yaoyueshijian_yaoyueshijianduan: [] // 邀约时间段
      },
      syncValue: false,
      serviceOrderList: [],
      checkboxArr: [],
      sendMsg: [],
      serviceId: '',
      // 新增/编辑 - 量尺记录
      measureData: {
        id: '',
        customerId: '',
        potentialCustomerId: '',
        customerName: '',
        customerTel: '',
        locationAddress: {
          mapType: '',
          lat: '',
          lng: '',
          locationAddress: '',
          floorName: ''
        },
        measureGaugeColumnList: [],
        snapshotJsonId: '',
        snapshotJson: ''
      }
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    customerShowData() {
      const { customerName, customerTel } = this.measureData
      return `${customerName ? customerName + (customerTel ? ' ' + customerTel : '') : ''}`
    },
    // 存在地址并且不存在楼盘信息
    floorNameIsExist() {
      const locationAddress = this.measureData?.locationAddress || {}
      return locationAddress?.locationAddress && !locationAddress?.floorName
    },
    showCellBorder() {
      return !!this.serviceOrderList.length
    }
  },
  mounted() {
    uni.$on('choose-customer', (responseData) => {
      if (responseData?.selectDataList?.length) {
        this.setCustomerInfo(responseData)
      }
    })
  },
  beforeDestroy() {
    uni.$off('choose-customer')
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    // 选择日期回调
    pickerDateConfirm(data) {
      this.invitationTimeJson.invitationTime = data[0]
      this.defaultDate = data
      this.showPickerDate = false
    },
    showMsgTip() {
      uni.showModal({
        title: '',
        content: '每个量尺本只支持发送5条短信提醒',
        showCancel: false,
        confirmText: '我知道了',
        success: (res) => {
          return
        }
      })
    },
    async getDicList() {
      const dictTypeList = Object.keys(this.dictListMapData).filter((key) => {
        return key.indexOf('ROOT_MTDS') > -1
      })
      const resData = await this.selectDictMapByCon({
        dictTypeList,
        restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
      })
      dictTypeList.forEach((item) => {
        this.dictListMapData[item] = resData[item]
      })
    },
    async queryOrderList(serviceId) {
      this.serviceOrderList = []
      this.checkboxArr = []
      this.syncValue = false
      const params = {
        type: 'serviceTask',
        standardTaskCode: 't_chuchi',
        serviceId: serviceId,
        assigneeId: this.userInfo.id,
        participantId: this.userInfo.id,
        pageNo: 1,
        pageSize: 1000
      }
      const { status, message, data } = await this.$http('todoTask/getTaskList', params)
      if (!status) {
        return this.$Toast(message)
      }
      if (data?.records.length) {
        this.serviceOrderList = data.records
      }
    },
    switchChange(val) {
      this.checkboxArr = []
      if (this.syncValue) {
        if (this.serviceOrderList.length === 1) {
          this.checkboxArr = this.serviceOrderList.map((order) => order.id)
        }
      }
    },
    async setCustomerInfo(responseData, selectedCustomerInfo = null) {
      if (selectedCustomerInfo) {
        this.measureData = selectedCustomerInfo
      }
      const setInfo = async () => {
        const info = responseData?.selectDataList[0]
        // 潜客
        if (responseData.type === 'potential') {
          return await this.getPotentialInfo(info)
        }
        // responseData.type = serviceNo
        await this.getServiceNoInfo(info.serviceId)
      }
      await setInfo()
      if (selectedCustomerInfo) {
        await this.updateRecord({
          type: 'relative',
          content: '关联成功'
        })
      }
    },
    // 设置量尺数据
    async setMeasureInfo(
      measureData,
      options = {
        config: { type: 'relative', content: '' },
        tipsIsShow: false
      }
    ) {
      this.measureData = measureData
      uni.setStorageSync('measureData', this.measureData)
      this.updateRecord(options.config, options.tipsIsShow)
    },
    // 获取潜客详情
    getPotentialInfo(info) {
      const { id, nickName, tel, customerId } = info
      this.measureData = {
        ...this.measureData,
        customerId: customerId || '',
        potentialCustomerId: id,
        customerName: nickName || '',
        customerTel: tel || ''
      }
      this.$forceUpdate()
      uni.setStorageSync('measureData', this.measureData)
    },
    // 获取服务号详情
    async getServiceNoInfo(serviceId) {
      this.serviceId = serviceId
      if (!serviceId) {
        return false
      }
      await this.queryOrderList(serviceId)
      const responseData = await request('customer/selectCustomerService', {
        telEncrypt: false,
        serviceId
      })
      if (responseData?.status && responseData?.data?.serviceId) {
        const { customerId, name, nickName, tel, address, sourceChannel } = responseData.data
        const locationAddress = this.$deepClone(this?.measureData?.locationAddress)
        if (!locationAddress.locationAddress && address) {
          locationAddress.locationAddress = address
        }
        this.measureData.locationAddress = locationAddress
        this.measureData = {
          ...this.measureData,
          potentialCustomerId: '',
          customerId,
          customerName: name || nickName || '',
          customerTel: tel || ''
        }
        if (sourceChannel && sourceChannel === '108') {
          this.measureData.sourceChannel = sourceChannel
        }
        this.$forceUpdate()
        uni.setStorageSync('measureData', this.measureData)
        return true
      }
      return false
    },
    // 选择客户
    chooseCustomer(callback = 'choose-customer') {
      if (this.jumpFrom === 'eCustomer') {
        return
      }
      this.$jumpTo({
        name: 'choose-customer',
        params: {
          showTab: '',
          autoBack: 'yes',
          callback
        }
      })
    },
    // 选择地址
    async selectAddress(type = '') {
      if (type === 'input' && this.measureData.locationAddress.locationAddress) {
        return
      }
      const responseData = await chooseLocation()
      if (responseData?.longitude && responseData?.latitude) {
        await this.buttonClickCollect('sale-tool-select-location', responseData)
        this.measureData.locationAddress = {
          locationAddress: `${responseData?.address} - ${responseData?.name}`,
          floorName: responseData?.name,
          lng: responseData?.longitude,
          lat: responseData?.latitude,
          mapType: '2'
        }
        this.$forceUpdate()
        uni.setStorageSync('measureData', this.measureData)
      }
    },
    resetMeasureData() {
      this.measureData = {
        id: '',
        customerId: '',
        potentialCustomerId: '',
        customerName: '',
        customerTel: '',
        locationAddress: {
          mapType: '',
          lat: '',
          lng: '',
          locationAddress: '',
          floorName: ''
        },
        measureGaugeColumnList: [],
        snapshotJsonId: '',
        snapshotJson: ''
      }
      uni.removeStorageSync('measureData')
    },
    async setMeasureData(list = [], snapshotJson = null) {
      const measureData = uni.getStorageSync('measureData')
      if (measureData) {
        this.measureData = {
          ...this.measureData,
          ...measureData
        }
      }
      this.measureData.id = this.measuringId || ''
      this.measureData.snapshotJson = snapshotJson
      this.measureData.measureGaugeColumnList = list.length ? list : []
    },
    async setPopup(val, list = [], snapshotJson = null, serviceId = '') {
      this.sendMsg = []
      this.getDicList()
      await this.setMeasureData(list, snapshotJson)
      serviceId && (await this.getServiceNoInfo(serviceId))
      this.$refs.commonPopupRef.setPopup(val)
    },
    async measureAddOrUpdate(isUpdate = false, tipsIsShow = true) {
      if (!isUpdate) {
        this.measureData.snapshotJson = ''
      }
      if (isUpdate) {
        this.measureData.invitationTimeJson = JSON.parse(JSON.stringify(this.invitationTimeJson))
        this.measureData.invitationTimeJson.sendMsg = this.sendMsg.length === 1
      }
      if (this.syncValue) {
        this.measureData.serviceOrderIdList = this.serviceOrderList
          .map((order) => {
            if (this.checkboxArr.includes(order.id)) {
              return order.orderId
            }
          })
          .filter(Boolean)
      } else {
        this.measureData.serviceOrderIdList = []
      }
      const responseData = await this.$http(isUpdate ? 'measuring/measureUpdate' : 'measuring/measureSave', this.measureData, {
        loading: tipsIsShow,
        hasToast: false
      })
      if (!isUpdate && !responseData?.data) {
        uni.showModal({
          title: '温馨提示',
          content: responseData?.message || '系统出错，请稍候再试',
          showCancel: false,
          confirmText: '好的'
        })
      }
      return responseData
    },
    // 确认提交
    async updateRecord({ type, content }, tipsIsShow = true) {
      const responseData = await this.measureAddOrUpdate(true, tipsIsShow)
      this.$emit('addRecordCallback', responseData)
      // 用于告知详情页面重新获取量尺数据
      uni.$emit('refresh-measuring-book')
      uni.$emit('refreshCustomer', { tabIndex: 2 })
      type !== 'relative' && uni.$emit('refresh-measuring-index', { type: 'toSearch', data: '' })
      if (!tipsIsShow) {
        return
      }
      uni.showModal({
        title: '温馨提示',
        content: responseData?.data ? content : responseData?.message || '系统出错，请稍候再试',
        showCancel: false,
        confirmText: '好的',
        complete: (res) => {
          if (responseData?.data && res?.confirm) {
            if (type === 'relative') {
              this.$emit('updateSuccess')
              return uni.$emit('refresh-measuring-index', { type: 'toSearch', data: '' })
            }
            if (type === 'navigateBack') {
              return uni.navigateBack()
            }
            return
          }
        }
      })
    },
    async addMeasuringRecord() {
      const responseData = await this.measureAddOrUpdate()
      if (responseData?.data) {
        uni.$emit('refresh-measuring-index', { type: 'toSearch', data: '' })
        this.measureData.id = responseData.data
        uni.setStorageSync('measureData', this.measureData)
      }
      return responseData?.data || ''
    },
    handleTaskFn(id = '') {
      const taskIds = this.checkboxArr.join(',')
      this.$jumpTo({
        name: 'commercial-todo-task',
        params: { taskIds: taskIds, measuringId: id }
      })
    },
    // 确认提示框-回调
    async popupCallback(item) {
      if (item?.type === 'confirm' && this.showInviteJson && this.customerShowData && !this.invitationTimeJson.invitationTime) {
        this.$refs.commonPopupRef.setPopup(true)
        return this.$Toast('请填写邀约日期和邀约时间段')
      }
      if (item?.type === 'confirm' && this.showInviteJson && this.customerShowData && !this.invitationTimeJson.invitationTimeDict) {
        this.$refs.commonPopupRef.setPopup(true)
        return this.$Toast('请填写邀约日期和邀约时间段')
      }
      if (item?.type === 'confirm' && this.serviceOrderList.length && this.syncValue && !this.checkboxArr.length) {
        this.$refs.commonPopupRef.setPopup(true)
        return this.$Toast('请选择至少1个服务单再提交')
      }
      await this.buttonClickCollect(item?.type === 'confirm' ? 'sale-tool-confirm' : 'sale-tool-cancel', item)
      if (item?.type === 'confirm') {
        if (this.fromType === 'index') {
          const isSuccess = await this.addMeasuringRecord()
          if (isSuccess) {
            if (this.syncValue) {
              this.handleTaskFn(isSuccess)
            } else {
              this.$jumpTo({
                name: 'pages-measuring-book',
                params: { measuringId: isSuccess, serviceId: this.serviceId, jumpFrom: this.jumpFrom }
              })
            }
          }
          return
        }
        this.$emit('resetAutoSaveTimer', true)
        this.syncValue && this.handleTaskFn()
        !this.syncValue && this.updateRecord({ type: 'normal', content: '保存成功' })
      } else if (item?.type === 'cancel') {
        this.serviceOrderList = []
        this.checkboxArr = []
        this.syncValue = false
      }
    }
  }
}
</script>
<style lang="scss">
@import '../static/op_flex.scss';

.content_box2 {
  padding: 0 39rpx;
  .children {
    border-bottom: 1rpx solid #f2f2f2;
    // padding: 16rpx 0;
    textarea {
      /* max-height: 140rpx !important; */
      height: 110rpx !important;
    }
  }
  .left_content,
  .center_content {
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    line-height: 40rpx;
    .customer_tel {
      background: #4378ff;
    }
  }
  .left_content {
    padding: 16rpx 0;
    color: #333333;
  }
  .center_content {
    color: #c5c5c5;
  }
  .center_padding {
    padding: 16rpx 32rpx;
  }
  .right_content {
    padding: 16rpx 0;
    .icon-weizhi {
      color: #4378ff;
      font-size: 24px;
    }
  }
}
</style>
<style lang="scss" scoped>
.sync_records {
  padding: 0rpx 39rpx;
}
.floor-name_tips {
  color: #fa3534;
  font-size: 24rpx;
  font-weight: 400;
  text-align: center;
  padding-bottom: 24rpx;
}
</style>
