<template>
  <ul class="op_col_12 list_box" v-if="imgNoCdn">
    <li class="op_col_12 op-bg-fff list_class li_margin_bottom" v-for="(item, index) in recommendList" :key="index">
      <view class="op_col_12 op_flex li_margin_bottom" @tap="jumpToInfo(item)">
        <view class="op_position_absolute new_img" v-if="item.status === 1">
          <image :src="imgNoCdn + 'miniprogram/userCenter/member-v2/recommend/new.png'" />
        </view>
        <view class="op_flex1"></view>
        <view class="op_flex common_title color1">{{ item.referStatusName || '暂无' }}</view>
      </view>
      <view class="op_col_12 op_flex li_margin_bottom" @tap="jumpToInfo(item)">
        <view class="op_flex1 name_box">
          <view class="name_bg"></view>
          <view class="op_position_absolute op_top_left0">
            <view class="name_title">{{ item.name }}</view>
          </view>
        </view>
        <view class="op_flex op_flex_center">
          <image class="phone_img" :src="imgNoCdn + 'miniprogram/userCenter/member-v2/recommend/phone.png'" />

          <view class="phone_title">{{ item.tel }}</view>
        </view>
      </view>

      <view class="op_col_12 op_flex li_margin_bottom" @tap="openLocation(item)">
        <i class="op_flex op_flex_center iconfont icon-a-ziyuan6 op-color-ccc"></i>
        <view class="op_flex1 address_title common_title op-color-666">{{ item.address || '暂无' }}</view>
        <view class="op_flex op_flex_center">
          <image class="house_img op-color-ccc" :src="imgNoCdn + 'miniprogram/userCenter/member-v2/recommend/house.png'" />
          <view class="common_title op-color-666">{{ item.communityName || '暂无' }}</view>
        </view>
      </view>

      <view class="op_col_12 op_flex li_margin_bottom" @tap="jumpToInfo(item)">
        <view class="op_flex1 common_title op-color-666">报备时间：{{ item.createDtShow }}</view>
        <view class="op_flex op_flex_center">
          <view class="tag">
            <view class="title">{{ item.sourceChannelName || '暂无' }}</view>
          </view>
        </view>
      </view>

      <view class="op_col_12 op_flex li_margin_bottom" @tap="jumpToInfo(item)">
        <view class="op_flex1 common_title op-color-666">分享人：{{ item.sharer || '暂无' }}</view>
        <view class="op_flex common_title op-color-666">推荐人：{{ item.referrer || '暂无' }}</view>
      </view>

      <view class="op_col_12 op_flex li_margin_bottom" @tap="jumpToInfo(item)">
        <view class="op_flex1 common_title op-color-666">当前处理人：{{ item.processor || '暂无' }}</view>
        <view class="op_flex common_title op-color-666">当前处理门店：{{ item.shopName || '暂无' }}</view>
      </view>
      <view class="op_col_12 op_flex" v-if="item.status === 1 && item.referStatus > 0">
        <view class="op_flex1"></view>
        <view class="op_flex op_flex_center allocate_button" @tap="selectMember(item)">
          <view class="title">分配报备</view>
        </view>
      </view>
    </li>
  </ul>
</template>

<script>
import CommonMixin from '../../static/mixins/CommonMixin'
export default {
  name: 'RecommendList',
  components: {},
  mixins: [CommonMixin],
  props: {
    recommendList: {
      type: Array,
      default() {
        return []
      }
    }
  },
  computed: {},
  methods: {
    jumpToInfo(item) {
      if (!item.serviceId && !item.customerId) {
        return
      }
      this.$jumpTo({
        name: 'customer-info',
        params: {
          customerId: item.customerId,
          serviceId: item.serviceId,
          serviceType: 'shop'
        }
      })
    },
    selectMember(item) {
      this.$jumpTo({
        name: 'recommend-selectMember',
        params: {
          ids: item?.id || ''
        }
      })
    }
  }
}
</script>

<style lang="scss">
@import '../../scss/iconfont.css';
@import '../../scss/base_reset.css';
@import '../../scss/op_flex.scss';
@import '../../scss/op_base.scss';

.list_box {
  padding: 16rpx 24rpx;
  .list_class {
    padding: 24rpx;
    border-radius: 12rpx;
  }
  .li_margin_bottom {
    margin-bottom: 16rpx;
  }
}
.common_title {
  font-size: 24rpx;
  font-family: PingFangSC-Regular, PingFang SC;
  font-weight: 400;
  line-height: 33rpx;
}
.color1 {
  color: #ff7f26;
}

.new_img {
  top: -24rpx;
  left: -24rpx;
  image {
    width: 71.4rpx;
    height: 71.4rpx;
  }
}

.name_box {
  height: 50rpx;
  .name_bg {
    width: 189rpx;
    height: 22rpx;
    margin: 26rpx 0 2rpx 0;
    background: linear-gradient(90deg, #d0ddff 0%, #ffffff 100%);
    border-radius: 11rpx;
  }
  .name_title {
    font-size: 36rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 50rpx;
  }
}

.phone_img {
  width: 30rpx;
  height: 30rpx;
  margin-right: 16rpx;
}
.phone_title {
  font-size: 28rpx;
  font-family: PingFangSC-Semibold, PingFang SC;
  font-weight: 600;
  color: #333333;
  line-height: 40rpx;
}

.address_title {
  margin: 0 10rpx;
}
.house_img {
  width: 24rpx;
  height: 24rpx;
  margin-right: 5rpx;
}

.tag {
  background: #ffffff;
  max-width: 320rpx;
  height: 34rpx;
  border-radius: 17rpx;
  border: 1px solid #7183b4;
  padding: 0 17rpx;

  line-height: 34rpx;
  max-height: 34px;
  overflow: hidden;
  -webkit-line-clamp: 1;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-box-orient: vertical;

  .title {
    font-size: 22rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #7183b4;
    line-height: 30rpx;
  }
}

.allocate_button {
  width: 202rpx;
  height: 64rpx;
  background: #f6faff;
  border-radius: 32rpx;
  border: 1px solid #e5f0fd;
  .title {
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #4367ff;
    line-height: 37rpx;
  }
}
</style>
