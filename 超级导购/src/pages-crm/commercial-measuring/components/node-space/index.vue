<template>
  <view>
    <view class="space-top">
      <view class="space-title">添加空间</view>
      <view class="space-tabs">
        <view class="space-tab" v-for="(item, index) in spaceDefault" :key="index">
          <view class="tab" :class="{ active: spaceSelect === index }" @click="spaceAdd(item, index)">
            {{ item.spaceName }}
          </view>
        </view>
      </view>
      <view class="space-tips" v-if="spaceList.length">
        <view class="space-tips-title">温馨提示</view>
        <template v-if="!tipsList.length">无</template>
        <template v-else>
          <view v-for="(item, index) in tipsList" :key="index" class="space-tips-text">{{ item }}</view>
        </template>
      </view>
    </view>
    <view class="space-bottom">
      <template v-for="(item, index) in spaceList">
        <sl-collapse
          :key="index"
          :title="`空间${index + 1}：${item.spaceName}`"
          iconColor="#fff"
          iconSize="24rpx"
          :toggler="true"
          :customStyle="{ margin: '16rpx 0 0 0' }"
        >
          <template slot="icon">
            <sl-icon :name="item.icon" size="40rpx" color="#333"></sl-icon>
          </template>
          <template slot="rightIcon">
            <view style="margin-right: 24rpx" @click.stop="spaceDelete(index)">
              <u-icon name="trash" size="20" color="#4378ff"></u-icon>
            </view>
          </template>
          <template #content>
            <view class="space-detial">
              <view class="space-cell">
                <view class="title op-required">上传现场照片:</view>
                <view class="content">
                  <sl-upload v-model="item.attachments"></sl-upload>
                </view>
              </view>
              <view class="space-cell">
                <view class="title">上传量尺空间/手绘图:</view>
                <view class="content">
                  <sl-upload v-model="item.handDrawingAttachments"></sl-upload>
                </view>
              </view>
              <view class="space-cell">
                <view class="title">备注:</view>
                <view class="content">
                  <u--textarea v-model="item.remark" placeholder="输入空间备注/客户要求"></u--textarea>
                </view>
              </view>
              <sl-cell title="语音备注" titleColor="#787d85" titleSize="28rpx" titleWidth="140rpx" padding="24rpx" :border="false">
                <sl-recorder v-model="item.voiceAttachments" :multiple="true" text-color="#4378ff"></sl-recorder>
              </sl-cell>
            </view>
          </template>
        </sl-collapse>
      </template>
    </view>
    <fixedFooter type="space" @handle="footHandle"></fixedFooter>
  </view>
</template>

<script>
import fixedFooter from '../fixed-footer'
import space from '../../../static/space'
export default {
  components: { fixedFooter },
  data() {
    return {
      spaceList: [],
      tipsList: [],
      spaceSelect: null,
      spaceDefault: space
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick', 'measure_registration')
    },
    initData(data = null) {
      console.log(data)
      if (data?.measure_registration?.content) {
        this.spaceList = data.measure_registration.content
      }
      console.log(this.spaceList)
    },
    spaceAdd(item, index) {
      this.biClick()
      this.spaceSelect = index
      this.tipsList = item.tips
      this.spaceList.push({
        spaceName: item.spaceName,
        spaceType: item.spaceType,
        icon: item.icon,
        attachments: [],
        handDrawingAttachments: [],
        voiceAttachments: [],
        remark: ''
      })
    },
    spaceDelete(i) {
      this.biClick()
      this.spaceList.splice(i, 1)
    },
    footHandle(type, check = true) {
      this.biClick()
      if (check && type === 'next') {
        if (!this.spaceList.length) {
          this.$Toast('请添加空间')
          return
        }
        let text = ''
        this.spaceList.every((item, index) => {
          if (!item.attachments.length) {
            text = `空间${index + 1}:${item.spaceName}-现场照片不能为空`
            return false
          }
          return true
        })
        if (text) {
          this.$Toast(text)
          return
        }
      }
      this.$emit('handle', 'measure_registration', type, this.spaceList)
    }
  }
}
</script>

<style lang="scss" scoped>
.space-top {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  .space-title {
    font-size: 30rpx;
    font-weight: 400;
    color: #999;
  }
  .space-tabs {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    justify-content: space-between;
    margin-top: 14rpx;
    .space-tab {
      width: 20%;
      display: flex;
      align-items: center;
      justify-content: center;
      .tab {
        display: inline-block;
        margin-top: 12rpx;
        text-align: center;
        width: 86%;
        height: 64rpx;
        line-height: 64rpx;
        border-radius: 8rpx;
        font-size: 28rpx;
        font-weight: 400;
        background: #f4f5f8;
        color: #484c54;
      }
      .active {
        color: #4378ff;
        background: #dce9ff;
      }
    }
  }
  .space-tips {
    border-radius: 12rpx;
    background: #edeff2;
    border: 1rpx solid #e2e2e2;
    margin-top: 24rpx;
    padding: 24rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
    .space-tips-title {
      font-size: 28rpx;
    }
    .space-tips-text {
      margin-top: 12rpx;
    }
  }
}
.space-bottom {
  margin-top: 24rpx;
  .space-detial {
    background: #fff;
    margin-bottom: 24rpx;
    border-radius: 10rpx;
    overflow: hidden;
    .space-detial-title {
      padding: 12rpx 24rpx;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1rpx solid #f1f1f1;
      .title {
        font-size: 32rpx;
        font-weight: 500;
      }
    }
    .space-cell {
      .title {
        padding: 24rpx;
        font-size: 28rpx;
        font-weight: 400;
        color: #787d85;
      }
      .content {
        padding: 12rpx 24rpx;
      }
    }
  }
}
/deep/ .u-textarea {
  background: #edeff2;
}
</style>
