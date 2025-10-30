<template>
  <sl-collapse title="量尺空间" toggler>
    <template #content>
      <view class="space-top">
        <u-picker
          :show="showPicker"
          :columns="[houseRecord]"
          @cancel="showPicker = false"
          @confirm="pickerConfirm"
          keyName="label"
        ></u-picker>
        <view class="space-title">
          <view>添加空间</view>
          <view class="btn" @click="chooseHouse">选择</view>
        </view>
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
              <sl-icon name="kongjian" size="40rpx" color="#333"></sl-icon>
            </template>
            <template slot="rightIcon">
              <view style="margin-right: 24rpx" @click.stop="spaceDelete(index)">
                <u-icon name="trash" size="20" color="#4378ff"></u-icon>
              </view>
            </template>
            <template #content>
              <view class="space-detial">
                <view class="space-cell">
                  <view class="title">上传现场照片:</view>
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
                    <u-textarea v-model="item.remark" placeholder="输入空间备注/客户要求"></u-textarea>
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
    </template>
  </sl-collapse>
</template>

<script>
import space from '../../static/space'
export default {
  components: {},
  props: {
    houseRecord: {
      type: Array,
      default: () => []
    },
    dictionary: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      spaceList: [],
      tipsList: [],
      spaceSelect: null,
      spaceDefault: space,
      showPicker: false
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick', 'measure_registration')
    },
    initData(data = null) {
      if (data.length) {
        this.spaceList = data
      }
      console.log(this.spaceList)
    },
    // 显示户型记录选择器
    chooseHouse() {
      if (!this.houseRecord.length) {
        uni.showToast({ title: '当前客户暂无户型记录', icon: 'none' })
        return
      }
      this.showPicker = true
    },
    pickerConfirm({ value }) {
      this.getMeasureScheme(value[0]['id'])
      this.showPicker = false
    },
    getSpaceName(value) {
      return this.dictionary.spaceTypeObj[value] ? this.dictionary.spaceTypeObj[value] : ''
    },
    // 处理附件
    handleFile(files = []) {
      console.log(files)
      return files.reduce((cur, next) => {
        const { name, size, suffix, type, ossKey } = next
        const fileName = name ? name : ossKey.split('/').pop()
        cur.push({
          url: ossKey,
          name: fileName,
          size,
          suffix,
          type,
          ossKey
        })
        return cur
      }, [])
    },
    // 获取户型记录详情
    async getMeasureScheme(measureSchemeId) {
      if (!measureSchemeId) {
        uni.showToast({ title: '户型记录不存在', icon: 'none' })
        return
      }
      const { status, data, message } = await this.$http('todoTask/getMeasureSchemeById', { id: measureSchemeId })
      if (!status) {
        this.$Toast(message || '客户户型记录加载失败')
        return
      }
      const previewImgAttachment = data?.previewImgAttachment || null
      ;(data?.spaces || []).reduce(async (ele, item) => {
        // 若有旧数据，渲染旧数据
        const spaceItem = {
          id: '',
          spaceId: '',
          spaceType: item.spaceType,
          spaceName: this.getSpaceName(item.spaceType),
          remark: item.remark,
          attachments: this.handleFile(item.photoAttachments || []),
          voiceAttachments: this.handleFile(item.voiceAttachments || []),
          handDrawingAttachments: this.handleFile(item.previewImgAttachmen || [])
        }
        if (previewImgAttachment) {
          spaceItem.handDrawingAttachments = [...spaceItem.handDrawingAttachments, this.handleFile([previewImgAttachment])]
        }
        this.spaceAdd(spaceItem)
      }, [])
      uni.$emit('setSignIn', {
        measureSignAddress: data.measureSignAddress,
        measureSignDt: data.measureSignDt
      })
    },
    spaceAdd(item, index = null) {
      this.biClick()
      this.spaceSelect = index
      this.tipsList = item.tips || []
      this.spaceList.push({
        spaceName: item.spaceName || '',
        spaceType: item.spaceType || '',
        attachments: item.attachments || [],
        handDrawingAttachments: item.handDrawingAttachments || [],
        voiceAttachments: item.voiceAttachments || [],
        remark: item.remark || ''
      })
      this.$Toast(`空间${this.spaceList.length}：${item.spaceName}添加成功`)
    },
    spaceDelete(i) {
      this.biClick()
      this.spaceList.splice(i, 1)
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
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 10rpx;
    font-size: 30rpx;
    font-weight: 400;
    color: #999;
    .btn {
      color: #4378ff;
      font-size: 28rpx;
    }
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
