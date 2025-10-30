<template>
  <view>
    <sl-collapse title="跟进轨迹" icon="jibengerenxinxi" iconColor="#fff" iconSize="24rpx" :showLine="true" @change="collapseChange">
      <template #title>
        <view style="display: flex; align-items: center">
          <view class="title">跟进轨迹</view>
          <view class="op-m-l-sm time-title" v-if="isShowTime">（{{ timeDay || 1 }}天内有更新）</view>
        </view>
      </template>
      <template #icon>
        <u-image width="40rpx" height="40rpx" mode="heightFix" :src="imgUrl"></u-image>
      </template>
      <template #content>
        <template v-if="showLine">
          <view class="settlement-info op-flex op-flex-column">
            <view class="process-panel" v-if="dataList && dataList.length > 0">
              <view v-for="(item, index) in dataList" :key="index" class="trail-item">
                <view class="item-card">
                  {{ item.createTime ? formatDate(item.createTime, 'yyyy-MM-dd HH:mm:ss') : '' }}
                </view>
                <view class="item-card">
                  <view class="item-title">跟进人</view>
                  <view>{{ item.creator }}</view>
                </view>
                <view class="item-card">
                  <view class="item-title">跟进方式</view>
                  <view>{{ getDictNameByValue('ROOT_MTDS_followup_mode', item.followupMode) }}</view>
                </view>
                <view class="item-card">
                  <view class="item-title">跟进内容</view>
                  <view>{{ item.record }}</view>
                </view>
              </view>
            </view>
            <view v-else class="flex flex-xy-center">
              <u-empty mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
            </view>
            <view class="op-text-right">
              <view class="add-btn" :class="{ 'disabled-btn': !serviceId }" @click="handleAddFollowTrail">
                <text class="cell-btn-text">添加跟进</text>
              </view>
            </view>
          </view>
        </template>
      </template>
    </sl-collapse>
    <u-popup :show="showPopup" mode="center" custom-style="border-radius:32rpx;" :closable="false">
      <view class="popup-center">
        <view class="title">添加跟进</view>
        <view>
          <view>跟进内容</view>
          <view class="content-textarea">
            <u-textarea v-model="progressContent" height="120" placeholder="请输入内容" :show-word-limit="false"></u-textarea>
          </view>
        </view>
        <view class="btn-box">
          <view style="margin-right: 40rpx; width: 200rpx">
            <u-button type="info" @click="closePopup">取消</u-button>
          </view>
          <view style="width: 200rpx">
            <u-button class="" type="primary" @click="confirmAddProgress">确认</u-button>
          </view>
        </view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { mapActions, mapGetters } from 'vuex'
import { formatDate, objectToQuery } from '@/utils/tools'
import { copyText } from '@/utils/uniapi'
import env from '@/utils/env'
import { Toast } from '@/utils/dialog'

