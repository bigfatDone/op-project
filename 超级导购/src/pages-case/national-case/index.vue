<template>
  <view class="op-flex-column" :class="[isComponent ? 'op-height-100' : 'op-height-100vh']">
    <!-- <sl-navbar searchType="DESIGN_CASE"></sl-navbar> -->
    <scroll-view style="width: 100%; background-color: #fff" :scroll-x="true">
      <view class="catalog op-flex-y-center">
        <view
          class="catalog-item"
          v-for="(item, index) in catalogListShow"
          :key="index"
          :class="{ active: index === currentCatalogIndex }"
          @click="currentCatalogIndexChange(index)"
        >
          {{ item.name }}
        </view>
      </view>
    </scroll-view>
    <div class="search-box op-flex-y-center op-bg-fff">
      <div class="op-flex-1">
        <SelectCitySearch
          ref="SelectCitySearchRef"
          :disabled="true"
          @regionChange="confirmCityData"
          @handleClick="toSearchPage"
        ></SelectCitySearch>
      </div>
      <div class="select-btn" @click="toHouseCasePage">找户型</div>
    </div>
    <!-- 地图 -->
    <map
      id="mapEle"
      class="map"
      :class="[toggle ? 'hide' : 'op-flex-1']"
      name="map"
      :scale="map.scale"
      :longitude="map.longitude"
      :latitude="map.latitude"
      :markers="markers"
      @labeltap="handleLabelTap"
      @regionchange="handleRegionChange"
    ></map>

    <!-- 下方面板 -->
    <div class="content op-bg-fff">
      <div class="op-flex-y-center">
        <div class="op-flex-1 op-flex">
          <div class="title">当前地区: {{ regionName || '全国' }}</div>
          <div class="op-m-l-lg op-flex-y-center">
            <image :src="picture.loupan" class="icon-image" />
            <text class="unit">楼盘</text>
            <text class="number">{{ floorCount || 0 }}</text>
            <text class="unit">家</text>
          </div>
          <div class="op-m-l-lg op-flex-y-center">
            <image :src="picture.xiaoqutuku" class="icon-image" />
            <text class="unit">案例</text>
            <text class="number">{{ caseCount || 0 }}</text>
            <text class="unit">个</text>
          </div>
        </div>
        <div class="toggle op-flex-xy-center" @click="mapToggle">
          <u-icon :name="toggle ? 'arrow-down-fill' : 'arrow-up-fill'" color="#4378FF"></u-icon>
        </div>
      </div>
    </div>
    <div id="list-box" :class="[toggle ? 'op-flex-1' : '']">
      <sl-b-case-scroll-list
        :loading="loading"
        :dataList="dataList"
        :height="scrollHeight"
        @scrolltolower="reachBottom"
        businessType="NATIONAL_CASE"
      ></sl-b-case-scroll-list>
    </div>
  </view>
