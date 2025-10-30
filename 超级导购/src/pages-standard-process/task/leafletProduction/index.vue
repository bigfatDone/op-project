<template>
  <view class="leaflet-product">
    <view class="leaflet-product-collapse" v-if="dataList.length">
      <view class="leaflet-product-collapse-item" v-for="(item, index) in dataList" :key="index">
        <sl-collapse :customStyle="collapseStyle" showLine @change="collapseChange(index)">
          <template #title>
            <view class="collapse-title">
              <view>{{ item.title }}</view>
              <view>{{ item.no }}</view>
            </view>
          </template>
          <template #line>
            <view class="collapse-line" v-if="item.stepsList.length && !item.toggler">
              <view class="collapse-line-item">
                <view class="dots"></view>
                <view class="name">{{ item.stepsList[0]['name'] }}</view>
              </view>
              <view class="date">{{ $u.timeFormat(item.stepsList[0].operateDt, 'yyyy-mm-dd hh:MM') }}</view>
            </view>
          </template>
          <template #content>
            <view class="collapse-content" v-if="item.toggler">
              <view class="steps" v-for="(items, indexs) in item.stepsList" :key="indexs">
                <view class="steps-item">
                  <view class="step-item-left">
                    <view class="dots"></view>
                    <template v-if="indexs !== item.stepsList.length - 1">
                      <view class="left-allline"></view>
                    </template>
                    <!-- <view class="step-item-left-active" v-if="item.current >= indexs">
                      <sl-icon name="case-xuanze" color="#fff" size="20rpx"></sl-icon>
                    </view>
                    <view class="step-item-left-noactive" v-else>
                      <view class="noactive-line"></view>
                      <view class="noactive-round"></view>
                      <view class="noactive-line" v-if="indexs !== item.stepsList.length - 1"></view>
                    </view>
                    <template v-if="indexs !== item.stepsList.length - 1">
                      <view class="left-line" :style="{ background: item.current >= indexs ? '#4378ff' : '#e5e5e5' }"></view>
                      <view class="left-line" :style="{ background: item.current > indexs ? '#4378ff' : '#e5e5e5' }"></view>
                    </template> -->
                  </view>

                  <view class="step-item-right">
                    <view class="step-item-right-top">
                      <view class="name">{{ items.name }}</view>
                      <view class="date">{{ $u.timeFormat(items.operateDt, 'yyyy-mm-dd hh:MM') }}</view>
                    </view>
                    <view class="step-item-right-content">{{ items.content }}</view>
                  </view>
                </view>
              </view>
            </view>
          </template>
        </sl-collapse>
      </view>
    </view>
    <u-empty v-else icon="http://cdn.uviewui.com/uview/empty/data.png"></u-empty>
    <!-- 需求变更按钮 -->
    <AlterationBtn
      :serviceId="orderSimpleInfo.serviceInfo.id"
      :orderId="orderId"
      :taskName="query.title"
      :source="query.standardTaskCode"
      :brand="orderSimpleInfo.brand"
      :category="orderSimpleInfo.category"
    ></AlterationBtn>
  </view>
</template>

