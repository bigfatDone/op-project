<template>
  <view>
    <view class="package-category-options">
      <template>
        <view
          class="option-btn"
          :class="{ active: needIndexs.includes(index) }"
          v-for="(item, index) in optionList"
          :key="index"
          @click="selectCategory(item, index)"
        >
          <u-icon name="checkmark-circle-fill" color="#fff" size="13" v-if="needIndexs.includes(index)"></u-icon>
          <text class="option-text">{{ item.name }}</text>
        </view>
      </template>
    </view>
    <view class="package-category-content">
      <view class="budget-quotation-content-li" v-for="(item, index) in needList" :key="index">
        <view class="main">
          <view class="head">
            <view v-if="!disabled"></view>
            <view class="op-flex-xy-center op-flex-1">
              <view class="op-flex-xy-center"><sl-icon :name="item.icon" size="20" color="#fff"></sl-icon></view>
              <text class="op-m-l-10">{{ item.name }}需求</text>
            </view>
            <view @click="handleDeleteCategory(index)" v-if="!disabled"><u-icon name="trash" color="#fff" size="20"></u-icon></view>
          </view>
          <view class="content" v-if="item.show">
            <sl-cell :border="false" padding="12rpx 24rpx">
              <view class="content-title">
                <view class="content-title-text">数量</view>
                <view class="content-title-text">单价</view>
                <view class="content-title-text" style="wdith: 20%">单位</view>
              </view>
            </sl-cell>
            <sl-cell :border="false" padding="12rpx 24rpx" v-for="(items, indexs) in item.children" :key="indexs">
              <view class="op-flex-y-center" slot="title">
                <text class="op-m-r-10">{{ items.name }}</text>
                <view v-if="items.columnOptionValue.remark" @click="showRemark(items.columnOptionValue.remark)">
                  <u-icon name="info-circle" color="#ab8e74" size="15"></u-icon>
                </view>
              </view>
              <view class="op-flex-y-center">
                <view class="content-input">
                  <u-input
                    inputAlign="center"
                    type="digit"
                    placeholder="无需求"
                    border="bottom"
                    :disabled="disabled"
                    v-model="items.columnOptionValue.number"
                    @input="onInput($event, index, indexs)"
                  ></u-input>
                </view>
                <view class="content-input">
                  <u-input
                    inputAlign="center"
                    type="digit"
                    placeholder="单价"
                    border="bottom"
                    :disabled="disabled"
                    v-model="items.columnOptionValue.number"
                    @input="onInput($event, index, indexs)"
                  ></u-input>
                </view>
                <view class="content-unit">{{ items.columnOptionValue.unitName }}</view>
                <!-- <view slot="right" class="op-p-l-10">{{ items.columnOptionValue.unitName }}</view> -->
              </view>
            </sl-cell>
            <sl-cell :border="false" padding="12rpx 24rpx">
              <view class="content-subtotal">
                小计：
                <text class="content-subtotal-number">{{ subtotalMoney(index) }}元</text>
              </view>
            </sl-cell>
          </view>
        </view>
        <view class="toggle" @click="handleToggle(index)">
          {{ item.show ? '收起' : '展开' }}
          <u-icon :name="item.show ? 'arrow-up' : 'arrow-down'" size="15" color="#ab8e74"></u-icon>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { deepClone } from '@/utils/tools'
