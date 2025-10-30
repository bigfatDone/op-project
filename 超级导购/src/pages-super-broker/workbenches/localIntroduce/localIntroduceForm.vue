<script>
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'
import selectLabelGroupList from './selectLabelGroupList'
import { LOCAL_INTRODUCE_DATA_EVENT, NAVIGATE_BACK } from '@/pages-super-broker/workbenches/localIntroduce/_var'

export default {
  name: 'LocalIntroduceForm',
  data() {
    return {
      form: {
        title: '',
        content: '',
        labelList: [],
        articleAttachmentList: [],
        coverAttachmentList: []
      },
      labelList: []
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  async mounted() {
    this.labelList = await selectLabelGroupList.call(this, 'ZJSCBDJSBQZ')
  },
  methods: {
    onTagClick(tag) {
      const index = this.form.labelList.findIndex((x) => x.labelId === tag.labelId)
      if (index !== -1) {
        this.form.labelList.splice(index, 1)
      } else {
        this.form.labelList.push(tag)
      }
    },
    async onsubmit() {
      if (!this.form.title) {
        return Toast('请填写标题')
      }
      if (!this.form.coverAttachmentList.length) {
        return Toast('请上传封面图')
      }
      if (!this.form.labelList.length) {
        return Toast('请选择标签')
      }
      this.form.orgId = this.userInfo.orgId
      await uni.showLoading()
      const api = this.form.id ? `broker/brokerMarketIntroUpdate` : `broker/brokerMarketIntroSave`
      const { status, message } = await this.$http(api, this.form).finally(() => uni.hideLoading())
      if (!status) {
        return Toast(message || '失败了，请稍后再试～')
      }
      uni.navigateBack()
    },
    onPreview() {
      uni.navigateTo({
        url: `/pages-super-broker/workbenches/localIntroduce/localIntroduceDetail`,
        success: ({ eventChannel }) => {
          eventChannel && eventChannel.emit && eventChannel.emit(LOCAL_INTRODUCE_DATA_EVENT, this.form)
        }
      })
    }
  },
  onLoad() {
    const eventChannel = this.getOpenerEventChannel()
    eventChannel.on(LOCAL_INTRODUCE_DATA_EVENT, (e) => {
      this.form = Object.assign(this.form, { ...e })
    })
  }
}
</script>

<template>
  <view class="content-container safe-container-bottom">
    <view class="form-item">
      <view class="form-item__label">
        <span class="required">*</span>
        标题
      </view>
      <view class="form-item__content">
        <u--input v-model="form.title" placeholder="请输入标题" :maxlength="50"></u--input>
      </view>
    </view>
    <view class="form-item">
      <view class="form-item__label" style="display: flex; align-items: center">
        <view class="form-item__label" style="display: inline-block; padding-left: 0">
          <span class="required">*</span>
          封面图
        </view>
        <view class="tips-text">推荐正面方形图片，生成海报不截取</view>
      </view>
      <view class="form-item__content">
        <sl-upload v-model="form.coverAttachmentList" :maxCount="1" :maxSize="10 * 1024 * 1024" :width="70" :height="70"></sl-upload>
      </view>
    </view>
    <view class="form-item">
      <view class="form-item__label">文章内容</view>
      <view class="form-item__content">
        <u--textarea
          v-model="form.content"
          placeholder="丰富文章的内容，让用户更直观了解"
          height="300"
          :maxlength="300"
          autoHeight
          count
        ></u--textarea>
      </view>
    </view>
    <view class="form-item">
      <view class="form-item__label">
        <span class="required">*</span>
        标签名
      </view>
      <view class="form-item__content">
        <view class="tag-group" v-for="(tags, tIndex) in labelList" :key="tIndex">
          <view class="tag-group__title">{{ tags.typeName }}</view>
          <view class="tag-group__content op-flex op-flex-wrap" style="gap: 16rpx">
            <view
              class="tag-item"
              :class="{ 'tag-item__active': form.labelList.some((x) => x.labelId === tag.labelId) }"
              v-for="(tag, index) in tags.children"
              :key="index"
              @click="onTagClick(tag)"
            >
              {{ tag.labelName }}
            </view>
          </view>
        </view>
      </view>
    </view>
    <view class="form-item">
      <view class="form-item__label">文章素材（图片/视频）</view>
      <view class="form-item__content">
        <sl-upload
          v-model="form.articleAttachmentList"
          accept="all"
          :maxCount="10"
          :maxSize="50 * 1024 * 1024"
          :width="70"
          :height="70"
        ></sl-upload>
      </view>
      <view class="tips-text" style="padding: 0 24rpx 24rpx 24rpx">单张图片不可超过10M，视频不可超过50M，最多上传10个；</view>
    </view>
    <view class="footer-button u-safe-area-inset-bottom" style="gap: 24rpx">
      <view class="button-item primary-btn" style="width: 50%" @click="onPreview">预览</view>
      <view class="button-item primary-btn" style="width: 50%" @click="onsubmit">保存并提交</view>
    </view>
  </view>
</template>

<style scoped lang="scss">
@import './css/common.scss';
.content-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding-top: 24rpx;
  padding-left: 24rpx;
  padding-right: 24rpx;
  box-sizing: border-box;
  .form-item {
    background-color: #ffffff;
    border-radius: 16rpx;
    width: 100%;
    //padding: 24rpx;
    box-sizing: border-box;
    margin-bottom: 16rpx;
    &__label {
      border-bottom: 1rpx solid #e4e7ed !important;
      font-weight: 600;
      font-size: 30rpx;
      color: #333333;
      height: 102rpx;
      line-height: 102rpx;
      padding: 0 24rpx;
      box-sizing: border-box;
      .required {
        color: red;
        line-height: 102rpx;
        padding-right: 4rpx;
      }
    }
    &__content {
      padding: 24rpx;
    }
  }
  .tips-text {
    height: 33rpx;
    line-height: 33rpx;
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
  }
  .upload-btn {
    margin-left: auto;
    margin-right: 24rpx;
  }
  .tag-item {
    height: 48rpx;
    line-height: 48rpx;
    background: #f0f2f6;
    color: #787b82;
    border-radius: 30rpx;
    padding: 0 24rpx;
    font-size: 24rpx;
    font-weight: 400;
    &__active {
      background: #d1deff;
      color: var(--color-primary);
    }
  }
  .tag-group {
    margin-bottom: 12rpx;
    &__title {
      font-size: 24rpx;
      font-weight: 400;
    }
    &__content {
      margin: 24rpx 0;
    }
  }
}
::v-deep {
  .u-input__content__field-wrapper__field {
    height: 94rpx !important;
    line-height: 94rpx !important;
  }
}
</style>
