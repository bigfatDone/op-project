<template>
  <div>
    <div class="main" v-if="detail">
      <div class="back" @click="goBack">
        <u-icon name="arrow-left" color="#ffffff" size="17"></u-icon>
      </div>
      <img class="banner" :src="handlePath(detail.posterPhoto)" mode="widthFix" />
      <div class="card-info">
        <div class="header">
          <div class="name">{{ detail.name }}</div>
          <div class="sell-data">
            已抢
            <span class="red-text">{{ getCardSales(detail) }}</span>
            件 仅剩
            <span class="red-text">{{ detail.cardStock }}</span>
            件
          </div>
        </div>
        <div v-if="detail.showBrandCategory" class="brand">
          <div class="label op-flex-y-center">
            <img class="diamond" :src="handlePath(imgList[0])" />
            <span>品牌品类</span>
          </div>
          <span>{{ detail.brandName }}-{{ detail.categoryName }}</span>
        </div>
        <div class="validity">
          <div class="label op-flex-y-center">
            <u-icon name="clock" color="#999999" size="30rpx"></u-icon>
            <span>有效期限</span>
          </div>
          <div class="value">
            {{ formatDate(detail.validStartDate, 'yyyy年M月d日') }} -
            {{ formatDate(detail.validEndDate, 'yyyy年M月d日') }}
            <!-- 活动期间，联系专属导购，咨询具体转单时间及门店地址。 -->
          </div>
        </div>
      </div>
      <div class="line" v-if="detail.detailText || (detail.detailImages && detail.detailImages.length) || detail.content">
        <div></div>
        <span>宝贝详情</span>
        <div></div>
      </div>
      <template v-if="detail.detailText || (detail.detailImages && detail.detailImages.length)">
        <div class="detailText" v-if="detail.detailText">{{ detail.detailText }}</div>
        <div class="detailImages" v-for="(item, index) in detail.detailImages" :key="index">
          <img :src="item" mode="widthFix" />
        </div>
      </template>
      <template v-else-if="detail.content">
        <div class="detail" v-html="detail.content"></div>
      </template>
      <div class="use-desc">
        <div class="use-desc_top">
          <sl-image-custom
            width="100%"
            height="205rpx"
            :setBgColor="false"
            :src="handlePath('/oppeinAI/32lovehome/promotionTools/user/use-desc-title.png')"
            mode="aspectFill"
          ></sl-image-custom>
        </div>
        <div class="use-desc_content">
          <div v-for="(item, index) in useDesc" :key="index" class="use-desc_content-item">
            <div class="step">Step{{ index + 1 }}</div>
            <div class="label">{{ item.name }}</div>
            <div class="text">
              {{ item.text }}
            </div>
          </div>
        </div>
      </div>
      <div class="btn-wrap">
        <CustomButton
          width="583rpx"
          height="90rpx"
          font-size="36rpx"
          margin="30rpx 83rpx 50rpx 83rpx"
          radius="45rpx"
          :background="isSignUp ? '#DCDDDF' : 'linear-gradient(0deg, #CE7F3C, #FDD0AA)'"
          @onClick="join"
        >
          {{ isSignUp ? '已参与' : '参与活动' }}
        </CustomButton>
      </div>
    </div>
    <sl-loading v-else v-model="loading" scale="0.6"></sl-loading>
  </div>
</template>