export default {
  props: {
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      optionList: [], // 分类选项
      needIndexs: [], // 已选项的下标数组
      needList: [], // 已选项
      iconObj: {
        chugui: 'chugui1',
        yigui: 'yigui1',
        mumen: 'mumen1',
        taimeihejinmen: 'taimeihejinmen',
        huqiangban: 'huqiangban',
        weiyu: 'weiyu1',
        jiaju: 'jiaju',
        zhuangjiamen: 'zhuangjiamen1',
        jinshumenchuang: 'jinshumenchuang',
        ruanzhuangchuanglian: 'ruanzhuang',
        youcai: 'youcai'
      }
    }
  },
  methods: {
    async quotationDemandGetInitInfo() {
      const { status, data, message } = await this.$http('pricePackage/quotationDemandGetInitInfo', {})
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.optionList = (data || []).map((item, index) => {
        return { ...item, icon: this.iconObj[item.code], show: true }
      })
    },
    async quotationDemandGetInfo(id) {
      const { status, data, message } = await this.$http('pricePackage/quotationDemandGetInfo', { planId: id })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.optionList = (data || []).map((item, index) => {
        const newItem = deepClone(item)
        if (newItem.selected) {
          this.needIndexs.push(index)
          this.needList.push({ ...item, icon: this.iconObj[item.code], show: true })
        }
        delete newItem.selected
        newItem.children = newItem.children.map((items) => {
          items.columnOptionValue.number = null
          return items
        })
        return { ...newItem, icon: this.iconObj[item.code], show: true }
      })
    },
    async initData(id) {
      if (id) {
        this.optionList = []
        this.needList = []
        this.quotationDemandGetInfo(id)
      } else {
        this.quotationDemandGetInitInfo()
      }
    },
    returnData() {
      if (!this.needList.length) {
        this.$Toast('请选购品类')
        return false
      }
      // 组装数据，把未添加的分类合并到已添加数组
      // 取出已选的分类的code
      let tips = ''
      const needCode = this.needList.map((item) => {
        const has = item.children.some((items) => {
          return items.columnOptionValue.number
        })
        if (!has) {
          tips = `${item.name}需求项至少输入一个需求`
        }
        return item.code
      })
      if (tips) {
        this.$Toast(tips)
        return false
      }
      const needList = deepClone(this.needList)
      this.optionList.forEach((item) => {
        if (!needCode.includes(item.code)) {
          needList.push(item)
        }
      })
      return needList
    },
    onInput(e, index, indexs) {
      this.$nextTick(() => {
        // 限制只能输入一个.和2位小数
        let text = e.match(/^[\d|0]*(\.?\d{0,2})/g)[0] || ''
        // 当只输入.的时候前面补0
        if (text === '.') {
          text = '0.'
        }
        // 不能是01，02等0开头的值
        if (text.length === 2 && text.indexOf('.') < 0 && text[0] === '0') {
          text = text[1]
        }
        if (text === '0.00') {
          text = '0.01'
        }
        this.needList[index].children[indexs]['columnOptionValue']['number'] = text
      })
    },
    subtotalMoney(index) {
      let money = 0
      this.needList[index].children.forEach((item) => {
        const m = item.columnOptionValue.number ? +item.columnOptionValue.number : 0
        //let p = item.columnOptionValue.price ? +item.columnOptionValue.price : 0
        money += m // * (item.columnOptionValue.price || 0)
      })
      return money
    },
    selectCategory(item, index) {
      if (this.disabled) {
        return
      }
      if (this.needIndexs.includes(index)) {
        this.needIndexs = this.needIndexs.filter((ni) => {
          return ni !== index
        })
        this.needList = this.needList.filter((need) => {
          return item.code !== need.code
        })
      } else {
        this.needIndexs.push(index)
        this.needList.push({ ...deepClone(item), show: true })
      }
    },
    handleToggle(index) {
      this.needList[index]['show'] = !this.needList[index]['show']
      if (this.disabled) {
        return
      }
      this.$emit('save')
    },
    handleDeleteCategory(index) {
      this.needIndexs.splice(index, 1)
      this.needList.splice(index, 1)
    },
    showRemark(remark) {
      this.$Toast(remark)
    }
  }
}
</script>

<style lang="scss" scoped>
.package-category-content {
  padding: 24rpx;
  .budget-quotation-content-li {
    margin-bottom: 24rpx;
    .main {
      border-radius: 10rpx;
      overflow: hidden;
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: #ab8e74;
        color: #fff;
        padding: 24rpx;
      }
      .content {
        background: #fff;
        .content-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex: 1;
          color: #ab8e74;
          .content-title-text {
            width: 40%;
            text-align: center;
          }
        }
        .content-input {
          width: 40%;
          padding: 0 10rpx;
        }
        .content-unit {
          width: 20%;
          text-align: center;
        }
        .content-subtotal {
          text-align: right;
          .content-subtotal-number {
            color: #ab8e74;
            font-size: 30rpx;
          }
        }
      }
    }
    .toggle {
      padding: 24rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ab8e74;
      font-size: 26rpx;
      background: #fff;
    }
  }
}
.package-category-options {
  background: #fff;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  padding: 0 0 16rpx 24rpx;
  .option-btn {
    margin-bottom: 16rpx;
    margin-right: 16rpx;
    padding: 16rpx 38rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f5f5f5;
    border-radius: 40rpx;
    color: #333;
    .option-text {
      font-size: 24rpx;
      font-weight: 400;
      margin-left: 4rpx;
    }
  }
  .active {
    padding: 16rpx 24rpx;
    background: #81504f;
    font-weight: 500;
    color: #fff;
  }
}
</style>