</template>
<script>
import SelectCitySearch from './components/select-city-search.vue'
import { getLocation, coordinateToAddress, uniRequestPromise } from '@/utils/uniapi'
import { handlePathV2 } from '@/utils/tools'
import { AMAP_KEYS } from '@/utils/_var.js'
import { mapGetters } from 'vuex'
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
    SelectCitySearch
  },
  data() {
    return {
      isComponent: false,
      picture: {
        xiaoqutuku: handlePathV2({
          path: 'sale-tool-frontend/images/xiaoqutuku.png',
          process: 30,
          ossIsPro: true
        }),
        loupan: handlePathV2({
          path: 'sale-tool-frontend/images/loupan.png',
          process: 30,
          ossIsPro: true
        })
      },
      toggle: false,
      isInit: false, // 是否已初始化,首次加载默认加载全国案例
      map: {
        name: '',
        // 地图缩放等级
        scale: 4,
        // 地图中心点
        longitude: '',
        latitude: ''
      },
      loading: 'loadmore',
      currentCatalogIndex: 0,
      catalogList: [
        { name: '欧派', show: true, brand: 'brand_oppein', tags: [{ code: 'brand_oppein', typeCode: 'brand' }] },
        {
          name: '欧铂丽',
          brand: 'brand_oboli',
          show: true,
          tags: [
            { code: 'brand_oboli', typeCode: 'brand' },
            { code: 'brand_oppein-category_weiyu', typeCode: 'brand-category' },
            { code: 'brand_oppein-category_zhuangxiu', typeCode: 'brand-category' },
            { code: 'brand_oppein-category_youcai', typeCode: 'brand-category' }
          ]
        },
        {
          name: '欧铂尼',
          brand: 'brand_oboni',
          show: true,
          tags: [
            { code: 'brand_oboni', typeCode: 'brand' },
            { code: 'brand_oppein-category_weiyu', typeCode: 'brand-category' },
            { code: 'brand_oppein-category_zhuangxiu', typeCode: 'brand-category' },
            { code: 'brand_oppein-category_youcai', typeCode: 'brand-category' }
          ]
        },
        {
          name: '铂尼思',
          brand: 'brand_baunis_starhomes',
          show: true,
          tags: [
            { code: 'brand_baunis_starhomes', typeCode: 'brand' },
            { code: 'brand_oppein-category_weiyu', typeCode: 'brand-category' },
            { code: 'brand_oppein-category_zhuangxiu', typeCode: 'brand-category' },
            { code: 'brand_oppein-category_youcai', typeCode: 'brand-category' }
          ]
        },
        { name: 'miform', brand: 'brand_miform', show: true, tags: [{ code: 'brand_miform', typeCode: 'brand' }] },
        { name: '欧图', brand: 'brand_outu', show: true, tags: [{ code: 'brand_outu', typeCode: 'brand' }] }
      ],

      params: {
        region: '',
        caseType: 'LOCAL_CASE',
        searchType: '',
        title: '',
        caseIds: '',
        orderBy: 'lastUpdateTime',
        desc: true,
        scope: 'all',
        pageNo: 1,
        pageSize: 20,
        activityIds: '',
        upShelf: 'ONLINE',
        isActivity: true // 是否是设计大赛案例
      },
      dataList: [],
      regionName: '',
      coordinateList: [],
      total: 0,
      scrollHeight: '0',
      markers: [],
      caseCount: 0,
      floorCount: 0,
      totalRegion: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    catalogListShow() {
      return this.catalogList.filter((item) => item.show)
    }
  },
  methods: {
    toSearchPage() {
      this.$jumpTo({ name: 'national-case-search', params: { region: this.params.region } })
    },
    toHouseCasePage() {
      this.$jumpTo({ name: 'house-case' })
    },
    handleRegionChange(event) {
      if (event.causedBy !== 'scale') {
        return
      }
      const scale = event.detail.scale
      let region = ''
      if (scale <= 6) {
        region = ''
      } else if (6 < scale && scale <= 8) {
        region = `${this.totalRegion.slice(0, 2)}0000${this.totalRegion.slice(6)}`
      } else if (8 < scale && scale <= 11) {
        region = `${this.totalRegion.slice(0, 4)}00${this.totalRegion.slice(6)}`
      } else {
        region = this.totalRegion
      }
      if (this.params.region !== region) {
        this.params.region = region
        this.getFloorCount(scale <= 6 ? 'total' : '')
        this.getCaseList()
      }
    },
    // 地图标签点击回调
    handleLabelTap(event) {
      this.markers.forEach((item) => {
        item.label.bgColor = '#666666CC'
      })
      const item = this.markers.find((x) => x.id === event.detail.markerId)
      item.label.bgColor = '#4378FFCC'
      this.params.region = item.region
      this.caseCount = item.caseCount
      this.floorCount = item.floorCount
      this.regionName = this.coordinateList.find((x) => x.id === this.params.region)?.name || ''
      this.isInit = false
      this.$refs.SelectCitySearchRef.initValue(this.params.region)
      this.mapToggle()
      this.getCaseList()
    },
    showSelectCity() {
      this.$refs.SelectCityRef.show()
    },
    // 选择省市区回调
    async confirmCityData(data) {
      console.log('confirmCityData', data)
      this.totalRegion = (data?.name === '市辖区' ? data?.pid : data?.id) || ''
      if (this.isInit) {
        this.params.region = this.totalRegion
      }
      let name = data.name
      if (name === '市辖区') {
        const tmp = data.pidsName.split('.')
        name = tmp[tmp.length - 2]
      }
      const { status, districts } = await adcodeToCoordinate({ adcode: this.params.region, name })
      if (status && districts[0]) {
        const [lng, lat] = districts[0].center.split(',')
        this.map.longitude = lng
        this.map.latitude = lat
      }
      const regionLevel = this.getRegionLevel(this.params.region)
      const scaleMap = {
        province: 7,
        city: 10,
        area: 11
      }
      this.regionName = this.coordinateList.find((x) => x.id === this.params.region)?.name || ''

      this.map.scale = this.isInit ? scaleMap[regionLevel] : 4
      await this.getFloorCount()
      await this.getCaseList()
      this.isInit = true
    },
    async getBrands() {
      if (this.userInfo.orgNo?.toUpperCase() === 'OPPEIN.COM') {
        return
      }
      const { status, data } = await this.$http('common/getOrgBrandListByOrgId', {
        orgId: this.userInfo.orgId
      })
      if (!status) {
        return
      }
      this.catalogList.forEach((x) => {
        x.show = data.some((y) => y.orgBrand === x.brand)
      })
    },
    async currentCatalogIndexChange(index) {
      this.currentCatalogIndex = index
      this.getFloorCount()
    },
    mapToggle() {
      this.toggle = !this.toggle
      if (!this.toggle) {
        this.scrollHeight = '0'
      } else {
        this.$nextTick(async function () {
          const listBox = await this.$u.getRect('#list-box')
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
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getCaseListV2', {
        ...this.params,
        tagsIn: this.catalogListShow[this.currentCatalogIndex].tags
      })
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = (data.records || []).map((x) => ({
        ...x,
        image: x.coverImg
      }))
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
    // 获取地理编码对应省市区级别
    getRegionLevel(region) {
      if (parseInt(region.slice(4, 6)) > 0) {
        return 'area'
      }
      if (parseInt(region.slice(2, 4)) > 0) {
        return 'city'
      }
      return 'province'
    },
    // 获取经纬度坐标
    async getRegionCoordinate(type) {
      const params = {}
      if (type === 'total') {
        params.level = 0
      } else {
        params.region = this.params.region || ''
      }
      const { status, data } = await this.$http('case/getRegionCoordinate', params)
      if (!status) {
        return
      }
      return data
    },
    // 判断标签是否显示选中
    isSelected(region) {
      const level = this.getRegionLevel(region)
      if (level === 'province') {
        return this.totalRegion.slice(0, 2) === region.slice(0, 2)
      }
      if (level === 'city') {
        return this.totalRegion.slice(0, 4) === region.slice(0, 4)
      }
      if (level === 'area') {
        return this.totalRegion.slice(0, 6) === region.slice(0, 6)
      }
    },
    async getFloorCount(type) {
      this.markers = []
      const { status, data } = await this.$http('case/getCountByRegionOnCountryMap', {
        scope: 'all',
        caseType: 'LOCAL_CASE',
        activity: true,
        upShelf: 'ONLINE',
        tagsIn: this.catalogListShow[this.currentCatalogIndex].tags,
        region: type === 'total' ? '' : this.params.region || ''
      })
      if (!status) {
        return
      }
      this.coordinateList = await this.getRegionCoordinate(type)
      this.markers = data
        .filter((x) => x.countCo?.floorCount !== 0)
        .map((x, i) => {
          const coordinate = this.coordinateList.find((item) => item.id === x.region)
          if (!coordinate) {
            return null
          }
          // console.log('coordinate map', coordinate)
          const selected = this.isSelected(x.region)
          return {
            id: i + 1,
            region: x.region,
            width: 10,
            height: 15,
            latitude: coordinate?.lat,
            longitude: coordinate?.lng,
            label: {
              content: coordinate?.name + (x.countCo?.floorCount ? `\n${x.countCo?.floorCount}个楼盘` : ''),
              fontSize: 9,
              borderRadius: 5,
              borderWidth: 0,
              padding: 5,
              bgColor: selected ? '#4378FFCC' : '#666666CC',
              color: '#ffffff'
            },
            caseCount: x.countCo.caseCount,
            floorCount: x.countCo.floorCount
          }
        })
        .filter((x) => !!x)

      this.caseCount = data.reduce((total, x) => total + x.countCo.caseCount, 0)
      this.floorCount = data.reduce((total, x) => total + x.countCo.floorCount, 0)
    },
    async init(query) {
      this.isComponent = query.isComponent || false
      const { latitude, longitude } = await getLocation()
      this.map.longitude = longitude || 113.27324
      this.map.latitude = latitude || 23.15792
      if (latitude && longitude) {
        const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
        if (status) {
          // 4全国，6省，9区
          // this.map.scale = 4
          // this.params.region = `${regeocode.addressComponent.adcode}000000`
          this.totalRegion = `${regeocode.addressComponent.adcode}000000`
          this.$refs.SelectCitySearchRef.initValue(this.totalRegion)
        }
      }
      await this.getBrands()
      await this.getFloorCount()
      await this.getCaseList()
    }
  },
  async onLoad(query) {
    this.init(query)
  }
}
</script>
<style lang="scss" scoped>
.map {
  width: 750rpx;
  &.hide {
    height: 0;
  }
}
.search-box {
  padding: 16rpx 24rpx;
  height: 110rpx;
  box-sizing: border-box;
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
.catalog {
  padding: 0 24rpx;
  // height: 80rpx;
  .catalog-item {
    font-size: 24rpx;
    box-sizing: border-box;
    flex-shrink: 0;
    min-width: 96rpx;
    height: 50rpx;
    padding: 0 24rpx;
    margin-right: 16rpx;
    line-height: 50rpx;
    text-align: center;
    &.active {
      font-weight: 500;
      color: #fff;
      background-color: #4378ff;
      border-radius: 25rpx;
    }
  }
}
.content {
  padding: 32rpx 24rpx;
  width: 750rpx;
  box-sizing: border-box;
  background: #ffffff;
  position: relative;
  .title {
    height: 48rpx;
    line-height: 48rpx;
    font-family: PingFangSC-SNaNrpxibold;
    font-weight: 600;
    font-size: 32rpx;
    color: #333333;
  }
  .toggle {
    font-size: 24rpx;
    width: 56rpx;
    height: 56rpx;
    background: #f1f5ff;
    border-radius: 50%;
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
