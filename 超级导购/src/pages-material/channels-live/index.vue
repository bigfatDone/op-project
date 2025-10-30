<template>
  <view class="main_flex_column main_box">
    <div class="channels_live_bg">
      <!-- <i class="iconfont icon-video"></i>
      <i class="iconfont icon-sey-switch-b"></i> -->
    </div>

    <u-navbar
      :title="title"
      autoBack
      :fixed="true"
      :placeholder="true"
      bgColor="#ffffff00"
      :titleStyle="{ color: 'white' }"
      leftIconColor="white"
      @leftClick="leftClick"
    ></u-navbar>

    <view class="op-p-base channels_live_content" v-if="channelsLiveList.length" :style="{ height: customBarHeight }">
      <view
        class="channels_live_box op-bg-fff"
        :class="{ have_data: item.videos.length, no_data: !item.videos.length }"
        v-for="(item, index) in channelsLiveList"
        :key="index"
      >
        <view class="channels_live_list" hover-class="opacity08">
          <view class="main_flex head">
            <view class="avatarUrl">
              <image :src="item.avatarUrl + '?vtime=' + vtime" mode="widthFit" />
            </view>
            <view class="main_flex name">
              <u--text :text="item.name" :bold="true"></u--text>
              <i class="iconfont icon-shipinhao title_img"></i>
            </view>
            <view class="icon main_flex more_tips" @tap="openChannelsUserProfile(item)">
              更多
              <u-icon name="arrow-right"></u-icon>
            </view>
          </view>
          <view class="line">
            <u-line color="#EBEBEB"></u-line>
          </view>
          <!-- <u--text text="视频号名片" color="#999999" :size="13"></u--text> -->
        </view>
        <view class="relevant_box" v-if="item.videos.length">
          <!-- <view class="main_flex">
            <view class="op-p-r-sm">
              <u-icon name="play-circle-fill" color="#6CA9F9" :size="20"></u-icon>
            </view>
            <view class="">
              <u--text text="相关视频" color="#333333" :size="15" :bold="true"></u--text>
            </view>
            <view class="main_flex more_tips" @click="openChannelsUserProfile(item)">
              更多视频
              <u-icon name="arrow-right" :size="14"></u-icon>
            </view>
          </view> -->
          <view class="main_col_12">
            <view class="main_col_4 list_box" :class="'list_padding' + (index2 % 3)" v-for="(item2, index2) in item.videos" :key="index2">
              <img
                class="main_col_12 list_cover"
                :style="'height:' + posterHeight + 'px!important'"
                :src="item2.posterUrl + '?vtime=' + vtime"
              />
              <view
                class="list_cover_play"
                :style="'height:' + posterHeight + 'px!important'"
                hover-class="opacity08"
                @tap="openChannelsActivity(item, item2)"
              >
                <view class="icon_img" :style="'height:' + posterHeight + 'px!important'">
                  <i class="iconfont icon-shipin" />
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- <view class="main_flex1_column channels_live_list" hover-class="opacity08" @tap="openChannelsUserProfile(item)">
          <view class="main_flex head">
            <view class="main_flex avatarUrl">
              <image :src="item.avatarUrl + '?vtime=' + vtime" mode="widthFit" />
            </view>
            <view class="main_flex1 name">
              <span class="">{{ item.name }}</span>
              <img class="main_flex title_img" src="/static/common/channelsLive.png" />
            </view>
          </view>
          <view class="main_flex1 tips">视频号名片</view>
        </view> -->
        <!-- <view class="main_flex_column relevant_box" v-if="item.videos.length">
          <view class="main_flex1 relevant">
            相关视频
            <view class="main_flex more_tips">更多视频请点击视频号</view>
          </view>
          <view class="main_col_12">
            <view class="main_col_4 list_box" :class="'list_padding' + (index2 % 3)" v-for="(item2, index2) in item.videos" :key="index2">
              <img
                class="main_col_12 list_cover"
                :style="'height:' + posterHeight + 'px!important'"
                :src="item2.posterUrl + '?vtime=' + vtime"
              />
              <view
                class="list_cover_play"
                :style="'height:' + posterHeight + 'px!important'"
                hover-class="opacity08"
                @tap="openChannelsActivity(item, item2)"
              >
                <view class="icon_img" :style="'height:' + posterHeight + 'px!important'">
                  <i class="iconfont icon-shipin" />
                </view>
              </view>
            </view>
          </view>
        </view> -->
      </view>
    </view>
    <view class="main_col_12 loadmore_tips" :class="{ min_height100vh: !isLoadEnd || isLoadEnd === 3 }" v-else>
      <u-loadmore
        :status="loadMoreType[isLoadEnd]"
        :loading-text="loadMoreTxt[isLoadEnd]"
        :loadmore-text="loadMoreTxt[isLoadEnd]"
        :nomore-text="loadMoreTxt[isLoadEnd]"
      />
    </view>
  </view>