<script>
import { handlePathV2, formatDate } from '@/utils/tools'
import CustomButton from '../components/CustomButton'
import { mapGetters } from 'vuex'
import { getUserInfo, getActivityAndUserInfo, businessUserSignup } from '@/pages-activity/static/index'
export default {
  name: 'SellCardDetail',
  components: {
    CustomButton
  },
  data() {
    return {
      query: {},
      detail: null,
      imgList: ['oppeinAI/32lovehome/promotionTools/user/diamond.png'],
      useDesc: [
        {
          name: '购卡',
          text: '本卡仅限活动期间线上购买有效'
        },
        {
          name: '查看',
          text: '成功购买后，进入“我的”查看购卡订单'
        },
        {
          name: '使用',
          text: '联系专属导购，沟通具体需求进店转单'
        }
      ],
      loading: true
    }
  },
  async onLoad(query) {
    this.query = query
    await getUserInfo()
    await getActivityAndUserInfo(query.aid)
    this.getDetail(query)
  },
  computed: {
    ...mapGetters(['activityInfo', 'activityUser']),
    isSignUp() {
      return !!this.activityUser?.activitySignupInfo?.length
    }
  },
  methods: {
    formatDate,
    handlePath(path, process = 720, ossIsPro = false) {
      return handlePathV2({
        path,
        process,
        ossIsPro,
        ossIsCdn: true
      })
    },
    async getDetail(query) {
      this.loading = true
      const { status, data, message } = await this.$http('activity/product/getActivityCardInfo', {
        activityId: query.aid,
        activityCardId: query.id,
        userAccountId: ''
      })
      this.loading = false
      if (!status) {
        this.$Toast(message)
        return
      }
      this.detail = data
      if (this.detail.detailImages) {
        this.detail.detailImages = this.detail.detailImages ? JSON.parse(this.detail.detailImages) : []
        this.detail.detailImages = this.detail.detailImages.map((item) => {
          return this.handlePath(item)
        })
      }
      this.detail.content = this.detail.content
        ? this.detail.content.replace(/<img/g, '<img style="width:100%;height:auto;display:block"')
        : ''
    },
    // 已售数量
    getCardSales(item) {
      return item.cardSum - item.cardStock + item.fakeSales
    },
    goBack() {
      this.$back()
    },
    async join() {
      if (this.isSignUp) {
        return
      }
      this.$showLoading()
      const status = await businessUserSignup(this.query.aid)
      this.$hideLoading()
      if (!status) {
        return
      }
      await getActivityAndUserInfo(this.query.aid)
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  background: #f3f3f5;
  min-height: 100vh;
  position: relative;
  padding-bottom: 210rpx;
}
.dot {
  display: inline-block;
  width: 20rpx;
  height: 20rpx;
  background: #a6a6a6;
  border-radius: 50%;
  margin: 0 6.5rpx;
}
.dot.active {
  background: #ffffff;
}
.card-info {
  margin: 23rpx 17rpx;
  background: #ffffff;
  border-radius: 20rpx;
  padding: 42rpx 25rpx 45rpx 25rpx;
  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .name {
      font-size: 31rpx;
      font-weight: bold;
    }
    .sell-data {
      font-size: 22rpx;
      color: #999999;
    }
    .red-text {
      color: #ed3142;
      margin: 0 8rpx;
    }
  }
  .validity {
    display: flex;
    color: #999999;
    margin-top: 13rpx;
    .label {
      padding-left: 22rpx;
      flex-shrink: 0;
      margin-right: 32rpx;
      span {
        margin-left: 5rpx;
      }
    }
    .value {
      font-size: 26rpx;
    }
  }
  .brand {
    display: flex;
    align-items: center;
    background: #fff3e3;
    font-size: 28rpx;
    height: 53rpx;
    color: #ad803b;
    margin-top: 23rpx;
    .label {
      font-weight: bold;
      padding-left: 22rpx;
      margin-right: 32rpx;
      span {
        margin-left: 5rpx;
      }
    }
    .diamond {
      width: 31rpx;
      height: 26rpx;
    }
  }
}
.line {
  display: flex;
  align-items: center;
  font-size: 22rpx;
  color: #999999;
  justify-content: center;
  margin-bottom: 29rpx;
  > div {
    width: 147rpx;
    height: 2rpx;
    background: #e1e1e1;
    margin: 0 33rpx;
  }
}
.back {
  position: fixed;
  width: 62rpx;
  height: 62rpx;
  background: #000000;
  opacity: 0.4;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  top: 80rpx;
  left: 17rpx;
}
.banner {
  width: 750rpx;
}
.detail {
  padding: 46rpx 24rpx 60rpx;
  background: #ffffff;
}
.detailText {
  padding: 46rpx 24rpx 60rpx;
  background: #ffffff;
  white-space: break-spaces;
}
.use-desc {
  position: relative;
  top: 20rpx;
  margin: 0 18rpx 0;
  padding-bottom: 26rpx;
  background: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  &_content {
    padding: 42rpx 26rpx 26rpx;
    &-item {
      margin-bottom: 24rpx;
      padding: 22rpx 12rpx 22rpx 30rpx;
      min-height: 102rpx;
      display: flex;
      align-items: center;
      color: #6b6b6b;
      background: #f2f3f5;
      .step {
        width: 70rpx;
        height: 30rpx;
        line-height: 28rpx;
        font-size: 20rpx;
        text-align: center;
        color: #ffffff;
        background: #e1af85;
        border-radius: 5rpx;
      }
      .label {
        margin-left: 4rpx;
        font-size: 28rpx;
        font-weight: 800;
        color: #6b6b6b;
      }
      .text {
        margin-left: 30rpx;
        flex: 1;
        font-size: 26rpx;
        color: #6b6b6b;
      }
    }
  }
}
.btn-wrap {
  position: fixed;
  bottom: 0;
  left: 0;
  background: #fff;
}
.detailImages {
  font-size: 0;
  img {
    width: 100%;
  }
}
</style>
