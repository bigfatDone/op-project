<template>
  <!-- 送货安装详情 -->
  <div class="deliver-install-detail">
    <u-tabs
      :list="tabsList"
      :scrollable="false"
      :current="tabsIndex"
      :activeStyle="{ color: '#4378FF' }"
      inactive-color="#333333"
      lineColor="#4378ff"
      :bold="false"
      @change="changeTabs"
      ref="tabs"
    ></u-tabs>
    <div
      v-if="
        !isEmpty && !loading && (deliveryInstallInfo.progressList.length || deliveryInstallInfo.orderProgressList.length || imgList.length)
      "
      class="content op-m-lg op-bg-fff"
    >
      <template v-if="deliveryInstallInfo && ['deliveryDispatch', 'installDispatch'].includes(currentType)">
        <div v-if="deliveryInstallInfo.system === 'TIMS'">
          <div v-for="(item, index) in deliveryInstallInfo.orderProgressList" :key="index">
            <div class="op-m-b-base op-color-333">{{ item.productionOrderContractNo }}</div>
            <template v-if="item.progressList.length">
              <u-steps :current="item.progressList.length" direction="column" activeColor="#4367ff">
                <u-steps-item v-for="(item1, index1) in item.progressList" :key="index1">
                  <div slot="desc">
                    <div class="step-title op-flex">
                      {{ item1.dealDate }}
                      <div class="user-name">{{ item1.dealUserName }}</div>
                    </div>
                    <div class="step-phase op-p-y-base">{{ item1.dealPhase }}</div>
                    <div class="step-desc">{{ item1.dealDesc || '' }}</div>
                  </div>
                </u-steps-item>
              </u-steps>
            </template>
            <div v-else class="op-color-999 op-font-sm op-m-l-lg op-m-b-base">
              暂无{{ currentType === 'deliveryDispatch' ? '送货' : '安装' }}预约
            </div>
          </div>
        </div>

        <div v-if="deliveryInstallInfo.system === 'GF'">
          <u-steps :current="deliveryInstallInfo.progressList.length" direction="column" activeColor="#4367ff">
            <u-steps-item v-for="(item, index) in deliveryInstallInfo.progressList" :key="index">
              <div slot="desc">
                <div class="step-title op-flex">
                  {{ item.dealDate }}
                  <div class="user-name">{{ item.dealUserName }}</div>
                </div>
                <div class="step-phase op-p-y-base">{{ item.dealPhase }}</div>
                <div class="step-desc">{{ item.dealDesc || '' }}</div>
              </div>
            </u-steps-item>
          </u-steps>
        </div>
      </template>

      <template v-if="['deliveryImage', 'installImage'].includes(currentType)">
        <div class="op-m-b-lg">更新时间：{{ lastUpdDate || '' }}</div>
        <div v-if="imgList.length" class="op-flex op-flex-wrap">
          <image v-for="(item, index) in imgList" :key="index" :src="item" @click="previewImage(index)" class="album-img"></image>
        </div>
        <div v-else class="op-color-999 op-font-sm op-m-l-lg">暂无{{ currentType === 'deliveryImage' ? '送货' : '安装' }}图</div>
      </template>
    </div>

    <template>
      <view v-if="loading" class="op-flex-xy-center" style="height: 80vh">
        <u-loading-icon color="#4367ff"></u-loading-icon>
      </view>
      <u-empty v-if="isEmpty" mode="list" text="暂无数据" icon="https://mtdsosscdn.oppein.com/empty/list.png"></u-empty>
    </template>
  </div>
