<template>
  <view class="safe-padding-bottom">
    <view class="op-bg-fff op-m-b-lg">
      <!-- 添加案例标签信息 -->
      <view class="op-p-lg u-border-bottom" style="padding-right: 0">
        <view class="op-m-b-base">
          <text class="op-font-lg op-required">选择反馈类型</text>
        </view>

        <view class="tags-list op-clear">
          <view
            class="item op-m-b-sm op-m-r-base op-p-y-sm op-font-sm op-color-666 op-text-center op-nowrap"
            v-for="(t, i2) in feedbackTypeList"
            :key="i2"
            :class="[form.feedbackType === t.code && 'active']"
            @click="form.feedbackType = t.code"
          >
            {{ t.name }}
          </view>
        </view>
      </view>

      <view class="op-p-lg u-border-bottom">
        <view class="op-m-b-base op-flex op-flex-between op-flex-items-end">
          <text class="op-font-lg op-required">问题和意见</text>
          <text class="op-font-sm op-color-999">{{ form.feedbackDesc.length }}/100</text>
        </view>
        <view class="op-m-t-lg">
          <u--textarea
            v-model="form.feedbackDesc"
            placeholder="请填写10个字以上的问题描述有助于我们更好的提供服务"
            maxlength="100"
          ></u--textarea>
        </view>
      </view>

      <view class="op-p-lg u-border-bottom" style="padding-right: 0">
        <view class="op-m-b-base op-flex op-flex-between op-flex-items-end op-p-r-lg">
          <view class="op-flex op-flex-items-end">
            <text class="op-font-lg">图片上传</text>
            <text class="op-m-l-base op-font-sm op-color-999">（选填，提供问题截图）</text>
          </view>
          <text class="op-font-sm op-color-999">{{ form.feedbackImgList.length }}/6</text>
        </view>
        <sl-upload v-model="form.feedbackImgList" :maxCount="6"></sl-upload>
      </view>
    </view>
    <view class="op-p-lg u-border-bottom" v-if="coverImage">
      <view class="op-m-b-base op-flex op-flex-between op-flex-items-end op-p-r-lg">
        <view class="op-flex op-flex-items-end">
          <text class="op-font-lg">扫码进群，专人服务，快速解决</text>
        </view>
      </view>
      <view class="image" v-if="coverImage">
        <sl-image-custom
          width="360rpx"
          height="360rpx"
          bgColor=""
          mode="aspectFit"
          :isPreview="true"
          :showMenuByLongpress="true"
          :src="handlePath(coverImage || DEFAULT_NO_DATA_IMAGE, 720)"
        ></sl-image-custom>
      </view>
    </view>

    <!-- fixed 底部操作面板 & 占位元素 -->
    <view style="height: 128rpx"></view>
    <div class="fix-panel uni-app--maxwidth safe-padding-bottom">
      <div class="op-p-lg">
        <u-button type="primary" size="lg" @click="handleSubmit">提交意见</u-button>
      </div>
    </div>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { Toast, Alert } from '@/utils/dialog'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import { handlePath } from '@/utils/tools'
export default {
  data() {
    return {
      loading: '',
      form: {
        feedbackType: '',
        feedbackDesc: '',
        feedbackImgList: []
      },
      feedbackType: {
        FUNCTION: '功能问题',
        PERFORMANCE: '性能问题',
        MATERIAL: '素材问题',
        OTHER: '其他'
      },
      coverImage: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    feedbackTypeList() {
      return Object.keys(this.feedbackType).map((key) => ({ code: key, name: this.feedbackType[key] }))
    }
  },
  methods: {
    handlePath,
    // 提交保存
    async handleSubmit() {
      const params = Object.assign({}, this.form)
      // console.log('params', params)

      if (!params.feedbackType) {
        return Toast('请选择反馈类型')
      } else if (!params.feedbackDesc || params.feedbackDesc.length < 10) {
        return Toast('问题和意见需要不少于十个字喔')
      } else if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status } = await this.$http('collection/feedback', params)
      if (!status) {
        this.loading = ''
        return false
      }
      this.loading = 'success'
      Alert('您的意见反馈已成功提交', () => {
        this.$back()
      })
    },
    async getArticleInfo() {
      const articleId = {
        UAT: '991109861180407810',
        PRO: '991073689503379516'
      }
      try {
        const { status, data, message } = await this.$http('business/selectArticleInfo', {
          id: articleId[env.nodeEnvType]
        })
        if (!status) {
          this.$Toast(message || '列表获取失败')
          return
        }
        console.log('data.articleStatus====', data.articleStatus)
        if (data.articleStatus !== 'withdrawn') {
          this.coverImage = data.coverImage
        }
      } catch (error) {
        throw new Error(error)
      }
    }
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    this.getArticleInfo()
  }
}
</script>
<style lang="scss" scoped>
.fix-panel {
  z-index: 9999;
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
}
.tags-list .item {
  // 750 - 24 - 24 - 3x = 4y; x=16
  float: left;
  width: 161rpx;
  // background-color: red;
  // border: 1rpx solid transparent;
  // border-radius: 6rpx;
  height: 45rpx;
  line-height: 45rpx;
  border-radius: 40rpx;
  &.active {
    // border: 1rpx solid $u-type-primary;
    color: #f1f3f5;
    background-color: #4367ff;
  }
  &.disabled {
    color: #999;
    background-color: #ddd;
  }
}
.image {
  display: flex;
  justify-content: center;
  padding: 30rpx;
  text-align: center;
}
</style>
