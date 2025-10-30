<template>
  <!-- 直播悬浮模块 -->
  <view class="pages-home__live-broadcast-module">
    <template v-for="(item, index) in liveList">
      <DragBall :left="startX" :top="startY(index)" :key="index">
        <view class="suspension-item op-flex-column op-flex-xy-center" @click="handleClick(item)">
          <image class="suspension-item-image" :src="handlePath(item.carouselPictures[0].url, 720)" mode="aspectFill"></image>
          <view class="suspension-item-text">
            <view class="suspension-item-text-roll" :data-text="item.name">{{ item.name }}</view>
            <view>{{ item.drag.moveY }}</view>
          </view>
        </view>
      </DragBall>
    </template>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { btnCollector, formatDate } from '@/utils/tools'

import env from '@/utils/env'
import DragBall from './drag-ball'

export default {
  components: {
    DragBall
  },
  props: {
    // 查询正在直播中的数据
    checkLivingData: {
      type: Function,
      default: () => {}
    },
    left: {
      type: Number,
      default: 0
    },
    top: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      trainingLiveInterval: null
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'trainingLiveList']),
    liveList() {
      return [...this.trainingLiveList].splice(0, 2)
    },
    // 登录用户所属营销线
    belongMarketClassifyList() {
      const belongMarketClassifyList = this?.userInfo?.belongMarketClassifyList || []
      return belongMarketClassifyList.reduce((prev, next) => {
        if (next?.belongMarketClassify && !prev.includes(next.belongMarketClassify)) {
          prev.push(next.belongMarketClassify)
        }
        return prev
      }, [])
    },
    startX() {
      if (this.left) {
        return this.left
      }
      const { windowWidth } = uni.getSystemInfoSync()
      // NOTE: 124=容器宽度100+到屏幕右边距离24
      return windowWidth - uni.upx2px(124)
    },
    startY(index) {
      const menuButton = uni.getMenuButtonBoundingClientRect()
      return (index) => {
        return uni.upx2px(150) * index + menuButton.bottom + 15 + this.top
      }
    }
  },
  methods: {
    handlePath,
    // 检测当前用户是否在某个营销线内
    checkBelongMarketClassify(belongMarketClassify) {
      // 集团非营销人员特殊标识 NO-BMC(集团非营销人员可见)
      if (this.isGroupNotMarketingLine && belongMarketClassify === 'NO-BMC') {
        return true
      }
      return this.belongMarketClassifyList.includes(belongMarketClassify)
    },

    // 查询是否预约当前直播
    async getTrainingLive() {
      const liveNotifyInfo = await this.checkLivingData()
      // 没有正在直播
      if (!liveNotifyInfo || JSON.stringify(liveNotifyInfo) === '{}') {
        return
      }
      const token = this.$storage.getItem(ACCESS_TOKEN)
      if (!token) {
        return
      }
      const { id, title: name, startPeriod, endPeriod, picture } = liveNotifyInfo

      const categoryIds = {
        SIT: '1646430751120687105',
        UAT: '1646430751120687105',
        VER: '1646430751120687105',
        PRO: '1645232704818339841'
      }
      const params = {
        id,
        categoryId: categoryIds[env.nodeEnvType],
        getSubCategory: false,
        liveStatus: 'living'
      }
      const { status, data } = await this.$http('business/currentUserExistLivingRange', params)
      if (!(status && data && (data.appointment || data.pushRange))) {
        return
      }

      const startTime = formatDate(startPeriod, 'yyyy-MM-dd HH:mm:ss')
      const endTime = formatDate(endPeriod, 'yyyy-MM-dd HH:mm:ss')
      // 直播培训数据改造 适配优惠宝活动
      const _liveNotifyInfo = [
        {
          id,
          name,
          type: 'CMS_LIVE_NOTIFY',
          startTime,
          endTime,
          carouselPictures: [{ url: picture }],
          liveShowConfig: { startTime, endTime },
          createDt: startTime,
          starterUserAccountId: null
        }
      ]
      this.$store.commit('setTrainingLiveList', _liveNotifyInfo)

      if (this.trainingLiveInterval) {
        clearInterval(this.trainingLiveInterval)
      }
      // 每隔五分钟加载一次
      this.trainingLiveInterval = setInterval(() => {
        this.getTrainingLive()
      }, 1000 * 60 * 5)
    },
    async handleClick(item) {
      // 培训直播跳转
      if (item?.type === 'CMS_LIVE_NOTIFY') {
        const { liveStatus, id } = await this.checkLivingData()
        if (liveStatus === 'living') {
          this.$jumpTo({
            name: 'live-training-room',
            params: {
              detailId: id
            }
          })
          return
        }
        this.trainingLiveList = []
        this.$jumpTo({ name: 'live-training-index' })
        return
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.pages-home__live-broadcast-module {
  position: absolute;
  right: $uni-spacing-row-lg;
  top: 0;
}
.suspension-item {
  width: 100rpx;
  height: 100rpx;
  border-radius: 100%;
  &::after {
    content: '';
    position: absolute;
    width: 110rpx;
    height: 110rpx;
    border: 3rpx solid #f65032;
    border-radius: 100%;
    transform: translateZ(0);
    backface-visibility: hidden;
    perspective: 1000;
    animation: border 1.2s linear infinite;
  }
  &::before {
    content: '';
    position: absolute;
    width: 110rpx;
    height: 110rpx;
    border: 5rpx solid #f65032;
    border-radius: 100%;
    transform: translateZ(0);
    backface-visibility: hidden;
    perspective: 1000;
    animation: breathe1 1.2s linear infinite;
  }
}
.suspension-item-image {
  width: 100%;
  height: 100%;
  border-radius: 100%;
  transform: translateZ(0);
  backface-visibility: hidden;
  perspective: 1000;
  animation: breathe2 1.2s linear infinite;
}
.suspension-item-text {
  position: absolute;
  width: 116rpx;
  bottom: -15rpx;
  left: -8rpx;
  right: 0;
  text-align: center;
  background-color: #f65032;
  border: 1rpx solid #fff;
  color: #fff;
  height: 30rpx;
  line-height: 30rpx;
  font-size: 21rpx;
  font-weight: 600;
  border-radius: 15rpx;
  z-index: 9;
  overflow: hidden;
}
.suspension-item-text-roll {
  display: inline-block;
  white-space: nowrap;
  animation: textRoll 6s linear infinite;
  &::after {
    content: attr(data-text);
    left: 100%;
    position: absolute;
    margin-left: 30rpx;
  }
}
@keyframes breathe1 {
  from {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
  to {
    opacity: 1;
  }
}
@keyframes breathe2 {
  from {
    transform: scale(1);
  }
  50% {
    transform: scale(0.95);
  }
  to {
    transform: scale(1);
  }
}
@keyframes border {
  from {
    width: 110rpx;
    height: 110rpx;
    opacity: 0.9;
  }
  to {
    width: 140rpx;
    height: 140rpx;
    opacity: 0;
  }
}
@keyframes textRoll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(calc(-100% - 40rpx));
  }
}
</style>
