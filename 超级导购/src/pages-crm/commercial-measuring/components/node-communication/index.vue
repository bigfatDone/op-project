<template>
  <view>
    <view class="selected-orders" v-if="serviceOrderList.length">
      <view class="selected-order">
        <view class="selected-order-title">已选服务单:</view>
        <view class="selected-order-item">
          <template v-for="(item, index) in serviceOrderList">
            <view class="item" v-if="item.selected" :key="index">
              <text class="op-brand" :class="['op-' + item.brand]"></text>
              <text class="op-category" :class="['op-' + item.category]"></text>
            </view>
          </template>
        </view>
      </view>
      <view class="selected-modify" @click="modifyServiceOrder">修改</view>
    </view>
    <space-form @biClick="biClick" ref="spaceForm"></space-form>
    <view class="budget">
      <view class="op-flex-y-center">
        <sl-icon name="zhengtiyusuan" size="36rpx" color="#333"></sl-icon>
        <text class="required">*</text>
        <text class="title">整体预算</text>
      </view>
      <view class="op-flex-y-center">
        <u-input
          placeholder="请输入金额"
          border="none"
          type="digit"
          inputAlign="right"
          fontSize="26rpx"
          :clearable="false"
          v-model="budget"
        ></u-input>
        <text class="unit">元</text>
      </view>
    </view>
    <fixedFooter type="communication" @handle="footHandle"></fixedFooter>
    <u-popup :show="showPopup" :safeAreaInsetBottom="false" :closeOnClickOverlay="false" round="20rpx" mode="center" @close="closePopup">
      <view class="communication-popup">
        <view class="popup-title">选择服务单</view>
        <checkbox-group class="popup-checkbox-group" @change="checkboxChange">
          <view class="checkbox-item" v-for="(item, index) in serviceOrderList" :key="index">
            <label class="op-flex-y-center">
              <checkbox
                class="checkbox round default"
                color="#4378ff"
                shape="circle"
                :checked="item.selected"
                :value="item.orderId"
              ></checkbox>
              <text class="op-brand" :class="['op-' + item.brand]"></text>
              <text class="op-category" :class="['op-' + item.category]"></text>
              <text>{{ item.customerStatusText }}</text>
            </label>
          </view>
        </checkbox-group>
        <view class="popup-confirm">
          <view size="mini" class="button" @click="confirmServiceOrder">确定</view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import fixedFooter from '../fixed-footer'
