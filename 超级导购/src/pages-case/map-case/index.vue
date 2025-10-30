<template>
  <view class="op-height-100vh op-flex-column">
    <sl-navbar searchType="DESIGN_CASE"></sl-navbar>
    <div class="op-p-x-lg op-p-y-base op-bg-fff">
      <div class="top-tab op-flex-xy-center">
        <div class="tab active op-flex-1">全国样板间</div>
        <div class="tab op-flex-1" @click="toLocalCase">本地案例</div>
      </div>
    </div>
    <div class="setting op-bg-fff op-flex-y-center">
      <div class="op-flex-1 op-flex-y-center location">
        <text>位置：</text>
        <text>{{ map.name || '未定位' }}</text>

        <SelectCity ref="SelectCityRef" :regionIsShow="false" @regionChange="confirmCityData" />

        <div class="select-btn" @click="showSelectCity">点击切换</div>
      </div>
      <div class="order-by-panel op-flex" v-if="toggle">
        <div
          class="order-by"
          @click="orderByClick('createTime')"
          :class="{
            desc: orderBy.createTime === true,
            asc: orderBy.createTime === false
          }"
        >
          最新
        </div>
        <div
          class="order-by"
          @click="orderByClick('hot')"
          :class="{
            desc: orderBy.hot === true,
            asc: orderBy.hot === false
          }"
        >
          人气
        </div>
      </div>
    </div>
    <!-- 地图 -->
    <map
      class="map"
      :class="[toggle ? 'hide' : 'op-flex-1']"
      name="map"
      :scale="map.scale"
      :longitude="map.longitude"
      :latitude="map.latitude"
      :markers="markers"
    ></map>

    <!-- 下方面板 -->
    <div class="content op-bg-fff">
      <div class="op-flex-y-center op-flex-between op-p-b-base">
        <div class="title">{{ locationShowName || '总体概况' }}</div>
        <div class="toggle op-flex-xy-center" @click="mapToggle">
          {{ toggle ? '收起' : '展开' }}
          <u-icon :name="toggle ? 'arrow-down' : 'arrow-up'"></u-icon>
        </div>
      </div>
      <div class="op-flex">
        <div class="op-flex-1 op-flex-y-center">
          <image :src="picture.yangbanfang" class="icon-image" />
          <text class="text">样板房</text>
          <text class="number">{{ sampleHousesTotal }}</text>
          <text class="unit">家</text>
        </div>
        <div class="op-flex-1 op-flex-y-center">
          <image :src="picture.xiaoqutuku" class="icon-image" />
          <text class="text">小区图库</text>
          <text class="number">{{ communityLibraryTotal }}</text>
          <text class="unit">家</text>
        </div>
      </div>
    </div>
    <div id="list-box" :class="[toggle ? 'op-flex-1' : '']">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
      ></sl-b-case-scroll-list>
    </div>
  </view>