</template>

<script>
import { asyncRequest } from '@/services'
export default {
  data() {
    return {
      title: '',
      isLoadEnd: 0,
      loadMoreType: ['loading', 'loadmore', 'nomore', 'nomore'],
      loadMoreTxt: ['数据加载中..', '点击更多', '没有更多数据了', '这里没有数据哦'],
      channelsLiveList: [],
      posterWidth: 0,
      posterHeight: 0,
      vtime: new Date().valueOf(),
      customBarHeight: 'calc(100vh - 60px)'
    }
  },
  methods: {
    // 打开视频号主页
    openChannelsLive(type = '', { finderUserName, feedId }) {
      try {
        wx[type]({
          finderUserName,
          feedId,
          complete(res) {
            if (res?.errMsg.includes('cancel')) {
              console.log('cancel')
              return
            } else if (res?.errMsg.includes('fail')) {
              uni.showToast({
                title: `打开失败：${res?.errMsg}`,
                icon: 'none',
                duration: 3000
              })
              return
            }
            console.log('ok')
          }
        })
      } catch (error) {
        console.log(error)
        uni.showToast({
          title: '不支持非微信小程序',
          icon: 'none'
        })
      }
    },
    // 打开视频号
    openChannelsUserProfile({ refChannelId }) {
      this.openChannelsLive('openChannelsUserProfile', {
        finderUserName: refChannelId
      })
    },
    // 打开视频号的视频
    openChannelsActivity({ refChannelId }, { refVideoId }) {
      this.openChannelsLive('openChannelsActivity', {
        finderUserName: refChannelId,
        feedId: refVideoId
      })
    },
    async getList() {
      const responseData = await asyncRequest('customer/videochannel')
      const data = (responseData?.data?.status && responseData?.data?.data) || []
      this.channelsLiveList = data
      this.isLoadEnd = data.length ? 2 : 3
    },
    async initStart() {
      await this.getList()
      const query = uni.createSelectorQuery().in(this)
      query
        .select('.relevant_box')
        .boundingClientRect((data) => {
          this.posterWidth = (data.width - 2) / 3
          this.posterHeight = (this.posterWidth * 4) / 3
        })
        .exec()
    },
    leftClick() {
      this.$back()
    }
  },
  onLoad(query) {
    this.title = query?.title || '视频号专区'
  },
  onShow() {
    this.initStart()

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
  }
}
</script>

<style lang="scss" scoped>
body {
  margin: 0;
  padding: 0;
  border: 0;
  font-size: 1em;
}
*,
scroll-view,
view {
  box-sizing: border-box;
}
.opacity08 {
  opacity: 0.8;
}
.op_width_100 {
  width: 100%;
}
.op_height100 {
  height: 100vh;
}
.op_position_relative {
  position: relative;
}
.op_overflow_yscroll {
  overflow-y: scroll;
  -webkit-overflow-scrolling: touch !important;
}
.min_height100vh {
  min-height: 100vh;
}
.mobile_color {
  color: #4a90e2;
}
.wechat_color {
  color: #37b967;
}
.wxwork_color {
  color: #4477bc;
}

.padding_normal {
  padding: 0.25em 1.5em;
}
.button_normal {
  background: #eee;
  color: #333;
}
.button_active {
  background: #4378ff;
  color: #fff;
}
.select_button_normal {
  background: #efefef;
  color: #606266;
}
.select_button_active {
  background: #efefef;
  color: #4378ff;
}

.main_flex {
  position: relative;
  display: flex;
}
.main_flex_column {
  position: relative;
  display: flex;
  flex-direction: column;
}
.main_flex1 {
  position: relative;
  display: flex;
  flex: 1;
}
.main_flex1_column {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
}

// main_col_**(1~12) 与u-col类似
@for $i from 1 through 12 {
  $size: 100 / 12 * $i;

  .main_col_#{$i} {
    position: relative;
    display: inline-block;
    width: unquote($size + '%');
  }
}

