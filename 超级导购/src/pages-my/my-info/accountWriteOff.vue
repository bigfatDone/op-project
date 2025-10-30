<template>
  <view class="pages-account-write-off">
    <!-- ===== 模板解析区域 ===== -->
    <view v-if="articleInfo">
      <McsCommonLongImage
        v-if="contentTemplateType === 'tpl_common_long_image'"
        :isPro="isPro"
        :detail="articleInfo"
        :content="detailContent"
        @toShowAuthLogin="toShowAuthLogin"
      ></McsCommonLongImage>
      <McsCommonModule
        v-else-if="contentTemplateType === 'tpl_common_module'"
        :isPro="isPro"
        :detail="articleInfo"
        :content="detailContent"
        @toShowAuthLogin="toShowAuthLogin"
      ></McsCommonModule>
      <view v-if="contentTemplateType === 'tpl_common_text'" class="tpl_common_text">
        <rich-text :nodes="detailContent.richtextContent"></rich-text>
      </view>
    </view>
    <u-empty
      v-if="!loading && (!articleInfo || !existsTemplate)"
      mode="list"
      text="暂无详情数据"
      icon="https://mtdsosscdn.oppein.com/empty/list.png"
    ></u-empty>
    <!-- ===== 模板解析区域 ===== -->

    <!-- B端没有注销场景，暂时屏蔽 -->
    <!-- <view class="footer safe-padding-bottom">
      <view class="write-off-btn" @click="showPopup = true">同意注销</view>
    </view> -->

    <u-popup
      :show="showPopup"
      mode="bottom"
      round="16rpx"
      :closeable="true"
      :safeAreaInsetBottom="false"
      :zoom="false"
      @close="showPopup = false"
      :closeOnClickOverlay="false"
    >
      <view class="write-off-popup">
        <view class="title">{{ userInfo.phone }}</view>
        <view class="sub-title op-m-t-base">请完成校验后，继续注销账号</view>
        <view class="verification-code op-m-t-base op-flex-y-center op-flex-between">
          <input
            type="text"
            maxlength="6"
            class="verification-code-input op-flex-1 op-m-r-base"
            v-model="verificationCode"
            placeholder="请输入商场验证码"
          />
          <view class="verification-code-btn op-flex-xy-cente" @click="sendVerificationCode">
            {{ verificationCd > 0 ? `${verificationCd}秒` : '获取验证码' }}
          </view>
        </view>
        <view class="write-off-btn" @click="confirmWriteOff">同意注销</view>
      </view>
    </u-popup>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { asyncdDelay, getFileviewPath } from '@/utils/tools'

// mcs 通用模板 纯长图展示
import McsCommonLongImage from '@/root-components/mcs-common-long-image'
// mcs 通用模板 按模块展示
import McsCommonModule from '@/root-components/mcs-common-module'

