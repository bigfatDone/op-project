<template>
  <u-popup
    :show="showScreen"
    :closeOnClickOverlay="false"
    :safeAreaInsetBottom="false"
    @close="closeScreen"
    round="12"
    mode="center"
    bgColor="#313131"
  >
    <view class="popup-box">
      <view class="screen-all">
        <view class="section-title">反馈</view>
        <view class="tag-list op-flex op-flex-wrap op-flex-between">
          <view
            class="tag-group"
            v-for="(tags, tIndex) in labelList"
            :key="tIndex"
            :class="{ active: tags.checked }"
            @click="tagClick(tags, tIndex)"
          >
            {{ tags.labelName }}
          </view>
        </view>
        <view class="description-input">
          <u-textarea
            v-model="formData.remark"
            :placeholder="placeholderText"
            height="100"
            placeholderStyle="font-size: 24rpx; color: #999999;font-weight: 400;"
            :maxlength="140"
            count
          ></u-textarea>
        </view>
      </view>
      <view class="screen-handle op-flex op-flex-y-center op-flex-between">
        <view class="cancle-btn footer-btn" @click="handleCancel">取消</view>

        <view class="submit-btn footer-btn" @click="handleConfirm">提交</view>
      </view>
    </view>
  </u-popup>
</template>
<script>
export default {
  name: 'FeedbackPopup',
  data() {
    return {
      showScreen: false,
      upLabelList: [],
      downLabelList: [],
      formData: {
        remark: ''
      },
      type: 'up',
      detail: {},
      drawId: '',
      itemId: ''
    }
  },
  computed: {
    placeholderText() {
      return this.type === 'up'
        ? '感谢您对我们的大力支持，如您有新的建议也可向我们一一述说。'
        : '我们想知道您对这个作品不满意的原因，您认为我们应该怎么做？'
    },
    labelList() {
      return this.type === 'up' ? this.upLabelList : this.downLabelList
    }
  },
  mounted() {
    this.getLabelList('ai_feedback_like', 'upLabelList')
    this.getLabelList('ai_feedback_no_like', 'downLabelList')
  },
  methods: {
    tagClick(tag, index) {
      tag.checked = !tag.checked
      this.$set(this.labelList, index, tag)
    },
    show(type, item, drawId) {
      this.detail = item
      this.type = type
      this.drawId = drawId
      this.itemId = item?.itemId
      this.resetChecked()

      this.labelList.length && (this.showScreen = true)
    },
    resetChecked() {
      this.formData.remark = ''
      this.type === 'up' &&
        this.upLabelList.forEach((item) => {
          this.$set(item, 'checked', false)
        })
      this.type === 'down' &&
        this.downLabelList.forEach((item) => {
          this.$set(item, 'checked', false)
        })
    },
    closeScreen() {
      this.showScreen = false
    },
    async handleConfirm() {
      const feedbackLabelList = this.labelList
        .filter((item) => item.checked)
        .map((item) => {
          return {
            labelId: item.labelId,
            labelCode: item.labelCode,
            labelName: item.labelName,
            typeCode: item.typeCode,
            typeName: item.typeName
          }
        })
      if (this.type === 'down' && this.labelList.length && !feedbackLabelList.length) {
        return this.$Toast('请选择标签')
      }
      const params = {
        aiDrawSchemeId: this.drawId,
        aiDrawSchemeItemId: this.itemId,
        feedbackType: this.type === 'up' ? 1 : 2,
        styleCode: this.detail?.styleCode,
        spaceCode: this.detail?.spaceCode,
        effectAttachmentsList: this.detail?.effectAttachments || [],
        originalAttachmentList: this.detail?.originalAttachments || [],
        feedbackSystem: 'super-guide',
        feedbackDescribe: this.formData.remark,
        feedbackLabelList
      }
      const { status, message } = await this.$http('business/saveFeedback', params, { loading: true })
      if (!status) {
        this.$Toast(message || '提交失败')
        return
      }
      this.$Toast('提交成功')
      this.closeScreen()
    },
    handleCancel() {
      this.closeScreen()
    },
    async getLabelList(code, key) {
      const { status, data } = await this.$http('business/selectLabelGroupList', {
        typeCode: code
      })
      if (status) {
        this[key] = data[0].labelList
        this[key].forEach((item) => {
          item.checked = false
        })
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.popup-box {
  width: 500rpx;
  padding: 36rpx;
  color: #ffffff;
}
.screen-all {
  .section-title {
    font-weight: 500;
    font-size: 32rpx;
    color: #ffffff;
    text-align: center;
  }
  .tag-list {
    margin: 36rpx 0 12rpx;

    .tag-group {
      font-size: 28rpx;
      width: 154rpx;
      height: 60rpx;
      line-height: 60rpx;
      border: 1rpx solid #999999;
      box-sizing: border-box;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 10rpx;
      text-align: center;
      margin-bottom: 24rpx;
      &.active {
        background-image: linear-gradient(90deg, #3ba9ff 0%, #7350ff 100%);
      }
    }
  }
}
.screen-handle {
  margin: 50rpx 0 20rpx;
  .footer-btn {
    line-height: 70rpx;
    border-radius: 14rpx;
    font-size: 32rpx;
    text-align: center;
    color: #fff;
    width: 230rpx;
  }
  .submit-btn {
    background-image: linear-gradient(90deg, #478aff 0%, #7350ff 100%);
    border: 1rpx solid transparent;
  }
  .cancle-btn {
    background: rgba(255, 255, 255, 0.2);
    border: 1rpx solid #999999;
  }
}
</style>