</template>
<script>
export default {
  data() {
    return {
      businessMap: {
        deliveryDispatch: 'shipmentProgressList',
        deliveryImage: 'shipmentImgList',
        installDispatch: 'installProgressList',
        installImage: 'installImgList'
      },
      tabsList: [
        { name: '送货预约', type: 'deliveryDispatch' },
        { name: '送货图', type: 'deliveryImage' },
        { name: '安装预约', type: 'installDispatch' },
        { name: '安装图', type: 'installImage' }
      ],
      tabsIndex: 0,
      shipmentProgressList: [],
      shipmentImgList: [],
      installProgressList: [],
      installImgList: [],
      // 送货/安装信息
      deliveryInstallInfo: {
        system: '',
        progressList: [],
        orderProgressList: []
      },
      query: [],
      isEmpty: false,
      loading: false,
      isRefresh: false
    }
  },
  computed: {
    currentType() {
      return this.tabsList[this.tabsIndex].type
    },
    // progressList() {
    //   return 'deliveryDispatch' === this.currentType ? this.shipmentProgressList : this.installProgressList
    // },
    imgList() {
      const list = 'deliveryImage' === this.currentType ? this.shipmentImgList : this.installImgList
      const result = []
      list.forEach((item) => {
        result.push(...item.images)
      })
      return result
    },
    lastUpdDate() {
      const list = 'deliveryImage' === this.currentType ? this.shipmentImgList : this.installImgList
      return list.length ? list[list.length - 1].lastUpdDate : ''
    }
  },
  methods: {
    async changeTabs({ index }) {
      this.tabsIndex = index
      if (['deliveryDispatch', 'installDispatch'].includes(this.currentType)) {
        await this.getProgress()
      } else {
        await this.getImgList()
      }
    },
    async getProgress() {
      this.isEmpty = false
      this.deliveryInstallInfo = {
        system: '',
        progressList: [],
        orderProgressList: []
      }
      if (!this.query.mainContractNo || !this.query.serviceOrderId) {
        this.isEmpty = true
        return
      }
      const api = 'deliveryDispatch' === this.currentType ? 'customer/deliveryDispatch' : 'customer/installDispatch'
      this.loading = true
      const { status, data } = await this.$http(api, {
        mainContractNo: this.query.mainContractNo,
        serviceOrderId: this.query.serviceOrderId,
        type: 'B'
      })
      this.loading = false
      if (!status || !data) {
        this.isEmpty = true
        return
      }
      this.deliveryInstallInfo = data
    },
    async getImgList() {
      this.isEmpty = false
      if (!this.query.mainContractNo || !this.query.serviceOrderId) {
        this.isEmpty = true
        return
      }
      if (!this.isRefresh && this[this.businessMap[this.currentType]].length) {
        return
      }
      const api = 'deliveryImage' === this.currentType ? 'customer/deliveryImage' : 'customer/installImage'
      this.loading = true
      const { status, data } = await this.$http(api, {
        mainContractNo: this.query.mainContractNo,
        serviceOrderId: this.query.serviceOrderId
      })
      this.loading = false
      if (!status || !data || !data.length) {
        this.isEmpty = true
        return
      }
      this[this.businessMap[this.currentType]] = data
    },
    previewImage(index) {
      uni.previewImage({
        current: index,
        urls: this.imgList
      })
    }
  },
  async onLoad(query) {
    this.query = query
    if (query.mainContractNo) {
      this.query.mainContractNo = decodeURIComponent(query.mainContractNo)
    }
    let tabIndex = 0
    if (query.type) {
      tabIndex = this.tabsList.findIndex((item) => {
        return item.type === query.type
      })
      tabIndex = tabIndex >= 0 ? tabIndex : 0
    }
    if (this.query.mainContractNo && this.query.serviceOrderId) {
      this.changeTabs({ index: tabIndex })
    } else {
      this.isEmpty = true
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    this.isRefresh = true
    await this.changeTabs({ index: this.tabsIndex })
    uni.stopPullDownRefresh()
    this.isRefresh = false
  }
}
</script>
<style lang="scss" scoped>
.deliver-install-detail {
  overflow: hidden;
  .content {
    padding: 30rpx 40rpx;
    border-radius: 12rpx;
    .step-title {
      font-size: 24rpx;
      color: #909399;
      .user-name {
        margin-left: 40rpx;
      }
    }
    .step-phase {
      font-size: 28rpx;
      color: #666;
    }
    .step-desc {
      padding-bottom: 30rpx;
      font-size: 24rpx;
      color: #606266;
    }
    .album-img {
      margin: 0 12rpx 12rpx 0;
      width: 194rpx;
      height: 194rpx;
    }
  }
}
</style>