export default {
  components: { McsCommonLongImage, McsCommonModule },
  data() {
    return {
      options: {},
      params: {
        articleId: '',
        categoryId: ''
      },
      // 是否正在加载数据
      loading: true,
      // 素材详情
      articleInfo: null,
      // 素材文章是否存在
      materialExist: true,
      // 注销二次确认
      showPopup: false,
      // 验证码
      verificationCode: '',
      // 验证码时间
      verificationCd: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 放在素材接口中的案例格式的数据
    detailContent() {
      return this.articleInfo?.detailContent || {}
    },
    // 模板类型
    contentTemplateType() {
      return (this.detailContent?.contentTemplateType || '').toLowerCase()
    },
    // 是否存在解析模板
    existsTemplate() {
      return ['tpl_common_module', 'tpl_common_long_image', 'tpl_common_text'].includes(this.contentTemplateType)
    }
  },
  methods: {
    ...mapActions(['setUserLogout']),
    // 确认注销
    async confirmWriteOff() {
      console.log('confirmWriteOff  confirmWriteOff:')
      uni.showLoading({ title: '正在注销..', mask: true })
      // const { status, message } = await this.$http('home/softwarePay/sendMobileCode', {
      //   verificationCode: this.verificationCode
      // })
      // if (!status) {
      //   this.$Toast(message || '注销失败')
      //   return
      // }
      await this.setUserLogout()
      uni.hideLoading()
    },
    // 发送邀请开通验证码
    async sendVerificationCode() {
      console.log('sendVerificationCode  sendVerificationCode:')
      if (this.verificationCd > 0) {
        return
      }
      if (!/^\d{11}$/.test(this.userInfo.phone)) {
        return this.$Toast('请输入正确的手机号')
      }
      this.$showLoading()
      await asyncdDelay(2000)
      this.$Toast('验证码已发送')
      // const { status, message } = await this.$http('home/softwarePay/sendMobileCode', {
      //   mobile: this.userInfo.phone
      // })
      this.$hideLoading()
      // if (!status) {
      //   this.$Toast(message || '发送失败')
      //   return
      // }
      this.verificationCd = 60
      const verificationCdGoing = () => {
        if (this.verificationCd > 0) {
          setTimeout(() => {
            this.verificationCd--
            verificationCdGoing()
          }, 1000)
        }
      }
      verificationCdGoing()
    },
    async getInfo() {
      this.loading = true
      if (!this.params?.articleId) {
        this.loading = false
        return
      }
      const { status, data } = await this.$http(
        'business/selectArticleInfo',
        {
          id: this.params.articleId
        },
        { loading: '数据加载中...' }
      )
      this.loading = false

      if (!status) {
        return false
      }
      data.detailContent = JSON.parse(data?.content || '{}')

      // pdf跳转到预览页面
      if (data?.detailContent?.contentTemplateType === 'tpl_common_pdf') {
        const pageUrl = data?.detailContent?.fileList?.[0]?.ossKey || ''
        const previewUrl = getFileviewPath({ url: pageUrl })
        if (previewUrl) {
          this.$jumpTo({
            name: 'h5',
            type: 'redirectTo',
            params: {
              page: encodeURIComponent(previewUrl)
            }
          })
          return
        }
      }

      this.articleInfo = data || {}
      this.materialExist = !!data?.exist
      this.articleInfo?.title && this.$setPageTitle(this.articleInfo.title)
    }
  },
  onLoad(query) {
    this.params = {
      articleId: query.articleId,
      categoryId: query.categoryId
    }
    this.options = query

    this.getInfo()
  }
}
</script>
<style lang="scss" scoped>
.pages-account-write-off {
  // padding-bottom: 200rpx;
  // 让 margin-bottom 正常生效
  padding-bottom: calc(1rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(1rpx + env(safe-area-inset-bottom));
  .footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    min-height: 138rpx;
    background: #ffffff;
    border: 1rpx solid #eeeeee;
    border-radius: 8rpx 8rpx 0 0;
    padding-top: 24rpx;
    padding-left: 24rpx;
    padding-right: 24rpx;
  }
  .write-off-btn {
    height: 90rpx;
    line-height: 90rpx;
    background: #eb6253;
    border-radius: 90rpx;
    font-weight: 400;
    font-size: 32rpx;
    color: #ffffff;
    text-align: center;
  }
  .write-off-popup {
    padding: 34rpx 36rpx;
    padding-bottom: 36rpx;
    padding-bottom: calc(36rpx + constant(safe-area-inset-bottom));
    padding-bottom: calc(36rpx + env(safe-area-inset-bottom));
    .write-off-btn {
      margin-top: 36rpx;
    }
    .title {
      font-weight: 600;
      font-size: 34rpx;
      color: #ff0000;
      line-height: 48rpx;
    }
    .sub-title {
      font-weight: 400;
      font-size: 28rpx;
      color: #333333;
      line-height: 48rpx;
    }
    .verification-code {
      background: #f2f2f2;
      border-radius: 8rpx;
      position: relative;
      padding: 16rpx 24rpx;
      .verification-code-input {
        border: none;
        background: transparent;
        height: 100%;
      }
      .verification-code-btn {
        min-width: 210rpx;
        padding: 12rpx 28rpx;
        background: #ffffff;
        border: 1rpx solid #ff0000;
        border-radius: 41rpx;
        font-weight: 400;
        font-size: 28rpx;
        color: #ff0000;
        text-align: center;
      }
    }
  }
}
</style>
