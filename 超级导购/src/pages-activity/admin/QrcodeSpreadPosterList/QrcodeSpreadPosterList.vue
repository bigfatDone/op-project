<template>
  <div class="main">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <!-- <div class="banner" @click="getShareUrl">
      <sl-image-custom
        width="690rpx"
        height="184rpx"
        mode="widthFix"
        src="oppeinAI/32lovehome/promotionTools/brand/spreadPoster/banner.gif"
      ></sl-image-custom>
    </div> -->
    <view class="waterfall flex" :style="{ padding: '0' }">
      <view class="waterfall-left" id="left" :style="{ 'margin-right': offsetW + 'rpx', width: waterfallWidth }">
        <div class="image-box">
          <div v-for="(item, index) in leftList" :key="index">
            <img mode="widthFix" class="poster" :src="item.url" @click="createPoster(item.no)" />
            <div class="create-poster-btn">
              <CustomButton
                width="200rpx"
                height="54rpx"
                @onClick="createPoster(item.no)"
                radius="40rpx"
                background="linear-gradient(180deg, #FB7400,  #ED2B2A)"
                font-size="30rpx"
              >
                生成海报
              </CustomButton>
            </div>
          </div>
        </div>
      </view>
      <view class="waterfall-right" id="right" :style="{ width: waterfallWidth }">
        <div class="image-box">
          <div v-for="(item, index) in rightList" :key="index">
            <img mode="widthFix" class="poster" :src="item.url" @click="createPoster(item.no)" />
            <div class="create-poster-btn">
              <CustomButton
                width="200rpx"
                height="54rpx"
                @onClick="createPoster(item.no)"
                radius="40rpx"
                background="linear-gradient(180deg, #FB7400,  #ED2B2A)"
                font-size="30rpx"
              >
                生成海报
              </CustomButton>
            </div>
          </div>
        </div>
      </view>
    </view>
    <SpreadPoster
      @close="showPoster = false"
      :isLive="isLive"
      :qrCodeImg="qrCodeImg"
      :poster-list="dataList"
      ref="spreadPoster"
      v-if="showPoster"
      :copyText="copyText"
      :posterStyle="posterStyle"
      :backgroundColor="backgroundColor"
    ></SpreadPoster>
    <Debug></Debug>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import SpreadPoster from './components/SpreadPoster'
import CustomButton from '@/pages-activity/components/CustomButton.vue'
import { handlePath, btnCollector } from '@/utils/tools'
import { setPageTitle, getImageInfo } from '@/utils/uniapi'
import { Alert, Confirm } from '@/utils/dialog'
import env from '@/utils/env'
import { isOboli, sourceChannelGenerate, getQrCodeCreate, getUserInfo, isOboni } from '@/pages-activity/static/index'
import { OP_UC_MP_APPID, OP_OBOLI_MP_APPID, OP_OBONI_MP_APPID } from '@/utils/_var'

