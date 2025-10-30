<template>
  <view>
    <sl-scroll-list ref="scrollList" :list="dataList" :total="total" :loading="loading" @reachBottom="reachBottom">
      <template slot="content" v-if="dataList.length">
        <view class="scroll-list">
          <view v-for="(item, index) in dataList" :key="index" class="scroll-list-item">
            <view
              class="my-checkbox"
              @click="checkImage(item)"
              :style="{ background: checkList.includes(item.taskReturnFilePathPreview) ? '#4378ff' : '#00000080' }"
            >
              <u-icon name="checkbox-mark" color="#fff" v-if="checkList.includes(item.taskReturnFilePathPreview)"></u-icon>
            </view>
            <sl-image-custom :src="handlePath(item.taskReturnFilePathPreview)" isPreview width="100%" height="260rpx"></sl-image-custom>
            <view class="title">{{ item.sceneName }}</view>
          </view>
        </view>
      </template>
    </sl-scroll-list>
    <view class="confirm-box">
      <view class="confirm-btn" @click="handleConfirm">保存</view>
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
      params: {
        startDate: '',
        endDate: '',
        pageNo: 1,
        pageSize: 10,
        thirdId: ''
      },
      dataList: [],
      checkList: [],
      loading: 'success'
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
  },
  methods: {
    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    checkImage(item) {
      if (this.checkList.includes(item.taskReturnFilePathPreview)) {
        const i = this.checkList.findIndex((value) => value === item.taskReturnFilePathPreview)
        this.checkList.splice(i, 1)
      } else {
        this.checkList.push(item.taskReturnFilePathPreview)
      }
    },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('standardProcess/getTaskInfoListByMtdsIdPage', this.params)
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '渲染图加载失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          this.dataList = pageNo === 1 ? data.records : this.dataList.concat(data.records)
        }
        this.total = data.total
        console.log(data)
      } catch (error) {
        throw new Error(error)
      }
    },
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    },
    handleConfirm() {
      uni.$emit('getCaxaImage', {
        list: this.checkList,
        index: this.spaceIndex
      })
      uni.navigateBack()
    }
  },
  onLoad(query) {
    this.spaceIndex = query?.index
    const endTime = new Date()
    const startTime = new Date(endTime - 24 * 60 * 60 * 1000 * 365)
    this.params.startDate = startTime ? this.$u.timeFormat(startTime, 'yyyy-mm-dd hh:MM:ss') : undefined
    this.params.endDate = endTime ? this.$u.timeFormat(endTime, 'yyyy-mm-dd hh:MM:ss') : undefined
    // this.params.thirdId = '2c908bff66c355950166c42c30210117' // this.userInfo.id
    this.params.thirdId = this.userInfo.id // this.userInfo.id
    this.getDataList()
    this.$nextTick(() => {
      setTimeout(() => {
        this.$refs.scrollList.initScroll()
      }, 800)
    })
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
