<template>
  <view class="op_main2 op_min_height100 op_overflow_yscroll op-bg-color">
    <scroll-view scroll-y>
      <view class="op-card" style="padding: 2px; margin-top: 10px">
        <sl-cell
          title="跟进类型"
          titleSize="30rpx"
          titleWidth="160rpx"
          padding="15rpx 20rpx"
          borderIndent="0 12rpx 0 20rpx"
          :required="true"
          @onClick="showPickerFn('followupMode')"
        >
          <view class="op-flex op-flex-end" @click="showPickerFn('followupMode')">
            <text :class="[paramsName.followupMode ? 'op-color-333' : 'op-color-999']">
              {{ paramsName.followupMode || '请选择跟进类型' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell
          title="进店时间"
          titleSize="30rpx"
          titleWidth="200rpx"
          padding="15rpx 20rpx"
          borderIndent="0 12rpx 0 20rpx"
          @click="showDatetimePickerFn('arriveDt')"
          v-if="paramsName.followupMode === 'followup_mode_jd'"
        >
          <view class="op-flex op-flex-end" @click="showDatetimePickerFn('arriveDt')">
            <text :class="[params.arriveDt ? 'op-color-333' : 'op-color-999']">
              {{ $u.timeFormat(params.arriveDt, 'yyyy-mm-dd') || '请选择进店时间' }}
            </text>
          </view>
        </sl-cell>
        <sl-cell
          title="下次跟进时间"
          titleSize="30rpx"
          titleWidth="200rpx"
          padding="15rpx 20rpx"
          borderIndent="0 12rpx 0 20rpx"
          @click="showDatetimePickerFn('nextFollowupDt')"
        >
          <view class="op-flex op-flex-end" @click="showDatetimePickerFn('nextFollowupDt')">
            <text :class="[params.nextFollowupDt ? 'op-color-333' : 'op-color-999']">
              {{ $u.timeFormat(params.nextFollowupDt, 'yyyy-mm-dd') || '请选择下次跟进时间' }}
            </text>
          </view>
        </sl-cell>
        <!--  <sl-cell title="跟进内容" titleSize="30rpx" titleWidth="160rpx" padding="15rpx 20rpx" :border="false"></sl-cell> -->
        <view class="op-flex op-flex-wrap" style="padding: 15rpx 22rpx">
          <view class="title">跟进内容</view>
          <view class="input-box op-p-y-lg">
            <u-textarea
              v-model="params.record"
              :focus="remarkFocus"
              height="279rpx"
              maxlength="500"
              placeholder="请输入跟进内容"
              border="none"
              placeholderStyle="font-size:26rpx"
            ></u-textarea>
          </view>
          <u-line class="line" />
        </view>
        <view class="op-flex-wrap" style="padding: 15rpx 22rpx; display: flex; justify-content: space-between">
          <view class="title" style="margin-top: 6rpx">语音备注</view>
          <sl-recorder ref="Recorder" :multiple="true" v-model="audioAttachments"></sl-recorder>
          <u-line class="line" />
        </view>
        <view class="op-flex op-flex-wrap" style="padding: 15rpx 22rpx">
          <view class="title">上传附件</view>
          <view class="input-box op-p-y-lg">
            <sl-upload v-model="params.attachments"></sl-upload>
          </view>
          <u-line class="line" />
        </view>
        <view class="opacity08" style="height: 50px; margin-top: 5px">
          <u-button text="提交" shape="circle" color="#4378ff" @click="submit"></u-button>
        </view>
        <root-portal>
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
          <u-picker
            :show="showPicker"
            :columns="[pickerList]"
            :closeOnClickOverlay="true"
            keyName="label"
            @confirm="pickerConfirm"
            @cancel="showPicker = false"
            @close="showPicker = false"
            :immediateChange="true"
          ></u-picker>
        </root-portal>
      </view>

      <!-- 跟进历史 -->
      <view class="op-card" style="padding: 2px; margin-top: 10px; margin-bottom: 20px">
        <view class="op-flex op-flex-wrap" style="padding: 18px 22px">
          <view class="title">跟进历史</view>
        </view>
        <view class="interactTrail-tabs op-flex op-p-y-base op-p-x-lg">
          <view
            v-for="(item, index) in actionTypeList"
            :key="item.actionType"
            @click="tabsChange(index)"
            :op-collect-id="`app_serviceNo_${item.actionType.toLocaleLowerCase()}`"
            :class="['item', item.actionType === params.actionType && 'active']"
          >
            {{ item.title }}
          </view>
        </view>
        <!-- 跟进记录 -->
        <FollowupRecords
          class="op-bg-color op_padding_top03"
          followupType="report"
          ref="followupRecords"
          :dataList="dataList"
          :actionTypeList="actionTypeList"
          :actionTypeId="actionTypeId"
        />
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { mapActions } from 'vuex'
import FollowupRecords from './components/FollowupRecords'
import { AUDIO_SUFFIX, IMAGE_SUFFIX } from '@/utils/_var'

export default {
  components: { FollowupRecords },
  props: {
    operatorOrgNo: {
      type: String,
      default: ''
    },
    operatorOrgId: {
      type: String,
      default: ''
    },
    activityId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      // 是否正在加载
      loading: false,
      serviceId: '',
      showPicker: false,
      showDatetimePicker: false,
      pickerKey: 'nextFollowupDt',
      pickerList: [],
      isSubmitNow: false,
      audioAttachments: [],
      actionTypeId: 0,
      actionTypeList: [
        { title: '导购跟进', actionType: 'service', api: 'getServiceFollowup', list: [] },
        { title: '业务员跟进', actionType: 'sales', api: 'getServiceFollowup', list: [] },
        { title: '商场客服跟进', actionType: 'business', api: 'getBusinessFollowup', list: [] }
      ],
      paramsName: {
        followupMode: ''
      },
      params: {
        id: '',
        businessIds: [], // 业务ids
        attachments: [], // 上传的图片、语音备注
        followupMode: '', // 跟进类型
        arriveDt: new Date().getTime(), // 进店时间
        record: '', // 跟进内容
        nextFollowupDt: new Date().getTime() + 7 * 24 * 60 * 60 * 1000, // 下次跟进时间
        type: 'service'
      },
      // 字段对应字典列表
      dicKey: {
        followupMode: 'ROOT_MTDS_followup_mode'
      },
      dicObj: {
        ROOT_MTDS_followup_mode: [] // 跟进类型
      },
      serviceNoInfo: null // 服务号信息
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    dataList() {
      return this.actionTypeList[this.actionTypeId].list
    }
  },
  watch: {
    ...mapGetters([]),
    operatorNo() {
      this.orgNo = this.operatorOrgNo || ''
      if (this.orgNo) {
        this.search()
      }
    }
  },
  created() {
    this.orgNo = this.operatorOrgNo || ''
    if (this.orgNo) {
      this.search()
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    async tabsChange(index) {
      this.actionTypeId = index
      this.params.actionType = this.actionTypeList[index].actionType
      const api = this.actionTypeList[index].api
      setTimeout(async () => {
        await this[api]()
        this.$refs.followupRecords.init()
      }, 200)
    },
    async getServiceFollowup() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      try {
        const { status, data, message } = await this.$http('customer/getServiceFollowup', {
          serviceId: this.serviceId,
          businessId: this.serviceId,
          includePotentialCustomer: true
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '跟进列表获取失败')
          return
        }
        this.actionTypeList[0].list = data.serviceFollowupList.map((x) => ({
          ...x,
          attachments: x.attachments.filter((a) => IMAGE_SUFFIX.includes(a.suffix.toUpperCase())),
          audioAttachments: x.attachments.filter((a) => AUDIO_SUFFIX.includes(a.suffix.toUpperCase())),
          toggle: false
        }))
        this.actionTypeList[1].list = data.reportFollowupList.map((x) => ({
          ...x,
          attachments: x.attachments.filter((a) => IMAGE_SUFFIX.includes(a.suffix.toUpperCase())),
          audioAttachments: x.attachments.filter((a) => AUDIO_SUFFIX.includes(a.suffix.toUpperCase())),
          toggle: false
        }))
      } catch (error) {
        throw new Error(error)
      }
    },
    async getBusinessFollowup() {
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      try {
        const { status, data, message } = await this.$http('customer/getBusinessFollowup', {
          serviceId: this.serviceId
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '跟进列表获取失败')
          return
        }
        this.actionTypeList[2].list = data.map((x) => ({
          ...x,
          attachments: x.attachments.filter((a) => IMAGE_SUFFIX.includes(a.suffix.toUpperCase())),
          audioAttachments: x.attachments.filter((a) => AUDIO_SUFFIX.includes(a.suffix.toUpperCase())),
          toggle: false
        }))
      } catch (error) {
        throw new Error(error)
      }
    },
    resetParams() {
      this.params = {
        id: '',
        businessIds: [this.serviceId], // 业务ids
        attachments: [], // 上传的图片、语音备注
        followupMode: '', // 跟进类型
        arriveDt: new Date().getTime(), // 进店时间
        record: '', // 跟进内容
        nextFollowupDt: new Date().getTime() + 7 * 24 * 60 * 60 * 1000, // 下次跟进时间
        type: 'service'
      }
    },

    pickerConfirm(e) {
      this.params[this.pickerKey] = e.value.length && e.value[0]['value']
      this.paramsName[this.pickerKey] = e.value.length && e.value[0]['label']
      this.showPicker = false
      this.showDatetimePicker = false
    },
    dateTimeConfirm({ value }) {
      this.params.nextFollowupDt = new Date(`${this.$u.timeFormat(value, 'yyyy/mm/dd')}`).valueOf()
      this.showDatetimePicker = false
    },

    showDatetimePickerFn(type) {
      this.pickerKey = type
      this.$nextTick(() => {
        this.showDatetimePicker = true
      })
      this.$forceUpdate()
    },
    showPickerFn(key) {
      this.pickerList = this.dicObj[this.dicKey[key]]
      this.pickerKey = key
      this.showPicker = true
    },

    async submit() {
      if (this.isSubmitNow) {
        return
      }
      if (!this.params.followupMode) {
        this.$Toast('请选择跟进类型')
        return
      } else if (this.params.followupMode === 'followup_mode_jd' && this.params.arriveDt > this.params.nextFollowupDt) {
        this.$Toast('下次跟进时间应在进店时间之后')
        return false
      }
      if (this.audioAttachments && this.audioAttachments.length) {
        this.params.attachments = this.params.attachments.concat(this.audioAttachments)
      }
      this.isSubmitNow = true
      const { status, message } = await this.$http('customer/saveServiceFollowup', this.params)
      if (status) {
        this.$Toast('跟进添加成功')
        this.resetParams()
        setTimeout(() => {
          uni.navigateBack()
        }, 999)
      } else {
        this.loading = 'error'
        this.$Toast(message, '跟进添加失败')
        return
      }
    },
    async initStart() {
      if (this.loading) {
        return
      }

      this.loading = true
      this.$nextTick(async () => {
        this.$refs.followupRecords.init()
      })
    }
  },

  async onLoad(query) {
    await this.tabsChange(0)
    this.serviceId = query.serviceId
    this.params.businessIds = this.serviceId
    const dictTypeList = Object.keys(this.dicObj)
    const resData = await this.selectDictMapByCon({
      dictTypeList,
      restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
    })
    dictTypeList.forEach((item) => {
      this.dicObj[item] = resData[item]
    })
    await this.initStart()
  }
}
</script>

<style scoped lang="scss">
.interactTrail-tabs {
  .item {
    flex: 1;
    color: #333;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 28rpx;
    text-align: center;
    border-radius: 40rpx;
    background: #eaecf1;
    &.active {
      color: #fff;
      background: #4378ff;
    }
    & + .item {
      margin-left: $uni-spacing-row-lg;
    }
  }
}
.title {
  font-size: 15px;
  font-weight: 400;
  color: #333;
}
.input-box {
  width: 100%;
}
.opacity08 {
  opacity: 0.8;
}
.op-card-group {
  border-bottom: 1rpx solid #f5f5f5;
  padding: 0.6em 0;
  display: flex;
  flex-wrap: wrap;
  // justify-content: center;
  align-items: center;
  &.op_justify_start {
    -webkit-justify-content: flex-start;
    justify-content: flex-start;
  }
  &.reveal {
    display: block;
    padding: 0;
    border-bottom: none;
    .label {
      display: inline-block;
      font-size: 20rpx;
      margin-right: 20rpx;
    }
    .content {
      display: inline-block;
      text-align: left;
      font-size: 20rpx;
    }
  }
  .label {
    flex: 1;
    text-align: left;
    font-size: 28rpx;
    &.text-right {
      text-align: right;
    }
  }
  .label2 {
    flex: 2;
    text-align: left;
    font-size: 28rpx;
  }
  .content {
    flex: 2;
    text-align: right;
    .value {
      font-size: 28rpx;
      font-weight: 400;
      color: #606266;
    }
    .u-checkbox-group,
    .u-radio-group {
      display: block !important;
    }
  }
  .content2 {
    flex: 1;
    text-align: right;
    .value {
      font-size: 28rpx;
      font-weight: 400;
      color: #606266;
    }
    .u-checkbox-group,
    .u-radio-group {
      display: block !important;
    }
  }
  .select-btn {
    width: 60rpx;
    margin-left: 10rpx;
    font-size: 28rpx;
    color: #ff8b15;
  }
  .select-btn2 {
    margin-left: 10rpx;
    font-size: 28rpx;
    color: #606266;
  }
  .clear-btn {
    font-size: 28rpx;
    color: red;
    margin-left: 10rpx;
  }
  .op-unit-type {
    width: 90%;
    border-bottom: 1rpx solid #dcdfe6 !important;
    margin-right: 10rpx;
    position: relative;
    &::after {
      position: absolute;
      right: 0;
      color: #888888;
    }
    &.houseSpaceS::after {
      content: '室';
    }
    &.houseSpaceW::after {
      content: '卫';
    }
    &.houseSpaceT::after {
      content: '厅';
    }
  }
}
</style>