export default {
  name: 'QrcodeSpread',
  components: {
    SpreadPoster,
    CustomButton
  },
  data() {
    return {
      dataList: [],
      qrCodeImg: '',
      showPoster: false,
      copyText: '',
      originalCopyText: '',
      isLive: false,
      autoColor: false,
      posterStyle: 0,
      backgroundColor: 0,
      leftList: [],
      rightList: [],
      current: 0,
      timer: null,
      offsetW: 22
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityUser', 'activityInfo']),
    waterfallWidth() {
      return `calc(50% - ${this.offsetW / 2}rpx)`
    }
  },
  watch: {
    dataList(val) {
      // 数据追加，如果只是改变数据重新渲染，length长度一样，那么在这之前应该先调clear方法
      if (val.length > this.leftList.length + this.rightList.length) {
        this.pushQueue()
      } else if (!val.length) {
        this.clear()
      }
    }
  },
  methods: {
    setTitle() {
      if (this.isLive) {
        setPageTitle('直播海报')
        return
      }
      setPageTitle('推广海报')
    },
    count() {
      // 生成海报统计
      this.$http('activity/generatePoster', {
        userAccountId: this.activityUser.userActivityAccount.id
      })
    },
    async checkAvatar() {
      const avatarUrl = handlePath(this.activityUser.avatar)
      getImageInfo(avatarUrl).catch((e) => {
        Confirm({
          title: '温馨提示',
          content: '系统在获取您的头像时出现问题，将不能正常生成海报，请重新上传头像',
          confirmText: '前往上传',
          confirm: () => {
            this.$jumpTo({ name: 'calling-card' })
          }
        })
      })
    },
    async createPoster(no) {
      // if (!this.$promotionTools.isBrandAccount()) {
      //   return this.$Toast('当前账号不是B端账号')
      // }
      if (!this.activityInfo.status) {
        return this.$Toast('当前活动还未发布')
      }
      if (!this.qrCodeImg) {
        await this.createQrcode()
      }
      if (!this.qrCodeImg) {
        return this.$Toast('生成海报失败，请稍后再试')
      }
      this.showPoster = true
      this.$nextTick(() => {
        this.$refs.spreadPoster.createPoster(no)
        this.count()
      })
    },
    async getActivityUi() {
      const { status, data } = await this.$http('activity/getActivityUi', {
        activityId: this.activityInfo.id
      })
      if (!status || !data) {
        return
      }
      this.dataList = this.isLive ? data.activityPoster : data.posterTemplate
      this.posterStyle = this.isLive ? data.livePosterStyle : data.promotePosterStyle
      // 模版背景色
      this.backgroundColor = data.backgroundColor
      // this.autoColor = this.posterStyle === 0;
      this.dataList = this.dataList.map((item, index) => {
        return {
          url: handlePath(item.url),
          no: index + 1
        }
      })
      this.copyText = this.isLive ? data.livePosterMomentsCopy : data.promotePosterMomentsCopy
    },
    async createQrcode() {
      const params = await this.getShareParams()
      console.log('createQrcode', params)
      const isOboliRes = await isOboli()
      const isOboniRes = await isOboni()
      const appPath = isOboniRes ? 'pages-promo' : 'pages/promo'
      const shareUrl = this.isLive ? `${appPath}/live/index` : `${appPath}/home`
      let appId = OP_UC_MP_APPID
      if (isOboliRes) {
        appId = OP_OBOLI_MP_APPID
      }
      if (isOboniRes) {
        appId = OP_OBONI_MP_APPID
      }
      if (!params.aid || !params.sid) {
        this.showError()
        return
      }
      const { qrcodeUrl } = await getQrCodeCreate(shareUrl, params, {
        autoColor: this.autoColor,
        appid: appId
      })
      // if(err) return this.$tools.errToast(err);
      this.qrCodeImg = handlePath(qrcodeUrl)
    },
    async getShareParams() {
      const params = {
        sourceChannel: await sourceChannelGenerate(),
        mtdsUserId: this.userInfo?.id,
        title: this.activityInfo?.name,
        aid: this.activityInfo.id,
        sid: this.activityUser.userActivityAccount.id
      }
      return params
    },
    showError() {
      Alert('活动基础信息获取失败，无法生成海报，请尝试重新进入当前页面或小程序')
    },
    async getShareUrl() {
      const params = await this.getShareParams()
      if (!params.aid || !params.sid) {
        this.showError()
        return
      }
      let shortUrl = ''
      if (env.nodeEnvType === 'PRO') {
        const queryStr = this.$tools.joinQuery(params)
        const url = `pages/promotionTools/Index?${queryStr.slice(1)}`
        const { status, data, message } = await this.$http('activity/generateShortLink', {
          page_url: url,
          is_permanent: false
        })
        if (!status || !data) {
          return message && this.$Toast(message)
        }
        shortUrl = data
      } else {
        // uat小程序无法测试此功能，故写死
        shortUrl = '#小程序://欧派优惠宝/WDabc475vjc5xpE'
      }
      this.count()

      uni.setClipboardData({
        data: `${this.activityUser.nickName}邀您参与，点击${shortUrl}`,
        success: () => {
          Alert('您的专属链接复制成功，马上发送给好友或黏贴至朋友圈文案中吧～')
        }
      })
    },
    update() {
      // this.$refs.opWaterfallRef.update()
    },
    // 渲染队列
    pushQueue() {
      if (this.leftList.length + this.rightList.length >= this.dataList.length) {
        this.$emit('load', {
          total: this.current,
          leftList: this.leftList,
          rightList: this.rightList
        })
        return
      }
      this.timer && clearTimeout(this.timer)
      // 高度计算越精确 延时需要设置的值越高
      this.timer = setTimeout(() => {
        const query = uni.createSelectorQuery().in(this)
        query.select('#left').boundingClientRect()
        query.select('#right').boundingClientRect()
        query.exec((res) => {
          const leftHeight = res[0].height // 获取左边列表的高度
          const rightHeight = res[1].height // 获取右边列表的高度
          if (this.dataList.length) {
            leftHeight <= rightHeight ? this.leftList.push(this.dataList[this.current]) : this.rightList.push(this.dataList[this.current])
            this.current++
            this.pushQueue() // 执行下一个队列
          }
        })
      }, 100)
    },
    // 清除数据，用于重新渲染
    clear() {
      this.leftList = []
      this.rightList = []
      this.current = 0
      clearTimeout(this.timer)
    }
  },
  async onLoad(query) {
    this.isLive = !!query.isLive
    this.setTitle()
    if (!this.activityUser) {
      return Alert('用户信息读取错误', () => {
        this.$back()
      })
    }
    // this.checkAvatar()
    await this.getActivityUi()
    await this.createQrcode()
    uni.$on('CALLING_CARD_SAVED', () => {
      getUserInfo()
    })
  },
  onUnload() {
    uni.$off('CALLING_CARD_SAVED')
  }
}
</script>

<style scoped lang="scss">
.waterfall {
  &.flex {
    display: flex;
    width: 100%;
    height: auto;
    box-sizing: border-box;
  }
  &-left,
  &-right {
    flex: 1;
    height: max-content;
  }
}
.main {
  background: #f2f3f5;
  padding: 3rpx 20rpx;
  box-sizing: border-box;
  min-height: 100vh;
  .banner {
    margin: 20rpx 11rpx 10rpx;
  }
}
.image-box {
  padding: 11.5rpx 11rpx;
  > div {
    position: relative;
    margin-bottom: 23rpx;
  }
  .poster {
    width: 100%;
    border-radius: 12rpx;
  }
  .create-poster-btn {
    position: absolute;
    bottom: -23rpx;
    left: 50%;
    transform: translateX(-50%);
  }
}
</style>
