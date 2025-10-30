<template>
  <!-- 基本信息 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <u-loadmore v-if="list.length === 0" status="loading" loading-text="努力加载中" bgColor="transparent" />
    <view class="card-panel op-p-x-lg op-p-y-sm" v-for="(card, index) in list" :key="card.title">
      <view class="head-panel op-flex-between op-flex-y-center">
        <div class="title-panel op-flex-y-center">
          <view class="icon-panel"></view>
          <text class="title">{{ card.title }}</text>
        </div>

        <div class="collapse-panel op-flex-y-center" @click="cardToggle(index)">
          <text>{{ card.toggle ? '收起' : '展开' }}</text>
          <u-icon :name="card.toggle ? 'arrow-up' : 'arrow-down'" color="#93A4D0" size="18rpx"></u-icon>
        </div>
      </view>
      <div class="content-panel">
        <view
          v-show="(!cell.isHide || card.toggle) && !(cell.isEmptyHide && !cell.value)"
          class="cell"
          v-for="cell in card.list"
          :key="cell.key"
        >
          <view v-if="cell.type === 'line'" class="line"></view>
          <view v-else class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap" :style="{ width: cell.label.length * 28 + 'rpx' }">
              {{ cell.label }}
            </view>
            <view class="content op-flex-1">
              <view
                v-if="cell.type === 'time'"
                @longpress="$copyText(cell.value ? formatDate(cell.value, 'yyyy-MM-dd HH:mm:ss') : '无', cell.label)"
              >
                {{ cell.value ? formatDate(cell.value, 'yyyy-MM-dd HH:mm:ss') : '无' }}
              </view>
              <view
                v-else-if="cell.type === 'date'"
                @longpress="$copyText(cell.value ? formatDate(cell.value, 'yyyy-MM-dd') : '无', cell.label)"
              >
                {{ cell.value ? formatDate(cell.value, 'yyyy-MM-dd') : '无' }}
              </view>
              <view v-else-if="cell.type === 'audio'">
                <text v-if="!cell.value || !cell.value.length">无</text>
                <sl-recorder v-else :disabled="true" :value="cell.value"></sl-recorder>
              </view>
              <view v-else-if="cell.type === 'attachments'">
                <text v-if="!cell.value || !cell.value.length">无</text>
                <sl-upload v-else :disabled="true" :deletable="false" :value="cell.value" />
              </view>
              <view v-else-if="cell.type === 'serviceOrder'">
                <text v-if="!cell.value">无</text>
                <div class="op-flex-y-center op-flex-end">
                  <view>服务单</view>
                  <view class="op-brand" :class="['op-' + cell.value.brand]"></view>
                  <view class="op-category" :class="['op-' + cell.value.category]"></view>
                  <!-- <view>{{ cell.value.no }}</view> -->
                </div>
              </view>
              <view v-else @longpress="$copyText(cell.value || '无', cell.label)">{{ cell.value || '无' }}</view>
            </view>
          </view>
        </view>
      </div>
    </view>
    <view style="height: 20rpx"></view>
  </scroll-view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { formatDate } from '@/utils/tools'
const sex = {
  sex_male: '男',
  MALE: '男',
  sex_female: '女',
  FEMALE: '女'
}
export default {
  data() {
    return {
      list: []
    }
  },
  computed: {
    // ...mapGetters(['userInfo', 'systemInfo'])
    ...mapGetters(['getDictCodeName', 'reportInfo']),
    // 报备信息
    detail() {
      return (this.reportInfo && this.reportInfo.reportInfo) || {}
    },
    sourceChannelTxt() {
      const sourceChannel = this.detail ? this.detail.sourceChannel : ''
      const list = sourceChannel.split('') || []
      const txt = []
      if (list.length) {
        for (let i = 3; i < list.length; i += 3) {
          const t = this.getDictCodeName('ROOT_MTDS_source_channel', `ROOT_MTDS_source_channel_${list[i]}${list[i + 1]}${list[i + 2]}`)
          // console.log('sourceChannel', t)
          txt.push(t)
        }
      }
      return txt
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    cardToggle(index) {
      this.list[index].toggle = !this.list[index].toggle
    },
    setBaseInfo() {
      /* 展示列表 */
      this.list.push({
        title: '基本个人信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '年龄', value: this.detail.customerAge },
          {
            key: '',
            label: '性别',
            value: (this.detail.customerSex && sex[this.detail.customerSex]) || '未知'
          },
          {
            key: '',
            label: '其他联系方式',
            value: this.detail.customerOtherContact || '无',
            isHide: true
          },
          {
            key: '',
            label: '微信昵称',
            value: this.detail.customerWeixin || '无',
            isHide: true
          },
          {
            key: '',
            label: 'QQ',
            value: this.detail.customerQq || '无',
            isHide: true
          },
          {
            key: '',
            label: '职业',
            value: this.getDictCodeName('profession', `ROOT_MTDS_profession${this.detail.customerProfessional}`) || '未知',
            isHide: true
          },
          {
            key: '',
            label: '备注',
            value: this.detail.remark || '未知',
            isHide: true
          }
        ]
      })
      this.list.push({
        title: '建档信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '创建时间', value: this.detail.createDt, type: 'time' },
          {
            key: '',
            label: '客户来源',
            value: this.detail.customerSourceText
          },
          {
            key: '',
            label: '业务员',
            value: `${this.detail.reportUserName || this.detail.reportUserName || '未知导购'}[${this.detail.shopName || '未知门店'}]`
          },
          {
            key: '',
            label: '报备时间',
            value: this.detail && this.detail.reportDt,
            type: 'time'
          },
          {
            key: '',
            label: '渠道来源',
            value: this.sourceChannelTxt,
            isHide: true,
            isEmptyHide: true
          },
          {
            key: '',
            label: '第三方推荐人',
            value: this.detail.thirdRefererName || '无',
            isHide: true,
            isEmptyHide: true
          },
          {
            key: '',
            label: '第三方公司',
            value: this.detail.thirdCompanyName || '无',
            isHide: true,
            isEmptyHide: true
          },
          {
            key: '',
            label: '老介新推荐人',
            value: this.detail.introduceCustomerName || '无',
            isHide: true,
            isEmptyHide: true
          }
        ]
      })
      this.list.push({
        title: '房屋信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '户型', value: this.detail.houseType || '未知' },
          {
            key: '',
            label: '房屋状态',
            value: this.getDictCodeName('home_status', `ROOT_MTDS_home_status_${this.detail.houseStatus}`) || '未知',
            isHide: true,
            isEmptyHide: true
          },
          {
            key: '',
            label: '是否交房',
            value: this.getDictCodeName('house_delivered', `ROOT_MTDS_house_delivered_${this.detail.hasDelivered}`) || '未知',
            isHide: true,
            isEmptyHide: true
          }
        ]
      })
      this.list.push({
        title: '附件',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          {
            key: '',
            label: '',
            value: this.detail.attachments,
            type: 'attachments'
          }
        ]
      })
    },

    async init() {
      this.list = []
      this.setBaseInfo()

      // 格式化key
      this.list.forEach((block) => {
        block.list.forEach((item) => {
          if (!item.key) {
            item.key = item.label
          }
        })
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.card-panel {
  position: relative;

  & + .card-panel::before {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 0;
    top: 0;
    height: 1rpx;
    background-color: #edeff5;
  }

  .title-panel {
    height: 74rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 74rpx;
  }
  .collapse-panel {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #93a4d0;
    line-height: 48rpx;
  }
  .cell {
    padding: 7rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
  .line {
    height: 1rpx;
    background-color: #edeff5;
  }
}
</style>
