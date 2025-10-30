<template>
  <view class="op-p-b-70">
    <sl-card v-for="(item, index) in effectDataList" :key="index">
      <view slot="title" class="op-flex card-title">
        <view class="head-title op-m-r-10">
          {{ item.brandName && item.categoryName ? item.brandName + item.categoryName : '' }}
        </view>
        <view class="head-right">
          <view class="toggle" @click="collapseToggle(item)">
            <view class="text">{{ item.toggle ? '收起' : '展开' }}</view>
            <u-icon :name="item.toggle ? 'arrow-up' : 'arrow-down'" size="12"></u-icon>
          </view>
        </view>
      </view>
      <view slot="content">
        <view v-if="item.toggle && item.spaces.length">
          <view v-for="(spaceItem, spaceIndex) in item.spaces" :key="spaceIndex">
            <view class="op-m-b-20 op-m-x-20">空间 {{ spaceIndex + 1 }}：{{ spaceItem.spaceName }}</view>
            <view>
              <u-grid :border="false" col="2" align="left">
                <u-grid-item v-for="(pic, picIndex) in spaceItem.pictureAttachments" :key="picIndex">
                  <view class="op-m-b-20 pic-item">
                    <sl-image-custom
                      :src="handlePic(pic.ossKey)"
                      :isPreview="true"
                      width="330rpx"
                      height="200"
                      mode="widthFix"
                    ></sl-image-custom>
                    <view
                      class="checkbox-wrap op-flex op-flex-xy-center"
                      :class="pic.checked ? 'active' : 'inactive'"
                      @click="choosePic(index, spaceIndex, picIndex)"
                    >
                      <sl-icon v-if="pic.checked" name="case-xuanze" color="#fff" size="24" bold></sl-icon>
                    </view>
                  </view>
                </u-grid-item>
              </u-grid>
            </view>
          </view>
        </view>
      </view>
    </sl-card>

    <u-empty v-if="!effectDataList.length" mode="list" text="暂无数据！" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>

    <view class="footer-button op-bg-fff">
      <view class="op-p-30">
        <u-button type="primary" :disabled="computeTotal === ''" shape="circle" @click="saveAttach">保存{{ computeTotal }}</u-button>
      </view>
    </view>
  </view>
</template>
<script>
import { handlePath, deepClone } from '@/utils/tools'
export default {
  data() {
    return {
      query: {},
      // checkedList: [],
      effectDataList: [],
      orderList: []
    }
  },
  computed: {
    computeTotal() {
      let i = 0
      this.effectDataList.forEach((item) => {
        item.spaces.forEach((spaceItem) => {
          spaceItem.pictureAttachments.forEach((pic) => {
            if (pic.checked) {
              i++
            }
          })
        })
      })
      return i > 0 ? '（' + i + '）' : ''
    }
  },
  methods: {
    handlePic(ossKey) {
      return handlePath(ossKey)
    },
    saveAttach() {
      const arrList = []
      this.effectDataList.forEach((item) => {
        item.spaces.forEach((spaceItem) => {
          spaceItem.pictureAttachments.forEach((pic) => {
            if (pic.checked) {
              arrList.push(pic)
            }
          })
        })
      })
      if (!arrList.length) {
        return
      }
      uni.$emit('CHOOSE_EFFECT_PICS', arrList)
      this.$back()
    },
    choosePic(index, spaceIndex, picIndex) {
      this.effectDataList[index].spaces[spaceIndex].pictureAttachments[picIndex].checked =
        !this.effectDataList[index].spaces[spaceIndex].pictureAttachments[picIndex].checked
    },
    async getAttachData() {
      this.effectDataList = []
      if (!this.orderList.length) {
        return
      }

      this.orderList.forEach(async (order) => {
        this.effectDataList.push({ ...order, spaces: [], toggle: true })
        const { status, data } = await this.$http('standardProcess/getDesignSchemes', {
          orderId: order.orderId
        })
        if (!status) {
          return
        }
        data.forEach((item) => {
          item.spaceAttachments.forEach((space) => {
            space.pictureAttachments.forEach((pic) => {
              pic.checked = false
            })
            if (space.standardTaskCode === 't_fanganchugao') {
              this.effectDataList.forEach((e) => {
                if (e.orderId === order.orderId) {
                  e.spaces.unshift(space)
                  return
                }
              })
            }
          })
        })
      })
      //console.log('this.effectDataList===', this.effectDataList)
    },
    collapseToggle(item) {
      item.toggle = !item.toggle
    }
  },
  onLoad(query) {
    this.query = query
    this.orderList = JSON.parse(this.query?.orderList)
    this.getAttachData()
  },
  onUnload() {}
}
</script>
<style lang="scss" scoped>
.pic-item {
  border-radius: 12rpx;
  position: relative;
  .checkbox-wrap {
    width: 60rpx;
    height: 60rpx;
    border: 1rpx solid #ffffff;
    border-radius: 30rpx;
    position: absolute;
    bottom: 40rpx;
    left: 40rpx;
    z-index: 10;
  }
  .active {
    background: #4378ff;
  }
  .inactive {
    background: rgba(0, 0, 0, 0.5);
  }
}
.pic-wrap {
  display: flex;
  align-items: stretch;
  flex-flow: row wrap;
}
.footer-button {
  width: 100%;
  position: fixed;
  z-index: 9;
  left: 0;
  bottom: 0;
}
.card-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 10rpx;
  .btn {
    color: #4378ff;
    font-size: 28rpx;
  }
}
.head-title {
  font-size: 33rpx;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  line-height: 48rpx;
  .star {
    color: #fa3534;
    vertical-align: middle;
  }
}
.head-right {
  display: flex;
  align-items: center;
}
.toggle {
  display: flex;
  align-items: center;
  white-space: nowrap;
  margin-left: 15rpx;
  color: #999;
  font-size: 24rpx;
  font-weight: 400;
}
</style>
