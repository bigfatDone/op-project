<template>
  <u-popup :show="show" mode="bottom" :round="10" :closeable="true" @close="close">
    <view class="select-space">
      <view class="title">选择空间</view>
      <view class="info"></view>
      <view class="list op-flex-column op-flex-wrap info">
        <view class="list-panel" v-for="(item, index) in spaceList" :key="index">
          <view class="info">{{ item.label }}</view>
          <view class="space-content" v-if="item.children && item.children">
            <view
              :class="['item', childItem.checked ? 'active' : '']"
              v-for="(childItem, childIndex) in item.children"
              :key="childIndex"
              @click="handleSelect(childItem)"
            >
              {{ childItem.label }}
            </view>
          </view>
        </view>
      </view>
      <view style="padding-right: 40rpx">
        <u--input
          v-model="spaceName"
          placeholder="请输入自定义空间名称"
          clearable
          inputAlign="center"
          shape="circle"
          @blur="addSpaceName"
          :customStyle="{ height: '60rpx', padding: '0 9px', border: '1px solid #E5E5E5' }"
          placeholderStyle="font-size:24rpx;font-weight: 400;color:#787B82"
        ></u--input>
      </view>
    </view>
    <view class="space-popup-foot info">
      <view class="space-popup-foot-btn reset" @click="handleCancle()">取消</view>
      <view class="space-popup-foot-btn confirm" @click="handleConfirm()">确认</view>
    </view>
  </u-popup>
</template>
<script>
import { mapActions } from 'vuex'
export default {
  props: {
    opetateType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      show: false,
      checkedAll: false,
      spaceList: [],
      spaceName: '',
      currentOrderId: ''
    }
  },
  methods: {
    ...mapActions(['getDictSimple']),
    async getSpaceTypeList() {
      // 空间类型字典
      await this.getOrderSpaceTempList()
    },
    async getOrderSpaceTempList() {
      try {
        const { status, data, message } = await this.$http('common/getOrderSpaceTempList', {
          orderId: this.currentOrderId
        })
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '品牌品类获取失败')
          return
        }
        this.spaceList = data.map((item) => {
          const children = item.children.map((child) => {
            return {
              id: child.spaceType,
              label: child.spaceName,
              checked: false
            }
          })
          return {
            id: item.spaceType,
            label: item.spaceName,
            children: children
          }
        })
      } catch (error) {
        throw new Error(error)
      }
    },
    open(orderId) {
      console.log('orderId=', orderId)
      this.currentOrderId = orderId
      this.getSpaceTypeList()
      this.show = true
      this.checkedAll = false
      this.checkAllStatus(false)
    },
    close() {
      this.show = false
    },
    checkAllStatus(val) {
      this.spaceList.forEach((item) => (item.checked = val))
    },
    handleSelect(item) {
      item.checked = !item.checked
    },
    addSpaceName() {
      if (!this.spaceName) {
        return
      }
      var index = -1
      var haveOtherSpace = false
      this.spaceList.forEach((x) => {
        if (index > -1) {
          return
        }
        index = x.children.findIndex((item) => item.label === this.spaceName)
        if (x.id === 'qita') {
          haveOtherSpace = true
        }
      })
      if (index > -1) {
        return this.$Toast('该空间名称已经存在了！')
      }

      const item = {
        id: this.spaceName,
        label: this.spaceName,
        checked: false
      }

      if (!haveOtherSpace) {
        this.spaceList.push({ id: 'qita', label: '其他', children: [{ ...item }] })
      } else {
        this.spaceList.forEach((x) => {
          if (x.id === 'qita') {
            x.children.push(item)
          }
        })
      }
      this.spaceName = ''
    },
    handleCancle() {
      this.close()
    },
    handleConfirm() {
      const selectList = []
      this.spaceList.map((x) => {
        x.children.filter((y) => {
          if (y.checked) {
            selectList.push({ spaceCode: x.id, spaceName: x.label, twoSpaceCode: y.id, twoSpaceName: y.label })
          }
        })
      })
      if (!selectList.length && !this.opetateType === 'search') {
        return this.$Toast('请选择空间！')
      }
      this.close()
      this.$emit('confirm', selectList)
    }
  }
}
</script>
<style lang="scss" scoped>
.select-space {
  box-sizing: border-box;
  height: 900rpx;
  overflow: auto;
  padding: 42rpx 12rpx 0 42rpx;
  .title {
    font-size: 34rpx;
    font-weight: 600;
    color: #333;
    text-align: center;
  }
  .info {
    margin: 12rpx 0rpx 12rpx 0rpx;
  }
  .list-panel {
    padding-bottom: 6rpx;
  }
  .item {
    width: 152rpx;
    height: 60rpx;
    line-height: 60rpx;
    margin: 0 20rpx 16rpx 0;
    text-align: center;
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
    white-space: nowrap;
    border-radius: 30rpx;
    background: #f0f2f6;
    &.active {
      background: #d1deff;
      color: #4378ff;
    }
  }
  .space-content {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
  }
}
.space-popup-foot {
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 46rpx 24rpx 49rpx;
  .space-popup-foot-btn {
    width: 50%;
    height: 70rpx;
    line-height: 70rpx;
    text-align: center;
    font-size: 30rpx;
    font-weight: 400;
    border: 1px solid #4378ff;
  }
  .reset {
    color: #3278ff;
    border-top-left-radius: 40rpx;
    border-bottom-left-radius: 40rpx;
  }
  .confirm {
    background: #3278ff;
    color: #fff;
    border-top-right-radius: 40rpx;
    border-bottom-right-radius: 40rpx;
  }
}
</style>