export default {
  props: {
    serviceId: {
      type: String,
      required: true
    },
    customerId: {
      type: String,
      required: true
    }
  },
  computed: {
    ...mapGetters(['getDictNameByValue']),
    isShowTime: function () {
      const info = this.dataList[0] || {}
      return info.createTime && info.createTime >= Date.now() - 1000 * 60 * 60 * 24 * 3
    },
    timeDay: function () {
      const info = this.dataList[0] || {}
      return Math.ceil((Date.now() - (info.createTime || 0)) / 1000 / 60 / 60 / 24)
    }
  },
  data() {
    return {
      imgUrl: `${env.ossCdnUrl}/MTDS/broker/images/caozuoguiji.png`,
      showLine: false,
      dataList: [],
      loading: '',
      params: {
        actionType: 'FOLLOW',
        subjectType: 'SERVICE',
        businessCode: '',
        showInvalidBehavior: '',
        afterActionTime: '',
        beforeActionTime: '',
        pageNo: 1,
        pageSize: 3
      },
      total: 0,
      followupStatusOptions: [],
      showPopup: false,
      progressContent: '',
      disabledScroll: false
    }
  },
  watch: {
    // serviceId(newVal) {
    //   if (newVal) {
    //     this.fetchFollowTrailList()
    //   }
    // },
    disabledScroll(value) {
      wx.setPageStyle({
        style: {
          overflow: value ? 'hidden' : 'unset'
        }
      })
    }
  },
  mounted() {
    this.getCustomerDicts()
    this.fetchFollowTrailList()
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate: formatDate,
    collapseChange() {
      this.showLine = !this.showLine
    },
    async fetchFollowTrailList(pageNo = 1) {
      // if (!this.serviceId) {
      //   return
      // }
      const { status, data } = await this.$http('customer/followupTrackList', {
        queryServiceId: this.serviceId,
        queryCustomerId: this.customerId,
        businessId: this.serviceId
      })
      this.dataList = data || []
    },
    handleLoadMore() {
      this.fetchFollowTrailList(++this.params.pageNo)
    },
    handleCopy(content) {
      copyText({
        text: content,
        successTips: '复制成功'
      })
    },
    handleAddFollowTrail() {
      // if (!this.serviceId) {
      //   return
      // }
      this.showPopup = true
      this.disabledScroll = true
    },
    async getCustomerDicts() {
      // 客户状态字典数据
      await this.selectDictMapByCon({
        dictTypeList: ['ROOT_MTDS_followup_mode']
      })
    },
    closePopup() {
      this.showPopup = false
      this.disabledScroll = false
      this.progressContent = ''
    },
    async confirmAddProgress() {
      if (this.progressContent) {
        const { status, message } = await this.$http('customer/saveFollowupTrack', {
          businessId: this.customerId,
          followupMode: 'manual',
          record: this.progressContent,
          source: 0
        })
        if (status) {
          Toast('添加成功')
          this.closePopup()
          this.fetchFollowTrailList()
        } else {
          Toast(message || '添加失败')
        }
      } else {
        Toast('请填写内容')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
}
.time-title {
  font-size: 24rpx;
  color: orange;
}

.settlement-info {
  padding: 0 24rpx 25rpx 24rpx;
  .process-panel {
    font-size: 24rpx;
    line-height: 40rpx;

    /deep/ .u-steps-item__line--column {
      left: 16rpx !important;
      width: 6rpx !important;
      background: #efefef !important;
      border-radius: 4rpx !important;
    }

    .steps-icon {
      width: 16rpx;
      height: 16rpx;
      background: #e7e7e7;
      border: 5rpx solid #d1dcf8;
      border-radius: 50%;
    }

    .steps-active {
      background: #4378ff;
    }

    .step-content {
      .step-title {
        font-weight: 400;
        font-size: 28rpx;
        color: #333333;
        margin-bottom: 12rpx;
      }

      .step-desc {
        font-weight: 400;
        font-size: 24rpx;
        color: #999999;
        letter-spacing: 0;
      }
    }

    .content-desc {
      background: linear-gradient(270deg, #ffffff 0%, #efefef 100%);
      border-radius: 8rpx;
    }

    .score {
      font-size: 36rpx;
      font-weight: 400;
    }

    .loadmore-btn {
      padding: 20rpx 0;
      color: #999;
    }

    .disabled-btn {
      opacity: 0.5;
    }
  }

  .trail-item {
    padding: 20rpx 40rpx;
    border-radius: 8rpx;
    border: 1px solid #eee;
    margin: 20rpx;

    .item-card {
      display: flex;
      justify-content: space-between;
      font-size: 24rpx;
      padding: 10rpx 0;

      .item-title {
        flex-shrink: 0;
        margin-right: 100rpx;
      }
    }
  }
  .add-btn {
    padding: 0 24rpx;
    height: 60rpx;
    line-height: 60rpx;
    background: #4378ff;
    border-radius: 8rpx;
    display: inline-block;

    .cell-btn-text {
      font-weight: 400;
      font-size: 28rpx;
      color: #ffffff;
      letter-spacing: 0;
      text-align: center;
    }
  }
}
.popup-center {
  width: 80vw;
  padding: 40rpx;
  padding-bottom: 0rpx;
  .title {
    text-align: center;
    font-weight: bold;
    padding-bottom: 20rpx;
  }
  .btn-box {
    display: flex;
    justify-content: center;
    padding-bottom: 40rpx;
  }
  .content-textarea {
    margin: 20rpx 0;
    border: 1px solid #999 !important;
  }
}
</style>
