<template>
  <view class="op-height-100vh op-flex op-flex-column house-case-wrapper">
    <sl-navbar searchType="DESIGN_CASE"></sl-navbar>
    <view class="op-bg-fff">
      <!-- 搜索区域 -->
      <view class="search-box op-flex op-flex-y-center op-m-x-lg op-m-t-lg">
        <view class="location-btn op-flex op-flex-xy-center" @click="showSelectCity()">
          <sl-icon name="dizhi1" color="#000" size="13"></sl-icon>
          <text class="op-m-l-10" style="margin-bottom: 4rpx">{{ locationDes.name }}</text>
          <view class="line"></view>
        </view>
        <sl-search
          class="op-flex-1"
          placeholder="请搜索楼盘/小区"
          v-model="params.keyword"
          @onSearch="onSearch"
          @onClear="onSearch"
          :showAction="false"
          padding="4rpx 0"
          bgColor="#F4F4F4"
        ></sl-search>
        <SelectCity ref="SelectCityRef" :regionIsShow="false" type="province,city" @regionChange="confirmCityData" />
      </view>
      <!-- 筛选标签 -->
      <view class="filter-tags op-p-lg">
        <view v-for="(item, index) in filterList" :key="index">
          <view class="condition op-flex op-flex-y-center op-flex" v-if="item.tags && item.tags.length">
            <view class="label">{{ item.name }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view
                    v-for="(citem2, cindex2) in item.tags"
                    :key="cindex2"
                    class="item"
                    :class="{ active: filterData[item.code] === citem2.code }"
                    @click="handSelectTag(citem2, item.code)"
                  >
                    {{ citem2.name }}
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </view>
      </view>
    </view>

    <sl-scroll-list :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList">
      <template slot="content" v-if="dataList.length">
        <view class="scroll-list op-p-lg">
          <view
            v-for="(item, index) in dataList"
            :key="index"
            class="scroll-list-item op-flex op-flex-y-center op-m-b-base op-bg-fff"
            @click="toDetail(item)"
          >
            <sl-image-custom
              :src="item.imageUrl"
              height="150rpx"
              width="200rpx"
              radius="16rpx"
              :showLoading="false"
              @error="onErrorHandler"
              :defaultImage="defaultImage"
              :isOss="false"
            ></sl-image-custom>
            <view class="op-m-l-60">
              <view class="title">{{ item.name }}</view>
              <view class="info">地址：{{ item.stateName + item.cityName }}</view>
              <!-- <view class="info">
                户型数：
                <span class="count">{{ item.count }}</span>
                个
              </view> -->
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-list>
  </view>
</template>
<script>
import { getLocation, coordinateToAddress } from '@/utils/uniapi'
import SelectCity from '../map-case/components/select-city.vue'
import { cities } from './cities'
import env from '@/utils/env'
export default {
  components: { SelectCity },
  data() {
    return {
      defaultImage: `${env.ossUrl}/MTDS/sale-tool-frontend/images/common/picture-split.png`,
      topHeight: 0,
      params: {
        keyword: '',
        // 模糊搜索
        precise: 0,
        specType: 0,
        areaType: 0,
        pageSize: 10,
        pageNo: 1
      },
      locationDes: {
        name: '全国'
      },
      filterData: {
        specType: 0,
        areaType: 0
      },
      filterList: [
        {
          name: '户型',
          code: 'specType',
          tags: [
            {
              name: '全部',
              code: 0
            },
            {
              name: '一居',
              code: 1
            },
            {
              name: '二居',
              code: 2
            },
            {
              name: '三居',
              code: 3
            },
            {
              name: '四居',
              code: 4
            },
            {
              name: '五居以上',
              code: 5
            }
          ]
        },
        {
          name: '面积',
          code: 'areaType',
          tags: [
            {
              name: '全部',
              code: 0
            },
            {
              name: '60㎡以下',
              code: 1
            },
            {
              name: '60-80㎡',
              code: 2
            },
            {
              name: '80-100㎡',
              code: 3
            },
            {
              name: '100-120㎡',
              code: 4
            },
            {
              name: '120-150㎡',
              code: 5
            },
            {
              name: '150-250㎡',
              code: 6
            },
            {
              name: '250-500㎡',
              code: 7
            },
            {
              name: '500㎡及以上',
              code: 8
            }
          ]
        }
      ],
      loading: '',
      dataList: [],
      total: 0
    }
  },
  computed: {},
  methods: {
    onErrorHandler() {},
    // 选择省市区回调
    async confirmCityData(data) {
      if (data.level === 2) {
        return this.$Toast('请选择完整省市！')
      }
      console.log('confirmCityData', data)

      let name = data.name
      const tmp = data.pidsName.split('.')
      this.locationDes.name = tmp[tmp.length - 1].replace(/中国\.|省|市|区|县/g, '')
      if (name === '市辖区') {
        this.locationDes.name = tmp[tmp.length - 2].replace(/中国\.|省|市|区|县/g, '')
        name = tmp[tmp.length - 2]
      }
      // 获取cityid
      const province = data.pidsName.split('.')[1]
      const city = name === '市辖区' ? province : name
      const cityId = this.getCityId(province, city)
      cityId && (this.params.areaId = cityId)
      !cityId && delete this.params.areaId
      this.getCaseList()
    },
    showSelectCity() {
      this.$refs.SelectCityRef.show()
    },
    handSelectTag(tag, typeCode = '') {
      this.filterData[typeCode] = tag.code
      this.params[typeCode] = tag.code
      this.getCaseList()
    },
    onSearch() {
      this.getCaseList()
    },
    async getCaseList(pageNo = 1) {
      this.params.pageNo = pageNo
      pageNo === 1 && (this.dataList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getCommunityPage', this.params)
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const list = data.records || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getCaseList(this.params.pageNo + 1)
      }
    },
    // 匹配cityId
    getCityId(province, city) {
      const provinceItem = cities.find((x) => province.includes(x.province))
      if (provinceItem && provinceItem.cities) {
        return provinceItem.cities.find((x) => city.includes(x.name))?.cityid
      }
      return ''
    },
    toDetail(item) {
      const params = {
        communityId: item.communityId,
        keyword: item.commName
      }
      this.params.areaId && (params.areaId = this.params.areaId)
      // 存详情信息
      this.$storage.setItem('houseCaseDetail', item)
      this.$jumpTo({
        name: 'house-case-details',
        params
      })
    }
  },
  async onLoad() {
    const { latitude, longitude } = await getLocation()
    if (latitude && longitude) {
      const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
      if (status) {
        // 4全国，6省，9区
        const region = `${regeocode.addressComponent.adcode}000000`
        this.$refs.SelectCityRef.initValue(region)
        this.locationDes.name = ['city']
          .map((x) => regeocode.addressComponent[x])
          .join('-')
          .replace(/省|市|区|县/g, '')
      }
      // 获取cityid
      const province = regeocode.addressComponent.province
      const city = regeocode.addressComponent.city
      const cityId = this.getCityId(province, city)
      cityId && (this.params.areaId = cityId)
    }
    this.getCaseList()
  }
}
</script>
<style lang="scss" scoped>
.house-case-wrapper {
  .search-box {
    background-color: #f4f4f4;
    border-radius: 44rpx;
    padding-left: 20rpx;
  }
  .location-btn {
    position: relative;
    color: #000;
    font-size: 26rpx;
    .line {
      width: 2rpx;
      height: 26rpx;
      background: #b7b7b7;
      position: absolute;
      right: -10rpx;
    }
  }
  .search-btn {
    line-height: 1;
    padding: 16rpx 30rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 999rpx;
    border: 4rpx solid #c4d5ff;
    font-size: 28rpx;
    font-weight: 400;
    color: #ffffff;
    margin-left: 8rpx;
  }
  .filter-tags {
    .condition {
      height: 80rpx;
    }
    .label {
      width: 80rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: #333;
    }
    .scroll-view {
      width: calc(100% - 80rpx);
    }
    .list {
      padding: 0 12rpx;
    }
    .item {
      padding: 0 24rpx;
      text-align: center;
      height: 58rpx;
      line-height: 58rpx;
      font-size: 24rpx;
      font-weight: 400;
      color: #333;
      white-space: nowrap;
      margin-right: 12rpx;
      &.active {
        height: 58rpx;
        background: #3278ff;
        color: #fff;
        border-radius: 29rpx;
      }
    }
  }
  .scroll-list {
    .scroll-list-item {
      border-radius: 16rpx;
      padding: 30rpx;
      .title {
        font-weight: 600;
        font-size: 32rpx;
        color: #333333;
        margin-bottom: 20rpx;
      }
      .info {
        font-weight: 400;
        font-size: 24rpx;
        color: #666666;
        margin-bottom: 12rpx;
      }
      .count {
        font-size: 24rpx;
        color: #3278ff;
      }
    }
  }
}
</style>
