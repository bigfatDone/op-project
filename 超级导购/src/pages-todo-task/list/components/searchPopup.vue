<template>
  <view class="order-standard-products__search-popup">
    <u-popup :show="showPopup" @close="close" mode="bottom" :safeAreaInsetBottom="false" bgColor="rgba(0,0,0,0.3)">
      <view class="popup-close-box" @click="close">
        <view class="popup-close">
          <u-icon name="close" size="25" color="#fff"></u-icon>
        </view>
      </view>
      <view class="search-popup">
        <u-collapse ref="collapse" :border="false" :value="['0', '1', '2', '4']">
          <u-collapse-item :border="false" title="任务范围" name="0">
            <view class="search-options op-flex-y-center op-flex-wrap">
              <view
                v-for="(item, index) in dicObj.taskScopeList"
                :key="index"
                class="option"
                :class="{ active: searchParams.scope === item.value }"
                :style="{ fontSize: calculateFontSize(item.label) }"
                @click="handleSelect('scope', item)"
              >
                {{ item.label }}
              </view>
            </view>
          </u-collapse-item>
          <u-collapse-item :border="false" title="任务节点" name="1">
            <view class="search-options op-flex-y-center op-flex-wrap">
              <view
                v-for="(item, index) in dicObj.taskNodeList"
                :key="index"
                class="option"
                :class="{ active: searchParams.standardTaskCode === item.value }"
                :style="{ fontSize: calculateFontSize(item.label) }"
                @click="handleSelect('standardTaskCode', item)"
              >
                {{ item.label }}
              </view>
            </view>
          </u-collapse-item>
          <u-collapse-item :border="false" title="客户确认状态" name="2">
            <view class="search-options op-flex-y-center op-flex-wrap">
              <view
                v-for="(item, index) in dicObj.confirmStatusList"
                :key="index"
                class="option"
                :class="{ active: searchParams.contractConfirmStatus === item.value }"
                :style="{ fontSize: calculateFontSize(item.label) }"
                @click="handleSelect('contractConfirmStatus', item)"
              >
                {{ item.label }}
              </view>
            </view>
          </u-collapse-item>
          <u-collapse-item :border="false" title="品牌品类" name="3">
            <view class="search-options op-flex-y-center op-flex-wrap">
              <view
                v-for="(item, index) in brandCategoryList"
                :key="index"
                class="option"
                :class="{
                  active: (!item.brand && !item.category && !brandCategoryCode) || brandCategoryCode === `${item.brand}-${item.category}`
                }"
                :style="{ fontSize: calculateFontSize(item.brandName + item.categoryName) }"
                @click="handleSelect('brandCategory', item)"
              >
                {{ item.bcName }}
              </view>
            </view>
          </u-collapse-item>
          <u-collapse-item :border="false" title="任务到达时间" name="4">
            <view class="search-time-options op-flex-xy-center op-flex-between op-flex-wrap">
              <view class="search-option" @click="toSelectDateTime('createDtS')">
                {{ formatDate(params.createDtS) || '选择开始时间' }}
              </view>
              <view class="search-option" @click="toSelectDateTime('createDtE')">
                {{ formatDate(params.createDtE) || '选择结束时间' }}
              </view>
            </view>
          </u-collapse-item>
        </u-collapse>
      </view>
      <view class="search-handle">
        <view class="button reset-button" @click="reset">重置</view>
        <view class="button confirm-button" @click="confirm">确定</view>
      </view>
      <u-datetime-picker
        v-if="showDatetimePicker"
        :show="showDatetimePicker"
        :value="params[pickerKey]"
        :closeOnClickOverlay="true"
        @close="showDatetimePicker = false"
        @cancel="showDatetimePicker = false"
        @confirm="dateTimeConfirm"
        mode="date"
      ></u-datetime-picker>
    </u-popup>
  </view>
</template>
<script>
import { getFlexPerchLength, formatDate } from '@/utils/tools'
import { mapGetters } from 'vuex'