import spaceForm from './form'
export default {
  components: { spaceForm, fixedFooter },
  props: {
    serviceId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      showPopup: false,
      isEdit: false,
      budget: null,
      checkServiceOrderIds: [], // 选中的服务单id数组
      serviceOrderList: [] // 服务单列表
    }
  },
  methods: {
    biClick() {
      this.$emit('biClick', 'measure_communication')
    },
    // 初始化字典
    async initData(data = null) {
      // 获取服务单
      await this.getOrderMeasureRelationList()
      if (data?.measure_communication?.content) {
        this.checkServiceOrderIds = this.serviceOrderList
          .filter((item) => {
            return item.selected
          })
          .map((item) => {
            return item.orderId
          })
        this.budget = +data.measure_communication.content.budget
        this.$refs.spaceForm.initData(data.measure_communication.content.form)
      } else {
        this.serviceOrderList.forEach((item) => {
          item.selected = true
          this.checkServiceOrderIds.push(item.orderId)
        })
        this.$refs.spaceForm.initData()
      }
      this.showPopup = true
    },
    async getOrderMeasureRelationList() {
      const { status, data, message } = await this.$http('customer/getOrderMeasureRelationList', { serviceId: this.serviceId })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.serviceOrderList =
        data.map((item) => {
          if (this.checkServiceOrderIds.length) {
            item.selected = this.checkServiceOrderIds.includes(item.orderId)
          }
          return item
        }) || []
    },
    async modifyServiceOrder() {
      await this.getOrderMeasureRelationList()
      this.showPopup = true
    },
    closePopup() {
      this.showPopup = false
    },
    checkboxChange(e) {
      this.checkServiceOrderIds = e.detail.value
    },
    confirmServiceOrder() {
      this.biClick()
      if (!this.checkServiceOrderIds.length) {
        this.$Toast('请选择服务单')
        return
      }
      const taskIds = this.serviceOrderList
        .filter((item, index) => {
          if (this.checkServiceOrderIds.includes(item.orderId)) {
            this.serviceOrderList[index]['selected'] = true
            return true
          } else {
            this.serviceOrderList[index]['selected'] = false
            return false
          }
        })
        .map((item) => {
          return item.instanceTaskId
        })
      uni.$emit('getTaskIds', taskIds)
      this.$emit('order', this.checkServiceOrderIds)
      this.showPopup = false
    },
    footHandle(type, check = true) {
      this.biClick()
      let formArr = []
      if (check && type === 'next') {
        formArr = this.$refs.spaceForm.getFormArr(check)
        if (!formArr.length) {
          return
        }
        const categoryObj = {
          category_chugui: {
            selected: false,
            has: false,
            tips: '橱柜服务单必须添加厨房空间'
          },
          category_weiyu: {
            selected: false,
            has: false,
            tips: '卫浴服务单必须添加卫浴空间'
          }
        }
        let tips = ''
        // 设置已选的服务单的状态
        this.serviceOrderList.forEach((item) => {
          if (item.selected && categoryObj[item.category]) {
            categoryObj[item.category]['selected'] = true
          }
        })
        // 设置已选但未添加对应空间的状态
        formArr.forEach((item) => {
          if (item.category && categoryObj[item.category] && categoryObj[item.category]['selected']) {
            categoryObj[item.category]['has'] = true
          }
        })
        const check = Object.values(categoryObj).every((item) => {
          if (item.selected && !item.has) {
            tips = item.tips
            return false
          }
          return true
        })
        if (!check) {
          this.$Toast(tips)
          return
        }
        if (!this.budget) {
          this.$Toast('请输入整体预算')
          return
        }
      } else if (type === 'save') {
        formArr = this.$refs.spaceForm.getFormArr(false)
      }
      this.$emit('handle', 'measure_communication', type, { form: formArr, budget: this.budget })
    }
  }
}
</script>

<style lang="scss" scoped>
.selected-orders {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 24rpx;
  font-weight: 400;
  color: #333;
  .selected-order {
    display: flex;
    align-items: center;
    font-size: 26rpx;
    font-weight: 500;
    color: #333;
    padding-bottom: 8rpx;
    .selected-order-title {
      width: 180rpx;
    }
    .selected-order-item {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      .item {
        margin: 0 0 8rpx 12rpx;
      }
    }
  }
  .selected-modify {
    width: 80rpx;
    color: #4378ff;
    font-size: 28rpx;
    font-weight: 600;
  }
}
.budget {
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-radius: 12rpx;
  padding: 24rpx;
  overflow: hidden;
  box-sizing: border-box;
  .title {
    font-size: 34rpx;
    font-weight: 600;
    color: #333;
    display: flex;
    align-items: center;
    line-height: 48rpx;
  }
  .required {
    color: red;
  }
  .required,
  .unit {
    margin-left: 24rpx;
  }
}
.communication-popup {
  width: 560rpx;
  box-sizing: border-box;
  padding: 60rpx 0 50rpx 0;
  position: relative;
  .popup-close {
    position: absolute;
    top: 24rpx;
    right: 24rpx;
  }
  .popup-title {
    text-align: center;
    font-size: 36rpx;
    font-weight: 500;
    color: #333;
  }
  .popup-checkbox-group {
    display: flex;
    align-items: center;
    flex-direction: column;
    padding: 36rpx;
    .checkbox-item {
      margin-top: 24rpx;
      font-size: 28rpx;
      font-weight: 400;
      color: #666;
      .checkbox {
        transform: scale(0.7);
        margin-right: 36rpx;
      }
      .op-brand {
        font-size: 28rpx;
      }
    }
  }
  .popup-confirm {
    margin-top: 24rpx;
    text-align: center;
    .button {
      background: #4378ff;
      color: #fff;
      border-radius: 45rpx;
      width: 380rpx;
      display: inline-block;
      padding: 20rpx 0;
    }
  }
}
</style>
