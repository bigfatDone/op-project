<template>
  <!-- 基本信息 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <u-loadmore v-if="list.length === 0" status="loading" loading-text="努力加载中" bgColor="transparent" />
    <view class="card-panel op-p-x-lg op-p-y-sm" v-for="card in list" :key="card.title">
      <view class="head-panel op-flex-between op-flex-y-center">
        <div class="title-panel op-flex-y-center">
          <view class="icon-panel"></view>
          <text class="title">{{ card.title }}</text>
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
    ...mapGetters(['getDictCodeName', 'potentialCustomerInfo']),
    // 服务单关联的报备
    potentialInfo() {
      return (this.potentialCustomerInfo && this.potentialCustomerInfo.potentialInfo) || {}
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    setBaseInfo() {
      this.list.push({
        title: '基本信息',
        toggle: false, // false: 已收起, true: 已展开
        list: [
          { key: '', label: '昵称', value: this.potentialInfo.nickName },
          {
            key: '',
            label: '性别',
            value: (this.potentialInfo.sex && sex[this.potentialInfo.sex]) || '未知'
          },
          { key: '', label: '地址', value: this.potentialInfo.address }
        ]
      })
      const createListInfo = [
        { key: '', label: '创建时间', value: this.potentialInfo.createDt, type: 'time' },
        {
          key: '',
          label: '客户来源',
          value: this.potentialInfo.customerSourceText
        },
        {
          key: '',
          label: '导购',
          value: `${this.potentialInfo.salesman || this.potentialInfo.userName || '未知导购'}[${this.potentialInfo.shopName || '未知门店'}]`
        },
        {
          key: '',
          label: '渠道来源',
          value: this.potentialInfo.sourceChannelText || '未知'
        },
        {
          key: '',
          label: '客户意向品类',
          value: this.potentialInfo.brandCategoryList.length
            ? this.potentialInfo.brandCategoryList
                .map((item) => {
                  return item.brandName + '-' + item.categoryName
                })
                .join(' ')
            : '未知'
        }
      ]
      if (this.potentialInfo.sourceChannel === '140309546' && (this.potentialInfo.sharer || this.potentialInfo.sharerTel)) {
        createListInfo.push({
          key: '',
          label: '推荐人',
          value: (this.potentialInfo.sharer || '') + '  ' + (this.potentialInfo.sharerTel || '')
        })
      }
      this.list.push({
        title: '创建信息',
        toggle: false, // false: 已收起, true: 已展开
        list: createListInfo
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
