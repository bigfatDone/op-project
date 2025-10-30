<template>
  <view>
    <view class="package-category-options">
      <view v-for="(item, index) in optionList" :key="index">
        <view class="package-category-options-title">{{ item.title }}</view>
        <view class="package-category-options-content">
          <view
            class="option-btn"
            :class="{ active: needCodes.includes(items.code) }"
            :style="{ background: needCodes.includes(items.code) ? item.color : '#f5f5f5' }"
            v-for="(items, indexs) in item.list"
            :key="indexs"
            @click="selectCategory(items)"
          >
            <u-icon name="checkmark-circle" color="#333" size="13" v-if="needCodes.includes(items.code)"></u-icon>
            <text class="option-text">{{ items.name }}</text>
          </view>
        </view>
      </view>
    </view>
    <view class="package-category-content">
      <view class="budget-quotation-content-li" v-for="(item, index) in needList" :key="index">
        <view class="main">
          <view class="head" :style="{ backgroundColor: item.color }">
            <view v-if="!disabled"></view>
            <view class="op-flex-xy-center op-flex-1">
              <view class="op-flex-xy-center"><sl-icon :name="item.icon" size="20" color="#333"></sl-icon></view>
              <text class="op-m-l-10">{{ item.name }}需求</text>
            </view>
            <view @click="handleDeleteCategory(index)" v-if="!disabled"><u-icon name="trash" color="#333" size="20"></u-icon></view>
          </view>
          <view class="content" v-if="item.show">
            <view class="content-th">
              <view class="content-td">类别</view>
              <view class="content-td">数量</view>
              <view class="content-td">市场价(元)</view>
              <view class="content-td" v-if="item.code === 'changguizhucai'">单项小计(元)</view>
            </view>
            <view class="content-tr" v-for="(items, indexs) in item.children" :key="indexs">
              <view class="content-tr-td">
                <template v-if="['qitajiaju', 'qitadianqi'].includes(items.code)">
                  <u-input placeholder="名称" border="bottom" v-model="items.name"></u-input>
                </template>
                <template v-else>{{ items.name }}</template>
              </view>
              <view class="content-tr-tdinput">
                <u-input
                  inputAlign="center"
                  maxlength="4"
                  type="digit"
                  placeholder="无需求"
                  border="bottom"
                  :disabled="disabled"
                  v-model="items.columnOptionValue.number"
                  @input="onInput($event, index, indexs, 'number')"
                ></u-input>
                {{ items.columnOptionValue.unitName }}
              </view>
              <view class="content-tr-tdinput">
                <u-input
                  inputAlign="center"
                  maxlength="6"
                  type="digit"
                  placeholder="无需求"
                  border="bottom"
                  :disabled="disabled"
                  v-model="items.columnOptionValue.price"
                  @input="onInput($event, index, indexs, 'price')"
                ></u-input>
                元
              </view>
              <view class="content-tr-td op-text-center" v-if="item.code === 'changguizhucai'">
                {{ getChangguizhucaiTotal(items.columnOptionValue) }}
              </view>
            </view>
            <view class="content-total">小计：{{ getTotal(index) || 0 }} 元</view>
            <view class="content-zx-total">装修总计：{{ getZXTotal(index) || 0 }}/{{ parseInt(totalBudget * 10000) || 0 }} 元</view>
          </view>
        </view>
        <view class="toggle" @click="handleToggle(index)">
          {{ item.show ? '收起' : '展开' }}
          <u-icon :name="item.show ? 'arrow-up' : 'arrow-down'" size="15" color="#ab8e74"></u-icon>
        </view>
      </view>
    </view>
    <view class="package-category-summary" v-if="needList.length">
      <view class="summary-main">
        <view class="summary-main-item" v-for="(item, index) in optionListTotal" :key="index">
          <view class="summary-main-item-left">{{ item.title }}</view>
          <view class="summary-main-item-right">{{ item.total }}元</view>
        </view>
      </view>
      <view class="summary-total">
        合计
        <text class="summary-total-number">{{ summary }}元</text>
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
    },
    totalBudget: {
      type: Number,
      default: 0
    },
    type: {
      type: String,
      default: 'add'
    }
  },
  data() {
    return {
      optionList: [
        {
          title: '基装:',
          color: '#fbdbde',
          codes: ['maopi', 'jingzhuang'],
          list: [],
          total: 0
        },
        {
          title: '主材:',
          color: '#fff2ca',
          codes: ['changguizhucai', 'qitazhucai'],
          list: [],
          total: 0
        },
        {
          title: '定制家具电器:',
          color: '#d9e1f4',
          codes: ['chugui', 'yigui', 'mumen', 'huqiang', 'weiyu', 'jiaju', 'dianqi', 'qita'],
          list: [],
          total: 0
        }
      ], // 分类选项
      needIndexs: [], // 已选项的下标数组
      needCodes: [], // 已选项的code数组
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
  computed: {
    summary() {
      return this.optionListTotal.reduce((prev, next) => {
        return prev + next.total
      }, 0)
    },
    optionListTotal() {
      const list = deepClone(this.optionList)

      list.forEach((item1) => {
        this.needList.forEach((item2) => {
          if (item1.codes.includes(item2.code)) {
            item1.total += item2.total || 0
          }
        })
      })
      return list
    }
  },
  methods: {
    async quotationDemandGetInitInfo() {
      const { status, data, message } = await this.$http('pricePackage/quotationDemandGetInitInfo', { quotationType: 'oboli' })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      let sort = 0
      this.optionList.forEach((item1) => {
        data.forEach((item2) => {
          if (item2.code === 'jizhuang') {
            item2.children.forEach((item3) => {
              if (item1.codes.includes(item3.code)) {
                console.log('item3', item3)
                item1.list.push({
                  ...item3,
                  children: [item3],
                  icon: this.iconObj[item3.code],
                  color: item1.color,
                  show: true,
                  sort: sort++
                })
              }
            })
          }
          if (item1.codes.includes(item2.code)) {
            item1.list.push({ ...item2, icon: this.iconObj[item2.code], color: item1.color, show: true, sort: sort++ })
            if (this.type === 'add' && item1.title === '定制家具电器:') {
              this.needCodes.push(item2.code)
              this.needList.push({ ...item2, icon: this.iconObj[item2.code], color: item1.color, show: true, sort: sort++ })
            }
          }
        })
      })
    },
    async quotationDemandGetInfo(id) {
      const { status, data, message } = await this.$http('pricePackage/quotationDemandGetInfo', { planId: id })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      const optionList = deepClone(this.optionList)
      let sort = 0
      optionList.forEach((item1, index) => {
        data.forEach((item2) => {
          if (!index && item2.code === 'jizhuang') {
            item2.children.forEach((item3) => {
              const newItem = deepClone(item3)
              const sortValue = sort++
              if (item2.selected) {
                if (newItem.columnOptionValue.number && newItem.columnOptionValue.price) {
                  this.needCodes.push(item3.code)
                  this.needList.push({
                    ...item3,
                    children: [item3],
                    icon: this.iconObj[item3.code],
                    color: item1.color,
                    show: true,
                    sort: sortValue
                  })
                }
              }
              delete newItem.selected
              newItem.children = newItem.children.map((items) => {
                items.columnOptionValue.number = null
                items.columnOptionValue.price = null
                return items
              })
              console.log(item1)
              item1.list.push({
                ...newItem,
                children: [newItem],
                icon: this.iconObj[newItem.code],
                color: item1.color,
                show: true,
                sort: sortValue
              })
            })
          } else if (item1.codes.includes(item2.code)) {
            const newItem = deepClone(item2)
            const sortValue = sort++
            if (item2.selected) {
              this.needCodes.push(item2.code)
              this.needList.push({ ...item2, icon: this.iconObj[item2.code], color: item1.color, show: true, sort: sortValue })
            }
            delete newItem.selected
            newItem.children = newItem.children.map((items) => {
              items.columnOptionValue.number = null
              items.columnOptionValue.price = null
              return items
            })
            item1.list.push({ ...newItem, icon: this.iconObj[newItem.code], color: item1.color, show: true, sort: sortValue })
          }
        })
      })
      this.needList = this.needList.sort((a, b) => {
        return a.sort - b.sort
      })
      this.needList.forEach((item) => {
        item.total = item.children.reduce((prev, next) => {
          prev += (+next.columnOptionValue.number || 0) * (+next.columnOptionValue.price || 0)
          return prev
        }, 0)
      })
      this.$set(this, 'optionList', optionList)
    },
    async initData(id) {
      if (id) {
        this.needList = []
        this.needCodes = []
        this.optionList = this.optionList.map((item) => {
          return { ...item, list: [] }
        })
        this.quotationDemandGetInfo(id)
      } else {
        this.quotationDemandGetInitInfo()
      }
    },
    clearData() {
      this.needList = []
      this.needCodes = []
      this.optionList = this.optionList.map((item) => {
        return { ...item, list: [] }
      })
      this.quotationDemandGetInitInfo()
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
          return items.columnOptionValue.number && items.columnOptionValue.price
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
        item.list.forEach((items) => {
          if (!needCode.includes(items.code)) {
            needList.push(items)
          }
        })
      })
      return needList
    },
    onInput(e, index, indexs, key) {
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
        const total = this.needList[index].children.reduce((prev, next) => {
          prev += (+next.columnOptionValue.number || 0) * (+next.columnOptionValue.price || 0)
          return prev
        }, 0)
        this.$set(this.needList[index].children[indexs]['columnOptionValue'], key, text)
        this.$set(this.needList[index], 'total', total)
      })
    },
    getChangguizhucaiTotal(item) {
      return item.number && item.price ? +item.number * +item.price : 0
    },
    getTotal(currentIndex) {
      let total = 0
      total = this.needList[currentIndex].children.reduce((prev, next) => {
        prev += (+next.columnOptionValue.number || 0) * (+next.columnOptionValue.price || 0)
        return prev
      }, 0)
      return total
    },
    getZXTotal(currentIndex) {
      let total = 0
      if (currentIndex === 0) {
        total = this.needList[currentIndex].children.reduce((prev, next) => {
          prev += (+next.columnOptionValue.number || 0) * (+next.columnOptionValue.price || 0)
          return prev
        }, 0)
        return total
      }
      this.needList.forEach((item, index) => {
        if (index <= currentIndex) {
          total += item.children.reduce((prev, next, index) => {
            prev += (+next.columnOptionValue.number || 0) * (+next.columnOptionValue.price || 0)
            return prev
          }, 0)
        }
      })
      return total
    },
    selectCategory(item) {
      if (this.disabled) {
        return
      }
      if (this.needCodes.includes(item.code)) {
        this.needCodes = this.needCodes.filter((nc) => {
          return item.code !== nc
        })
        this.needList = this.needList.filter((nl) => {
          return item.code !== nl.code
        })
      } else {
        this.needCodes.push(item.code)
        this.needList.push({ ...deepClone(item), show: true })
        this.needList = this.needList.sort((a, b) => {
          return a.sort - b.sort
        })
      }
    },
    handleToggle(index) {
      this.needList[index]['show'] = !this.needList[index]['show']
      if (this.disabled) {
        return
      }
      // this.$emit('save')
    },
    handleDeleteCategory(index) {
      this.needCodes.splice(index, 1)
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
  padding: 12rpx 24rpx 0 24rpx;
  .budget-quotation-content-li {
    margin-bottom: 24rpx;
    .main {
      border-radius: 10rpx;
      overflow: hidden;
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        color: #333;
        padding: 24rpx;
      }
      .content {
        background: #fff;
        .content-th {
          display: flex;
          align-items: center;
          justify-content: space-around;
          text-align: center;
          font-size: 26rpx;
        }
        .content-td {
          flex: 1;
          line-height: 60rpx;
        }
        .content-tr {
          display: flex;
          align-items: center;
          justify-content: space-around;
          padding: 0 12rpx;
          .content-tr-td {
            flex: 1;
            padding-right: 12rpx;
          }
          .content-tr-tdinput {
            flex: 1;
            display: flex;
            align-items: center;
          }
        }
        .content-total {
          text-align: right;
          padding: 12rpx;
          font-size: 28rpx;
          font-weight: 400;
        }
        .content-zx-total {
          text-align: right;
          padding: 12rpx;
          font-size: 26rpx;
          font-weight: 400;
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
.package-category-summary {
  margin: 24rpx;
  padding: 24rpx;
  background: #fff;
  border-radius: 10rpx;
  .summary-main {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    .summary-main-item {
      width: 50%;
      display: flex;
      align-items: center;
      margin-bottom: 12rpx;
      .summary-main-item-left {
        width: 55%;
        text-align: right;
        font-size: 26rpx;
      }
      .summary-main-item-right {
        width: 45%;
        padding-left: 12rpx;
        color: #ab8e74;
      }
    }
  }
  .summary-total {
    text-align: right;
    .summary-total-number {
      padding-left: 12rpx;
      font-size: 32rpx;
      color: #ab8e74;
      font-weight: 600;
    }
  }
}
.package-category-options {
  background: #fff;
  padding: 0 0 0 24rpx;
  font-size: 28rpx;
  font-weight: 400;
  .package-category-options-title {
    margin-bottom: 24rpx;
  }
  .package-category-options-content {
    display: flex;
    flex-wrap: wrap;
    margin-bottom: 12rpx;
    .option-btn {
      margin-bottom: 16rpx;
      margin-right: 16rpx;
      padding: 16rpx 38rpx;
      display: flex;
      align-items: center;
      justify-content: center;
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
      font-weight: 500;
    }
  }
}
</style>