export default {
  props: {
    params: {
      type: Object,
      default: () => {
        return {}
      }
    },
    dicObj: {
      type: Object,
      default: () => {}
    }
  },
  data() {
    return {
      showPopup: false,
      searchParams: {},
      showDatetimePicker: false,
      pickerKey: 'createDtS'
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    brandCategoryList() {
      const bc = this?.userInfo?.brandCategoryList.map((item) => {
        return { bcName: item.brandName + item.categoryName, ...item }
      })
      return [{ brand: '', category: '', bcName: '全部' }, ...bc]
    },
    brandCategoryCode() {
      const { brand, category } = this.searchParams
      if (!brand && !category) {
        return ''
      }
      return `${brand}-${category}`
    },
    // 客户确认状态
    confirmStatusList() {
      return this.dicObj['confirmStatusList'] || []
    }
  },
  watch: {
    params(val) {
      this.searchParams = val
    }
  },
  async mounted() {},
  methods: {
    formatDate,
    getFlexPerchLength,
    show() {
      this.searchParams = this.$deepClone(this.params)
      this.showPopup = true
    },
    close() {
      this.$emit('close')
      this.showPopup = false
    },
    toSelectDateTime(type) {
      this.pickerKey = type
      this.$nextTick(() => {
        this.showDatetimePicker = true
      })
      this.$forceUpdate()
    },
    setCreateTime(begin, timestamp) {
      let time = begin ? '00:00:00' : '23:59:59'
      time = new Date(`${this.formatDate(timestamp, 'yyyy/MM/dd')} ${time}`).valueOf()
      return time
    },
    dateTimeConfirm({ value }) {
      this.params[this.pickerKey] = this.setCreateTime(this.pickerKey.indexOf('begin') > -1, value)
      this.showDatetimePicker = false
      if (this.params.createDtS > this.params.createDtE) {
        uni.showToast({
          title: '开始时间不能大于结束时间',
          icon: 'none'
        })
        this.params.createDtE = this.params.createDtS
        return
      }
    },
    // 选择筛选面板数据
    handleSelect(key, item) {
      if (key === 'brandCategory') {
        const { brand, category } = this.searchParams
        const brandCode = item.brand
        const categoryCode = item.category
        if (brand === brandCode && category === categoryCode) {
          this.searchParams.brand = ''
          this.searchParams.category = ''
        } else {
          this.searchParams.brand = brandCode
          this.searchParams.category = categoryCode
        }
      } else {
        const { value } = item
        // 单选
        if (this.params[key] === value) {
          this.searchParams[key] = ''
        } else {
          this.searchParams[key] = value
        }
      }
    },
    // 重置参数
    reset() {
      this.$emit('reset')
      this.close()
    },
    // 确认选择
    confirm() {
      console.log('this.searchParams', this.searchParams)
      this.$emit('confirm', this.searchParams)
      this.close()
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '22rpx'
      if (str && str.length > 5) {
        fontSize = '20rpx'
      }
      if (str && str.length > 6) {
        fontSize = '18rpx'
      }
      return fontSize
    }
  }
}
</script>
<style lang="scss" scoped>
.popup-close-box {
  width: 100%;
  height: 80rpx;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 0 20rpx;
  box-sizing: border-box;
  .popup-close {
    display: inline-block;
    padding: 10rpx;
    border-radius: 50rpx;
    background: rgba(0, 0, 0, 0.4);
  }
}
.order-standard-products__search-popup {
  .search-popup {
    background: #fff;
    height: calc(100vh - 200rpx);
    border-radius: 28rpx 28rpx 0 0;
    overflow: hidden;
    overflow-y: auto;
    padding: 24rpx 36rpx 0 36rpx;
    box-sizing: border-box;
    .search-options {
      .option {
        box-sizing: border-box;
        padding: 0 10rpx;
        width: 30%;
        margin: 0 1.5% 16rpx 1.5%;
        height: 70rpx;
        line-height: 70rpx;
        text-align: center;
        font-size: 24rpx;
        font-weight: 400;
        color: #666;
        background: #eee;
        border-radius: 38rpx;
      }
      .active {
        background: #e9f1fc;
        color: #4378ff;
      }
      .brand {
        background-color: #4367ff;
        color: #fff;
      }
    }

    .search-time-options {
      .search-option {
        box-sizing: border-box;
        padding: 0 10rpx;
        width: 49%;
        height: 70rpx;
        line-height: 70rpx;
        text-align: center;
        font-size: 24rpx;
        font-weight: 400;
        color: #666;
        background: #eee;
        border-radius: 38rpx;
      }
    }
  }
}
.search-handle {
  background: #fff;
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  .button {
    width: 40%;
    height: 80rpx;
    line-height: 80rpx;
    border-radius: 40rpx;
    text-align: center;
    font-size: 32rpx;
    font-weight: 400;
  }
  .confirm-button {
    background: #3278ff;
    color: #fff;
  }
  .reset-button {
    color: #3278ff;
    background: #d2deff;
    margin-right: 20rpx;
  }
}
</style>
