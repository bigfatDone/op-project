<template>
  <ul class="op_col_12 op_text_center poster_share_box" v-if="imgNoCdn">
    <li class="" :class="['op_col_' + colLength]" v-for="(item, index) in menuList" :key="index">
      <view class="op_col_12 op_flex_center">
        <view class="op_flex op-flex-column menu_tag" @tap="operateMenu(index)">
          <view class="op_flex1 op_flex_center menu_image">
            <image :src="imgNoCdn + shareDir + item.image"></image>
          </view>
          <view class="op_flex1 op_flex_center title">
            {{ item.title }}
          </view>
          <view class="op_flex1 op_flex_center title description" v-if="item.description">
            {{ item.description }}
          </view>
        </view>
      </view>
    </li>
  </ul>
</template>

<script>
import CommonMixin from '../static/mixins/CommonMixin'

export default {
  name: 'PosterShare',
  mixins: [CommonMixin],
  props: {
    menuList: {
      type: Array,
      default() {
        return []
      }
    },
    isLoadEnd: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      shareDir: 'miniprogram/userCenter/member-v2/recommend/poster_share/'
    }
  },
  computed: {
    colLength() {
      return 12 / this.menuList.length
    }
  },
  mounted() {},
  methods: {
    saveImage(item) {
      uni.saveImageToPhotosAlbum({
        filePath: item.url,
        complete: (res) => {
          uni.showModal({
            title: '温馨提示',
            content: `${item.title}${item?.description || ''}: 操作${res?.errMsg?.includes(':ok') ? '成功' : '失败'}`,
            showCancel: false,
            confirmText: '好的'
          })
        }
      })
    },
    async saveQrcode(item) {
      // 重新生成门店二维码
      const { path, query } = this.setMiniprogramShareData('shareShopId', false)
      const qrcodeUrl = await this.qrCodeCreate(path, query)
      if (qrcodeUrl) {
        const qrcodeImg = await this.getImage(this.imgNoCdn + qrcodeUrl)
        item.url = qrcodeImg.path
      }
      console.log('saveQrcode = ', item)
      this.saveImage(item)
    },
    savePoster(item) {
      console.log('savePoster = ', item)
      this.saveImage(item)
    },
    toShare(item) {
      console.log('toShare = ', item)
      wx.navigateToMiniProgram({
        appId: item.appId,
        path: item.url,
        extraData: {
          mtdsUserId: this.userInfo.id
        },
        envVersion: this.envVersion,
        success(res) {
          // 打开成功
        }
      })
    },
    operateMenu(index) {
      if (!this.isLoadEnd) {
        return
      }
      const targetFunction = this.menuList[index].type
      this[targetFunction](this.menuList[index])
    }
  }
}
</script>
<style lang="scss">
@import '../scss/iconfont.css';
@import '../scss/base_reset.css';
@import '../scss/op_flex.scss';
@import '../scss/op_base.scss';

.poster_share_box {
  min-height: 303rpx;
  background: #000000;
  // border-radius: 30px 30px 0px 0px;
  li {
    margin: 50rpx 0;
  }
}

.menu_tag {
  .menu_image {
    margin-bottom: 23rpx;
  }
  image {
    width: 100rpx;
    height: 100rpx;
    border-radius: 50rpx;
  }
  .title {
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #ffffff;
    line-height: 37rpx;
  }
  .description {
    margin-top: 5rpx;
  }
}
</style>
