<template>
  <view class="parameter-comparison">
    <view class="op-flex op-flex-center package-comparison-float" id="scroll-container" v-if="houseArea || houseType || totalBudget">
      <view class="op-flex float-content">
        <view class="op-m-r-base" v-if="houseArea">{{ houseArea }}m²</view>
        <view class="op-m-r-base" v-if="houseType">{{ houseType }}</view>
        <view v-if="totalBudget">总预算{{ totalBudget }}w</view>
      </view>
    </view>
    <scroll-view class="scroll-panel" :style="{ height: scrollHeight }" scroll-y="true">
      <view class="parameter-comparison-content">
        <view class="parameter-comparison-empty" v-if="!packageIdList.length">
          <u-empty mode="list" text="暂无套餐对比数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
        </view>
        <template v-else>
          <view class="table-left" v-if="rightDataList.length">
            <view class="table-left-title">需求项</view>
            <view>
              <view class="table-left-content" v-for="(item, index) in dataList" :key="index">
                <view class="table-left-content-category" :style="{ backgroundColor: tableLeftColor[item.spaceCode] }">
                  {{ item.spaceName }}
                </view>
                <view>
                  <view class="table-left-content-td" v-for="(items, indexs) in item.compareColumnList" :key="indexs">
                    {{ items.demandName }}
                  </view>
                </view>
              </view>
            </view>
          </view>
          <scroll-view scroll-x="true" class="table-right" style="white-space: nowrap; width: calc(100% - 243rpx)">
            <template v-for="(item, index) in rightDataList">
              <template v-if="index === 0">
                <view class="table-right-tr" :key="index">
                  <view class="table-right-title">{{ item.name }}</view>
                  <view class="table-right-td" v-for="(items, indexs) in item.comparePackageList" :key="indexs">
                    <!-- {{ `${items.packageNumber || 0}${items.unitName || ''}` }} -->
                    {{ items.packageNumber ? items.packageNumber + items.unitName : `-` }}
                  </view>
                </view>
              </template>
              <template v-else>
                <view class="table-right-tr package" :key="index">
                  <view class="table-right-title package-title">
                    <view class="package-del" @click="deletePackage(index)">
                      <u-icon name="close" color="#fff" size="8"></u-icon>
                    </view>
                    {{ item.name }}
                  </view>
                  <template v-if="item && item.comparePackageList && item.comparePackageList.length">
                    <view class="table-right-td package" v-for="(items, indexs) in item.comparePackageList" :key="indexs">
                      <text v-if="items && items.difference && (items.difference > 0 || items.difference < 0)">
                        {{ items.packageNumber ? items.packageNumber + items.unitName : `0${items.unitName}` }}
                      </text>
                      <text v-else>-</text>
                      <template v-if="items && !items.amount && items.difference">
                        <text style="color: #e33333" v-if="items.difference > 0">(超{{ items.difference + items.unitName }})</text>
                        <text style="color: #ffa500" v-if="items.difference < 0">(余{{ -items.difference + items.unitName }})</text>
                      </template>
                    </view>
                  </template>
                </view>
              </template>
            </template>
          </scroll-view>
        </template>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { deepClone } from '@/utils/tools'
