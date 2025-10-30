<template>
  <view>
    <sl-scroll-list ref="scrollList" :list="dataList" :total="total" :loading="loading" :customStyle="scrollStyle">
      <template slot="content" v-if="dataList.length">
        <view class="scroll-list">
          <view v-for="(item, index) in dataList" :key="index" class="scroll-list-item">
            <view
              class="my-checkbox"
              @click="checkImage(item)"
              :style="{ background: checkList.includes(item.ossKey) ? '#4378ff' : '#00000080' }"
            >
              <u-icon name="checkbox-mark" color="#fff" v-if="checkList.includes(item.ossKey)"></u-icon>
            </view>
            <sl-image-custom :src="handlePath(item.ossKey)" isPreview width="100%" height="260rpx"></sl-image-custom>
          </view>
        </view>
      </template>
    </sl-scroll-list>
    <view class="confirm-box" id="confirm-box">
      <view class="confirm-btn" @click="handleConfirm">{{ isRepeatMeasur ? '下一步' : '保存' }}</view>
      <u-safe-bottom></u-safe-bottom>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { handlePathV2 } from '@/utils/tools'
export default {
  data() {
    return {
      total: 0,
      orderId: null,
      standardTaskCode: null,
      spaceType: null,
      dataList: [],
      checkList: [],
      loading: 'success',
      scrollTop: '10rpx'
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    isRepeatMeasur() {
      return this.standardTaskCode === 't_shangmenfuchi'
    },
    isRepeatDefinitive() {
      return this.standardTaskCode === 't_fanganquegao'
    },
    scrollStyle() {
      return { height: `calc(100vh - ${this.scrollTop})` }
    }
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    checkImage(item) {
      if (this.isRepeatMeasur) {
        //复尺只能选择一张图片
        if (this.checkList?.length === 1) {
          if (this.checkList[0] === item.ossKey) {
            this.checkList = []
          } else {
            this.checkList = [item.ossKey]
          }
        } else {
          this.checkList = [item.ossKey]
        }
        return
      }

      if (this.checkList.includes(item.ossKey)) {
        const i = this.checkList.findIndex((value) => value === item.ossKey)
        this.checkList.splice(i, 1)
      } else {
        // 确稿只能最多选择三张
        if (this.isRepeatDefinitive) {
          if (this.checkList?.length < 3) {
            this.checkList.push(item.ossKey)
          }
        } else {
          this.checkList.push(item.ossKey)
        }
      }
    },
    async getDataList() {
      const { status, data, message } = await this.$http('standardProcess/getDesignSchemes', {
        orderId: this.orderId
      })
      if (!status) {
        this.$Toast(message || '方案加载失败')
        return
      }
      if (data && data.length) {
        const params = Array.isArray(data) ? data[0] : data
        const spaces = params?.spaceAttachments || []
        if (!spaces.length) {
          return
        }
        this.dataList = spaces
          .filter(({ spaceType }) => spaceType === this.spaceType)
          .reduce((prev, { pictureAttachmentsDetermination }) => {
            return [...prev, ...pictureAttachmentsDetermination]
          }, [])
        this.total = this.dataList.length
      }
    },
    // 获取方案确稿上传的效果图
    async getDefinitiveDataList() {
      const spaces = uni.getStorageSync('spaceAttachmentsDefinitive') || []
      if (!spaces.length) {
        return
      }
      this.dataList = spaces.reduce((prev, { pictureAttachmentsDetermination }) => {
        return [...prev, ...pictureAttachmentsDetermination]
      }, [])
      this.total = this.dataList.length
    },
    handleConfirm() {
      const dataMap = this.dataList.reduce((prev, current) => {
        return { ...prev, [current.ossKey]: current }
      }, {})
      const list = this.checkList.map((item) => dataMap[item])
      uni.$emit('plan-rendering-select', {
        list
      })
      uni.navigateBack()
    }
  },
  onLoad(query) {
    this.orderId = query?.orderId
    this.standardTaskCode = query?.standardTaskCode
    this.spaceType = query?.spaceType
    if (this.standardTaskCode === 't_fanganquegao') {
      this.getDefinitiveDataList()
    } else {
      this.getDataList()
    }
  }
}
</script>

<style lang="scss" scoped>
.my-checkbox {
  position: absolute;
  left: 10rpx;
  top: 188rpx;
  z-index: 10;
  width: 60rpx;
  height: 60rpx;
  border-radius: 34rpx;
  border: 1rpx solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
}
.scroll-list {
  padding: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  .scroll-list-item {
    width: 340rpx;
    margin-bottom: 24rpx;
    padding-bottom: 24rpx;
    border-radius: 12rpx;
    background: #fff;
    overflow: hidden;
    position: relative;
    .title {
      padding: 18rpx 0 18rpx 24rpx;
      font-size: 26rpx;
      font-weight: 500;
      color: #333;
      white-space: nowrap;
      word-break: keep-all;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .info {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 24rpx;
      .info-count {
        display: flex;
        align-items: center;
        font-size: 24rpx;
        font-weight: 400;
        color: #333;
        .count {
          margin-left: 9rpx;
        }
      }
    }
  }
}
.confirm-box {
  background: #fff;
  padding: 24rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 100;
  width: 750rpx;
  box-sizing: border-box;
  .confirm-btn {
    height: 88rpx;
    line-height: 88rpx;
    text-align: center;
    background: #4378ff;
    color: #fff;
    border-radius: 44rpx;
    font-size: 32rpx;
    font-weight: 600;
  }
}
</style>