</template>
<script>
import SelectCity from './components/select-city.vue'
import { getLocation, coordinateToAddress, uniRequestPromise } from '@/utils/uniapi'
import { handlePathV2 } from '@/utils/tools'
import { AMAP_KEYS } from '@/utils/_var.js'
let timmer = null
function adcodeToCoordinate({ adcode, name }) {
  // https://lbs.amap.com/api/webservice/guide/api/georegeo/
  return new Promise(async (resolve, reject) => {
    const amapKey = AMAP_KEYS[Math.round(Math.random() * (AMAP_KEYS.length - 1))]
    const params = {
      output: 'json',
      key: amapKey,
      subdistrict: 0,
      keywords: name,
      filter: adcode.substring(0, 6)
    }
    try {
      const { infocode, districts } = await uniRequestPromise({
        url: 'https://restapi.amap.com/v3/config/district',
        params
      })
      if (infocode === '10000') {
        resolve({ status: true, message: '地址转换成功', districts })
      } else {
        resolve({ status: false, message: '地址转换失败' })
      }
    } catch (error) {
      reject({ status: false, error })
      console.error('adcodeToCoordinate error', error)
    }
  })
}
export default {
  components: {
    SelectCity
  },
  data() {
    return {
      picture: {
        xiaoqutuku: handlePathV2({
          path: 'sale-tool-frontend/images/xiaoqutuku.png',
          process: 30,
          ossIsPro: true
        }),
        yangbanfang: handlePathV2({
          path: 'sale-tool-frontend/images/yangbanfang.png',
          process: 30,
          ossIsPro: true
        })
      },
      toggle: false,
      map: {
        name: '',
        // 地图缩放等级
        scale: 4,
        // 地图中心点
        longitude: '',
        latitude: ''
      },
      // orderby中属性默认为lastUpdateTime，其中任意不为null时，desc赋值为当前值
      orderBy: {
        // 最新
        createTime: null,
        // 人气
        hot: null
      },
      loading: 'loadmore',
      params: {
        region: '',
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        tags: [{ typeCode: 'anliyewuleixing', code: 'quanguoyangbanjian' }],
        orderBy: 'lastUpdateTime',
        desc: true,
        scope: 'all',
        marketCode: 'OP-YG0', // 限制只能查出一事业部的数据
        pageNo: 1,
        pageSize: 20,
        activityIds: '',
        upShelf: 'ONLINE'
      },
      dataList: [],
      total: 0,
      scrollHeight: '35vh',
      markers: [],
      sampleHousesTotal: 0,
      communityLibraryTotal: 0
    }
  },
  methods: {
    toLocalCase() {
      this.$jumpTo({ name: 'local-case', params: { region: this.params.region } })
    },
    orderByClick(type) {
      Object.keys(this.orderBy).forEach((key) => {
        if (key === type) {
          if (this.orderBy[key] === null) {
            this.orderBy[key] = true
          } else if (this.orderBy[key] === true) {
            this.orderBy[key] = false
          } else {
            this.orderBy[key] = null
          }
        } else {
          this.orderBy[key] = null
        }
      })
      // 延时重新加载列表
      if (timmer) {
        clearTimeout(timmer)
      }
      timmer = setTimeout(() => this.getCaseList(), 300)
    },
    showSelectCity() {
      console.log('this.$refs.SelectCityRef', this.$refs.SelectCityRef)
      this.$refs.SelectCityRef.show()
    },
    // 选择省市区回调
    async confirmCityData(data) {
      console.log('confirmCityData', data)
      this.params.region = (data && data.id) || ''
      this.map.name = data.pidsName
        .replace('.市辖区', '')
        .replace(/中国\.|省|市|区|县/g, '')
        .replace(/\./g, '-')
      let name = data.name
      if (name === '市辖区') {
        const tmp = data.pidsName.split('.')
        name = tmp[tmp.length - 2]
      }
      const { status, districts } = await adcodeToCoordinate({ adcode: data.id, name })
      if (status && districts[0]) {
        const [lng, lat] = districts[0].center.split(',')
        this.map.longitude = lng
        this.map.latitude = lat
      } else {
        this.$Toast('地址转换失败')
      }
      this.getSampleCount()
      this.getCaseList()
    },
    mapToggle() {
      this.toggle = !this.toggle
      if (!this.toggle) {
        this.scrollHeight = '35vh'
      } else {
        this.$nextTick(async function () {
          const listBox = await this.$u.getRect('#list-box')
          // console.log('listBox', listBox)
          this.scrollHeight = listBox.height + 'px'
        })
      }
    },
    async getCaseList(pageNo = 1) {
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      if (this.orderBy.createTime !== null) {
        this.params.orderBy = 'createTime'
        this.params.desc = this.orderBy.createTime
      } else if (this.orderBy.hot !== null) {
        this.params.orderBy = 'hot'
        this.params.desc = this.orderBy.hot
      } else {
        this.params.orderBy = 'lastUpdateTime'
        this.params.desc = true
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getCaseListV2', this.params)
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).map((x) => ({
        ...x,
        image: x.coverImg
      }))
      // this.recommendData = data.recommendData
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getCaseList(this.params.pageNo + 1)
      }
    },
    async getSampleCount() {
      const { status, data } = await this.$http('case/getSampleCount', {
        region: this.params.region || ''
      })
      if (!status) {
        return
      }
      this.markers = data
        .filter((x) => x.sampleHousesTotal !== 0 || x.communityLibraryTotal !== 0)
        .map((x) => {
          return {
            id: Number(x.id),
            width: 10,
            height: 15,
            latitude: x.lat,
            longitude: x.lng,
            label: {
              content:
                x.name +
                (x.sampleHousesTotal ? `\n样板房 ${x.sampleHousesTotal}家` : '') +
                (x.communityLibraryTotal ? `\n小区图库 ${x.communityLibraryTotal}套` : ''),
              fontSize: 9,
              borderRadius: 5,
              borderWidth: 1,
              borderColor: '#ffffff',
              padding: 5,
              bgColor: '#47BB5D',
              // bgColor: 'rgba(71,187,93,0.9)',
              color: '#ffffff'
            }
          }
        })
      this.sampleHousesTotal = data.reduce((total, x) => total + x.sampleHousesTotal, 0)
      this.communityLibraryTotal = data.reduce((total, x) => total + x.communityLibraryTotal, 0)
      if (this.map.name && this.markers.length === 1) {
        this.map.scale = 12
        this.markers[0].latitude = this.map.latitude
        this.markers[0].longitude = this.map.longitude
      }
    }
  },
  async onLoad() {
    const { latitude, longitude } = await getLocation()
    this.map.longitude = longitude || 113.27324
    this.map.latitude = latitude || 23.15792
    if (latitude && longitude) {
      const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
      if (status) {
        // 4全国，6省，9区
        this.map.scale = 11
        this.params.region = `${regeocode.addressComponent.adcode}000000`
        this.$refs.SelectCityRef.initValue(this.params.region)
        this.map.name = ['province', 'city', 'district']
          .map((x) => regeocode.addressComponent[x])
          .join('-')
          .replace(/省|市|区|县/g, '')
        const { status: status2, districts } = await adcodeToCoordinate({
          adcode: regeocode.addressComponent.adcode,
          name: regeocode.addressComponent.district
        })
        if (status2) {
          const [lng, lat] = districts[0].center.split(',')
          this.map.longitude = lng
          this.map.latitude = lat
        }
      }
    }
    this.getSampleCount()
    this.getCaseList()
  }
}
</script>
<style lang="scss" scoped>
.map {
  width: 750rpx;
  margin: -24rpx 0;
  // transition: all 0.1s;
  &.hide {
    height: 0;
    margin: 0 0;
  }
}
.top-tab {
  height: 80rpx;
  border-radius: 40rpx;
  background-color: #e8ebf2;
  padding: 6rpx;
  box-sizing: border-box;
  .tab {
    font-size: 28rpx;
    color: $main-color;
    text-align: center;
    height: 68rpx;
    line-height: 68rpx;
    border-radius: 40rpx;

    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    color: #7686af;
    &.active {
      background-color: #fff;
      color: $main-color;
    }
  }
}
.setting {
  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 28rpx;
  padding: 24rpx 36rpx;
  color: #333333;
  position: relative;
  z-index: 1;
  border-bottom-left-radius: 24rpx;
  border-bottom-right-radius: 24rpx;
}
.order-by {
  width: 80rpx;
  margin-left: 40rpx;
  position: relative;
  &::before,
  &::after {
    content: '';
    position: absolute;
    right: 0;
    width: 0;
    height: 0;
    border-style: solid;
    z-index: 1;
  }
  &::before {
    top: calc(50% - 10rpx);
    border-width: 0 8rpx 8rpx 8rpx;
    border-color: transparent transparent #bababa transparent;
  }
  &::after {
    bottom: calc(50% - 10rpx);
    border-width: 8rpx 8rpx 0 8rpx;
    border-color: #bababa transparent transparent transparent;
  }
  &.desc::after {
    border-top-color: $main-color;
  }
  &.asc::before {
    border-bottom-color: $main-color;
  }
}
.select-btn {
  background-color: $main-color;
  height: 54rpx;
  line-height: 54rpx;
  border-radius: 27rpx;
  color: #fff;
  padding: 0 16rpx;
  margin-left: 20rpx;

  font-family: PingFangSC-Regular;
  font-weight: 400;
  font-size: 24rpx;
}
.content {
  width: 750rpx;
  // height: 162rpx;
  box-sizing: border-box;
  background: #ffffff;
  border-radius: 24rpx;
  padding: 36rpx;
  margin-top: -24rpx;
  position: relative;
  // z-index: 1;
  .title {
    height: 48rpx;
    line-height: 48rpx;
    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 34rpx;
    color: #333333;
  }
  .toggle {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
  }
  .icon-image {
    width: 30rpx;
    height: 30rpx;
    background-color: #eee;
    margin-right: 12rpx;
  }
  .text {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    margin-right: 8rpx;
  }
  .number {
    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 30rpx;
    color: $main-color;
    margin-right: 4rpx;
  }
  .unit {
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
    color: #666666;
  }
}
</style>
