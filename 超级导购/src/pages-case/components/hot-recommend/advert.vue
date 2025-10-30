<template>
  <view class="home_advertising-banner op-m-b-lg">
    <!-- 轮播模块 -->
    <view class="carouse-container">
      <view class="carouse-content">
        <u-swiper
          :list="advertisingBannerList"
          keyName="imagePath"
          :interval="3000"
          height="462rpx"
          imgMode="widthFix"
          indicator
          indicatorMode="dot"
          circular
          bgColor="transparent"
          indicatorActiveColor="#FFF"
          indicatorInactiveColor="#FFF"
          @click="handleClick"
          :indicatorStyle="{ bottom: '32rpx' }"
        ></u-swiper>
      </view>
    </view>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import env from '@/utils/env'

const homeCmsManage = {
  // 头部轮播素材
  carousel: {
    websiteIds: {
      SIT: 'ae27c6a0aa9144469333ccae22aeb409',
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      VER: 'e7dcd29c54994fd8b92c84f08dac20c8',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      SIT: '1583013129226559490',
      UAT: '1583013129226559490',
      VER: '1583013129226559490',
      // PRO: '1583414236272156673',
      // TODO 演示用临时的
      PRO: '1595022742305705986'
    }
  },
  // 案例模块广告轮播
  advertisingBanner: {
    websiteIds: {
      SIT: 'ae27c6a0aa9144469333ccae22aeb409',
      UAT: 'ae27c6a0aa9144469333ccae22aeb409',
      VER: 'e7dcd29c54994fd8b92c84f08dac20c8',
      PRO: '4e39046d294e49ca80ff77a542c93de5'
    },
    categoryIds: {
      SIT: '1593424311259299842',
      UAT: '1593424311259299842',
      VER: '1593424311259299842',
      PRO: '1595024157560483841'
    }
  }
}

export default {
  props: {
    handleJumpTo: {
      type: Function,
      default: () => {}
    },
    advertisingBannerList: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {}
  },
  methods: {
    // 获取首页轮播数据
    async getCmsInfoPage() {
      try {
        // CMS环境配置
        const websiteIds = homeCmsManage.advertisingBanner.websiteIds
        const categoryIds = homeCmsManage.advertisingBanner.categoryIds
        const params = {
          infoType: 'info_article,info_vidio',
          pageNum: 1,
          pageSize: 20,
          searchKeyWords: '',
          categoryId: categoryIds[env.nodeEnvType],
          websiteId: websiteIds[env.nodeEnvType],
          liveStatus: '',
          isAnd: '1',
          sidx: '',
          sord: '',
          status: 1
        }
        const { status, data } = await this.$http('home/getCmsInfoPage', params, { hasToast: false })
        if (!status || !(data?.records || []).length) {
          this.advertisingBannerList = [{ imagePath: handlePath('CMS/Public/790713771240280064.png', '1024') }]
          return
        }
        this.advertisingBannerList = (data?.records || []).map((item) => {
          return { ...item, imagePath: handlePath(item.picture, '1024') }
        })
      } catch (error) {
        console.error('getCmsInfoPage error', error)
      }
    },
    // 轮播跳转
    handleClick(index) {
      const data = this.advertisingBannerList[index]
      if (!data || !data.extendValue) {
        return
      }
      const extendValue = JSON.parse(data.extendValue)

      // 判断小程序跳转路径是否存在
      if (extendValue.toMpRoute) {
        this.handleJumpTo({ routePath: extendValue.toMpRoute, title: data.title || '文章' }, 'advertisingBanner')
        return
      }

      this.handleJumpTo(
        {
          isH5: true,
          routeName: extendValue.jumpHref,
          showHead: true,
          title: data.title || '文章'
        },
        'advertisingBanner'
      )
    }
  }
}
</script>
<style lang="scss" scoped>
.home_advertising-banner {
  .carouse {
    &-container {
      position: relative;
      height: 462rpx;
      border-radius: 12rpx;
      overflow: hidden;
      // background: linear-gradient(to left bottom, #f0f2f0, #000c40);
    }
  }
}
</style>