<script>
import AlterationBtn from '@/pages-standard-process/customer-detail/components/AlterationBtn.vue'
export default {
  components: { AlterationBtn },
  data() {
    return {
      orderId: '',
      dataList: [],
      orderSimpleInfo: {},
      query: {}
    }
  },
  computed: {
    collapseStyle() {
      return {
        margin: '0',
        padding: '0'
      }
    }
  },
  methods: {
    async collapseChange(i) {
      this.dataList[i]['toggler'] = !this.dataList[i]['toggler']
    },
    async getStepsList(id) {
      const { status, data } = await this.$http('standardProcess/factoryOrderDetail', { productionOrderId: id })
      if (!status || !data) {
        return []
      }
      const list = data.sort((a, b) => {
        return b.operateDt - a.operateDt
      })
      return list
    },
    async getOrderInfo() {
      const { status, data } = await this.$http('standardProcess/factoryOrderList', [this.orderId])
      if (!status || !data) {
        this.$Toast('获取详情失败')
        return
      }
      this.dataList = await Promise.all(
        data.map(async (item, index) => {
          const stepsList = await this.getStepsList(item.id)
          return {
            id: item.id,
            title: `订单${index + 1}`,
            no: item.productionOrderContractNo,
            current: 0,
            stepsList,
            toggler: false
          }
        })
      )
    },
    // 获取服务单详情
    async getOrderSimpleInfo() {
      try {
        if (!this.orderId) {
          return
        }
        const { status, data, message } = await this.$http('customer/orderSimpleInfo', {
          orderId: this.orderId,
          telEncrypt: true
        })
        if (!status) {
          this.$Toast(message || '合同信息加载失败')
          return
        }
        this.orderSimpleInfo = data
      } catch (error) {
        console.error('获取服务单详情', error)
      }
    }
  },
  onLoad(query) {
    this.orderId = query.orderId
    this.query = query
    this.getOrderInfo()
    this.getOrderSimpleInfo()
  },
  onUnload() {}
}
</script>
<style lang="scss" scoped>
.leaflet-product {
  padding: 24rpx;
  .leaflet-product-collapse {
    .leaflet-product-collapse-item {
      background: #fff;
      border-radius: 16rpx;
      margin-bottom: 24rpx;
      .collapse-title {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 28rpx;
        font-weight: 400;
        color: #333;
      }
      .collapse-line {
        padding: 24rpx;
        display: flex;
        align-items: center;
        justify-content: space-between;
        .collapse-line-item {
          display: flex;
          align-items: center;
          .name {
            margin-left: 24rpx;
          }
        }
      }
      .collapse-content {
        padding: 24rpx;
        .steps {
          .steps-item {
            display: flex;
            justify-content: center;
            align-items: flex-start;
            .step-item-left {
              position: relative;
              width: 40rpx;
              display: flex;
              align-items: center;
              justify-content: center;
              flex-direction: column;
              margin-right: 42rpx;
              transform: translateY(20rpx);
              .step-item-left-active {
                width: 40rpx;
                height: 40rpx;
                background: #4378ff;
                border-radius: 40rpx;
                display: flex;
                align-items: center;
                justify-content: center;
              }
              .left-allline {
                width: 8rpx;
                height: 220rpx;
                background: #e4ecff;
              }
              .left-line {
                width: 4rpx;
                height: 100rpx;
              }
              .step-item-left-noactive {
                display: flex;
                align-items: center;
                justify-content: center;
                flex-direction: column;
                .noactive-line {
                  width: 4rpx;
                  height: 10rpx;
                  background: #e5e5e5;
                }
                .noactive-round {
                  width: 16rpx;
                  height: 16rpx;
                  background: #e5e5e5;
                  border-radius: 16rpx;
                }
              }
            }
            .step-item-right {
              height: 220rpx;
              padding-bottom: 10rpx;
              flex: 1;
              .step-item-right-top {
                display: flex;
                align-items: center;
                justify-content: space-between;
                height: 60rpx;
                line-height: 60rpx;
              }
              .step-item-right-date {
                font-size: 24rpx;
                font-weight: 400;
                height: 30rpx;
                color: #999;
              }
              .step-item-right-title {
                font-size: 30rpx;
                font-weight: 600;
                color: #4378ff;
                height: 60rpx;
                line-height: 60rpx;
              }
              .step-item-right-content {
                box-sizing: border-box;
                margin-top: 16rpx;
                padding: 10rpx 20rpx;
                height: 140rpx;
                border-radius: 8rpx;
                font-size: 28rpx;
                background-image: linear-gradient(270deg, #ffffff 0%, #efefef 100%);
              }
            }
          }
        }
      }
    }
  }
  .dots {
    width: 16rpx;
    height: 16rpx;
    background: #4378ff;
    border: 5rpx solid #c6d6ff;
    border-radius: 16rpx;
  }
  .name {
    font-size: 28rpx;
    font-weight: 500;
    color: #4378ff;
  }
  .date {
    color: #999;
    font-size: 24rpx;
  }
}
</style>