.channels_live_bg {
  background: linear-gradient(360deg, #f1f3f5 0%, #46507c 100%);
  height: 60%;
  position: absolute;
  top: 0;
  width: 100%;
  z-index: 0;
  .iconfont {
    position: absolute;
    &.icon-video {
      background-image: linear-gradient(to bottom, #ffffff20 0%, #ffffff10 67%, #ffffff05 100%);
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;

      // color: #ffffff15;
      font-size: 204rpx;
      transform: rotate(14deg);
      right: 126rpx;
      top: 0;
    }
    &.icon-sey-switch-b {
      color: #ffffff15;
      left: -100rpx;
      top: 10rpx;
      font-size: 180rpx;
    }
  }
}
.channels_live_content {
  // height: calc(100vh - 88px);
  overflow: auto;
  position: relative;
  z-index: 1;
}
.main_box {
  background: #f5f5f5;
  min-height: 100vh;
  overflow-y: hidden;
}
.more_tips {
  font-size: 26rpx;
  color: #666666;
  margin-left: 20rpx;
  line-height: 44rpx;
  position: absolute;
  right: 0;
}
.have_data {
  padding: 20rpx 16rpx 0 16rpx;
}
.no_data {
  padding: 16rpx;
}
.channels_live_box {
  // background: linear-gradient(to top, #e4e9ff, #bcc9ff);
  border-radius: 8rpx;
  margin: 0 0 16rpx 0;
  overflow-y: hidden;
}
.channels_live_list {
  // background: #313b66;
  padding: 0 16rpx 16rpx 16rpx;
  border-radius: 16rpx;
  overflow-y: hidden;
  position: relative;
  &::before {
    content: '';
    position: absolute;
    width: 30rpx;
    height: 120rpx;
    background: linear-gradient(to bottom, #ffffff20, #ffffff00);
    transform: rotate(35deg);
    right: 36rpx;
    top: -34rpx;
  }
  &::after {
    content: '';
    position: absolute;
    width: 30rpx;
    height: 120rpx;
    background: linear-gradient(to bottom, #ffffff20, #ffffff00);
    transform: rotate(35deg);
    right: 96rpx;
    top: -34rpx;
  }
  .avatarUrl {
    border-radius: 80rpx;
    width: 80rpx;
    height: 80rpx;
    box-shadow: 0px 1px 4px 0px grey;
    image {
      border-radius: 80rpx;
      width: 80rpx;
      height: 80rpx;
      background-size: 100% 100%;
    }
  }
  .title_img {
    // margin: 24rpx 16rpx;

    margin: 0 16rpx;
    padding-top: 6rpx;
    color: #55ebcc;
    width: 32rpx;
    height: 32rpx;
    background-size: 100% 100%;
  }
  .name {
    padding: 0 0 0 16rpx;
    color: #333333;
    line-height: 72rpx;
  }
  .line {
    margin-top: 15rpx;
  }
  .icon {
    position: absolute;
    right: 0;
    top: 22rpx;
  }
  .tips {
    font-size: 0.256rpx;
    color: #999999;
  }
}
.relevant_box {
  overflow-y: hidden;
  .relevant {
    color: #333333;
    margin: 16rpx 0 0 0;
  }
  .list_box {
    border-radius: 8rpx;
    // margin: 16rpx 0 0 0;
    overflow-y: hidden;
    .list_cover {
      border-radius: 8rpx;
      height: 256rpx;
      background-size: 100% 100%;
      overflow-y: hidden;
    }
    .list_cover_play {
      position: absolute;
      z-index: 88;
      top: 0;
      left: 0;
      width: 100%;
      height: 256rpx;
      .icon_img {
        height: 256rpx;
        display: flex;
        justify-content: center;
        align-items: center;
        opacity: 0.6;
        i {
          font-size: 28px;
        }
      }
    }
  }
  .list_padding0 {
    padding-right: 5px;
  }
  .list_padding1 {
    padding: 0 2.5px;
  }
  .list_padding2 {
    padding-left: 5px;
  }

  .list_head {
    background: #ffffff;
    padding: 7rpx;
    justify-content: center;
    align-items: center;

    img {
      width: 32rpx;
      height: 32rpx;
      background-size: 100% 100%;
    }
    .name {
      margin: 0 0 0 7rpx;
      background: #ffffff;
      border-radius: 8rpx;
      color: #333;
    }
  }
}
.loadmore_tips {
  padding: 2em 0;
}
</style>