// 套餐对比
export default {
  data() {
    return {
      planId: '',
      packageIdList: [],
      dataList: [],
      rightDataList: [],
      tableLeftColor: {
        maopi: '#fbdbde',
        jingzhuang: '#fbdbde',
        changguizhucai: '#fff2ca',
        qitazhucai: '#fff2ca',
        chugui: '#d9e1f4',
        yigui: '#d9e1f4',
        mumen: '#d9e1f4',
        huqiang: '#d9e1f4',
        weiyu: '#d9e1f4',
        jiaju: '#d9e1f4',
        dianqi: '#d9e1f4',
        qita: '#d9e1f4',
        chuguishengji: '#d9e1f4',
        yiguishengji: '#d9e1f4',
        jiajushegnji: '#d9e1f4'
      },
      scrollHeight: `calc(100vh - 68rpx)`,
      houseArea: null,
      houseType: '',
      totalBudget: null
    }
  },
  computed: {},
  methods: {
    async initData() {
      if (!this.planId || !this.packageIdList.length) {
        return
      }
      const params = {
        planId: this.planId,
        packageIdList: this.packageIdList
      }
      const { status, data } = await this.$http('pricePackage/generateDemandCompare', params, { loading: '数据加载中...' })
      if (!status) {
        this.$Toast('数据获取失败')
        return
      }
      // this.dataList = [...data, { spaceName: '合计', compareColumnList: [{ demandName: '价格' }] }]
      this.dataList = [...data]
      // 根据传入的packageIdList得到滑动列表长度为packageIdList.length + 1,packageIdList子集顺序就是套餐实际顺序
      const rightDataList = this.packageIdList.map((item) => {
        const newItem = {
          id: '',
          name: '',
          code: '',
          comparePackageList: []
        }
        return newItem
      })
      rightDataList.unshift({
        id: '',
        name: '客户需求',
        code: '',
        comparePackageList: []
      })
      const comparePackageList = []
      const rightDataKeys = []
      // 组件右则滑动列表
      data.forEach((item) => {
        item.compareColumnList.forEach((item1) => {
          item1.comparePackageList.forEach((item2) => {
            if (rightDataKeys.length !== this.packageIdList.length) {
              // 补全套餐名字
              rightDataKeys.push({ packageName: item2?.packageName || '', packageCode: item2.packageCode })
            }
            item2.unitName = item1.unitName
          })
          item1.comparePackageList.unshift({ packageNumber: item1.demandNumber, unitName: item1.unitName })
          comparePackageList.push(item1.comparePackageList)
        })
      })
      rightDataKeys.unshift({ packageName: '客户需求', packageCode: '' })
      rightDataList.forEach((item, index) => {
        item.name = rightDataKeys[index]['packageName'] || ''
        item.code = rightDataKeys[index]['packageCode'] || ''
        comparePackageList.forEach((items) => {
          item.comparePackageList.push(items[index])
        })
      })
      this.rightDataList = rightDataList
      console.log('rightDataList', rightDataList)
      // await this.getDemandComparePrice()
    },
    async getDemandComparePrice() {
      const params = {
        planId: this.planId,
        packageIdList: this.packageIdList
      }
      const { status, data } = await this.$http('pricePackage/getDemandComparePrice', params, { loading: '数据加载中...' })
      if (!status) {
        this.$Toast('数据获取失败')
        return
      }
      const dataObj = {}
      data.forEach((item) => {
        dataObj[item.packageCode] = item
      })
      console.log('dataObj', dataObj)
      // const rightDataList = deepClone(this.rightDataList)
      this.rightDataList.forEach((item) => {
        if (item.code) {
          item.comparePackageList.push({
            packageNumber: dataObj[item.code]['totalPrice'].toFixed(2),
            unitName: '元',
            difference: dataObj[item.code]['totalPrice'],
            amount: true
          })
        } else {
          item.comparePackageList.push({
            packageNumber: 0,
            unitName: 0
          })
        }
      })
      console.log('rightDataList', this.rightDataList)
    },
    deletePackage(index) {
      this.rightDataList.splice(index, 1)
    },
    // 初始化滚动组件高度
    async setScollTop() {
      const caseScrollList = await this.$u.getRect('#scroll-container')
      this.scrollHeight = `calc(100vh - ${caseScrollList.bottom}px - 68rpx)`
    }
  },
  onLoad(query) {
    this.planId = query?.planId
    this.packageIdList = query?.packageIdList && query.packageIdList.split(',')
    console.log('query=', query)
    this.houseArea = query?.houseArea
    this.houseType = query?.houseType
    this.totalBudget = query?.totalBudget
    this.setScollTop()
    this.initData()
  }
}
</script>

<style lang="scss" scoped>
.parameter-comparison {
  .parameter-comparison-content {
    display: flex;
    .parameter-comparison-empty {
      width: 100%;
      height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .table-left {
      width: 243rpx;
      .table-left-title {
        width: 243rpx;
        height: 100rpx;
        line-height: 100rpx;
        background: #8c7457;
        text-align: center;
        color: #fff;
        font-size: 30rpx;
        font-weight: 600;
      }
      .table-left-content {
        display: flex;
        .table-left-content-category {
          padding: 0 16rpx;
          writing-mode: vertical-lr;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #d9e1f4;
          color: #333;
          font-size: 30rpx;
          font-weight: 600;
        }
        .table-left-content-td {
          width: 170rpx;
          font-size: 28rpx;
          font-weight: 400;
          padding: 0 30rpx;
          box-sizing: border-box;
          min-height: 100rpx;
          display: flex;
          align-items: center;
          justify-content: flex-start;
          border-right: 1rpx solid #d8d8d8;
          border-bottom: 1rpx solid #d8d8d8;
          white-space: nowrap;
          word-break: keep-all;
          overflow: hidden;
          text-overflow: ellipsis;
        }
      }
    }
    .table-right {
      .table-right-title {
        display: flex;
        align-items: center;
        justify-content: center;
        white-space: pre-wrap;
        background: #c99962;
        width: 160rpx;
        padding: 0 20rpx;
        height: 100rpx;
        font-size: 30rpx;
        font-weight: 600;
        color: #fff;
        box-sizing: border-box;
      }
      .table-right-tr {
        width: 160rpx;
        display: inline-block;
      }
      .table-right-td {
        width: 160rpx;
        height: 100rpx;
        box-sizing: border-box;
        display: flex;
        align-items: center;
        justify-content: center;
        border-right: 1rpx solid #d8d8d8;
        border-bottom: 1rpx solid #d8d8d8;
        font-size: 28rpx;
        font-weight: 400;
        color: #333;
      }
      .package {
        width: 240rpx;
        .package-title {
          width: 240rpx;
          background: #81504f;
          position: relative;
          .package-del {
            position: absolute;
            top: 0;
            right: 0;
            background: #c0a7a7;
            padding: 7rpx;
          }
        }
      }
    }
  }
}
.scroll-panel {
  display: flex;
}

.package-comparison-float {
  padding-bottom: 10rpx;
  .float-content {
    background: #fff;
    border-style: solid;
    border-width: 2px;
    border-color: transparent;
    border-bottom-color: #f2f2f2;
    border-left-color: #f2f2f2;
    border-right-color: #f2f2f2;
    border-radius: 10rpx;
    padding: 5rpx 30rpx;
    .float-content-label {
      font-size: 28rpx;
    }
  }
}
</style>
