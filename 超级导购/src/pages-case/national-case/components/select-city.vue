<template>
  <view class="select-city">
    <view v-if="regionIsShow" @tap="regionShow = true">
      <text :class="[cityNameSelected ? '' : 'op-color-666']">{{ cityNameSelected || placeholder }}</text>
    </view>
    <u-popup :show="regionShow" height="450px" mode="bottom" @close="submit">
      <view class="title-panel">
        <text class="btn cancel" @tap="hide">取消</text>
        <text class="popup-title">{{ tipText }}</text>
        <text class="btn submit" @tap="submit">确定</text>
      </view>
      <view class="op-m-t-base op-m-b-sm op-m-x-80">
        <view class="popup-selected-show op-flex-y-center" v-if="cityNameSelected">
          <view class="op-flex-1 op-nowrap op-m-r-base">{{ cityNameSelected }}</view>
          <view class="relocation" @click="handleGetLocation">重新定位</view>
        </view>
        <u-button
          v-else
          type="primary"
          size="small"
          plain
          shape="circle"
          :customStyle="{ height: '70rpx', fontSize: '28rpx' }"
          @click="handleGetLocation"
        >
          点击授权获取定位
        </u-button>
      </view>
      <view class="popup-panel">
        <view class="tab-panel">
          <template v-for="(item, index) in cityListData">
            <text v-if="item.show" :class="['item', tabsIndex === index && 'active']" :key="item.name" @tap="tabsIndex = index">
              {{ item.name }}
            </text>
          </template>
          <view class="underline" :style="{ left: underlineLeft + 'px' }"></view>
        </view>
        <view class="scroll-view-panel">
          <scroll-view scroll-y="true" class="scroll-view">
            <view
              :class="['item', item.id === cityListData[tabsIndex].selected && 'active']"
              v-for="(item, index) in cityListData[tabsIndex].list"
              :key="index"
              @tap="selectArea(tabsIndex, item.id)"
            >
              <text>{{ index + 1 }}、{{ item.name }}</text>
              <text v-if="item.id === cityListData[tabsIndex].selected" class="iconfont icon-check"></text>
            </view>
          </scroll-view>
        </view>
      </view>
    </u-popup>
  </view>
</template>

<script>
import { getLocation, coordinateToAddress } from '@/utils/uniapi'
/**
 * op-selectCity 国家省市区级联选择器
 */
export default {
  props: {
    regionIsShow: {
      type: Boolean,
      default: true
    },
    type: { type: String, default: 'province,city,area' },
    tipText: {
      type: String,
      default: '请选择您的地区'
    },
    placeholder: {
      type: String,
      default: '请选择您的地区'
    },
    divider: {
      type: String,
      default: '-'
    }
  },
  data() {
    return {
      regionShow: false, // 控制组件是否显示
      regionId: '', // 当前已选择的区域数据
      cityListData: [
        { selected: '1', list: [], name: '选择国家', key: 'country', show: false }, // 国家
        { selected: '', list: [], name: '选择省', key: 'province', show: true }, // 省份
        { selected: '', list: [], name: '选择市', key: 'city', show: false }, // 市级
        { selected: '', list: [], name: '选择区', key: 'area', show: false }, // 区级
        { selected: '', list: [], name: '选择街道', key: 'street', show: false } // 街道
      ],
      tabsIndex: 1 // 当前选择tab
    }
  },
  computed: {
    isInternation() {
      return this.type.includes('country')
    },
    underlineLeft() {
      const index = this.tabsIndex - (this.isInternation ? 0 : 1)
      return (index * 150 + 80) / 2
    },
    cityDataSelected() {
      return this.cityListData.map((x) => x.list.find((y) => y.id === x.selected)).filter((x) => x)
    },
    cityNameSelected() {
      let name = this.cityDataSelected.map((x) => x?.name)
      if (!this.isInternation) {
        name.shift()
      }
      name = name.join(this.divider)
      return name
    }
  },
  async created() {
    // 初始化国家列表数据
    const countries = await this.selectByRegionPid()
    this.cityListData[0].list = this.isInternation
      ? countries.sort((a, b) => parseInt(a) - parseInt(b))
      : countries.filter((x) => x.id === '1')
    if (!this.isInternation) {
      // 如果是国内数据 初始化省级数据
      this.cityListData[1].list = await this.selectByRegionPid('1')
    } else {
      // 初始化国外数据
      this.cityListData[0].show = true
      this.cityListData[1].show = false
      this.tabsIndex = 0
    }
  },
  methods: {
    // 点击确定显示地区
    submit() {
      const list = this.cityListData.filter((x) => x.selected)
      const result = list[list.length - 1]
      let selectedRegion = result.list.filter((x) => x.code === result.selected)
      selectedRegion = selectedRegion?.length ? selectedRegion[0] : ''
      // const typeList = this.type.split(',')
      // if (!selectedRegion || typeList.length !== selectedRegion?.level - 1) {
      //   const title = '省市区街道'
      //   this.$Toast('请选择完整的' + title.substr(0, typeList.length > 3 ? 5 : typeList.length))
      // }
      this.$emit('change', result.selected)
      this.$emit('regionChange', selectedRegion)
      this.hide()
    },
    // 初始化回显数据
    async _initValue(code) {
      if (!code) {
        return console.log('未传入地区编码参数')
      }
      const info = await this.getRegionByIdToAnonymous(code)
      if (!info) {
        return console.log('未查询到该地区编码的信息')
      }
      const arr = info.pids.split(',')
      // 此处用forEach有回调混乱问题
      for (let i = 0; i < arr.length; i++) {
        await this.selectArea(i, arr[i])
      }
    },
    async initValue(code) {
      await this._initValue(code)
      this.submit()
    },
    // 点击列表选择地区
    async selectArea(tabsIndex, id) {
      // 当前级别选择
      this.cityListData[tabsIndex].selected = id
      if (
        // 判断是否有下级
        tabsIndex + 1 < this.cityListData.length &&
        // 判断是否显示下级
        this.type.includes(this.cityListData[tabsIndex + 1].key)
      ) {
        // 获取下一级数据
        const list = await this.selectByRegionPid(id)
        this.cityListData[tabsIndex + 1].list = list
        // 显示下一级选项
        this.cityListData[tabsIndex + 1].show = !!list.length
        // 移动浮标
        if (list.length) {
          this.tabsIndex = tabsIndex + 1
        }
        // 往后隐藏、重置选择
        this.cityListData.forEach((x, i) => {
          if (i >= tabsIndex + 1) {
            x.selected = ''
          }
          if (i > tabsIndex + 1) {
            x.show = false
          }
        })
      }
      // 计算选择结果
    },
    // 获取区域详情
    async getRegionByIdToAnonymous(regionId) {
      return new Promise(async (resolve) => {
        const { status, data, message } = await this.$http('common/getRegionByIdToAnonymous', { regionId: regionId })
        if (!status) {
          this.$Toast(message)
          return
        }
        resolve(data)
      })
    },
    // 获取国家省市区数据
    async selectByRegionPid(regionPid = '0') {
      return new Promise(async (resolve) => {
        const { status, data, message } = await this.$http('common/getRegionListByPidToAnonymous', { regionPid: regionPid })
        if (!status) {
          this.$Toast(message)
          return
        }
        resolve(data)
      })
    },
    show() {
      this.regionShow = true
    },
    hide() {
      this.regionShow = false
    },
    async handleGetLocation() {
      const { latitude, longitude } = await getLocation()
      if (latitude && longitude) {
        const { status, regeocode } = await coordinateToAddress({ latitude, longitude })
        if (status) {
          this._initValue(`${regeocode.addressComponent.adcode}000000`)
        }
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.select-city {
  color: $uni-text-color;
}
.popup-panel {
  display: flex;
  flex-flow: column;
}
.title-panel {
  position: relative;
  .popup-title {
    display: block;
    flex: 1;
    text-align: center;
    line-height: 3em;
    font-size: $uni-font-size-base;
    font-weight: bold;
    border-bottom: 2rpx solid $u-form-item-border-color;
  }
  .btn {
    position: absolute;
    padding: 0 30rpx;
  }
  .cancel {
    left: 0;
    top: $uni-font-size-base * 1.5;
    height: $uni-font-size-sm;
    line-height: $uni-font-size-sm;
    margin-top: 0 - $uni-font-size-sm/2;
    color: #a9a9a9;
  }
  .submit {
    right: 0;
    top: $uni-font-size-base * 1.5;
    height: $uni-font-size-sm;
    line-height: $uni-font-size-sm;
    margin-top: 0 - $uni-font-size-sm/2;
    color: #5477f9;
  }
}
.popup-selected-show {
  padding: 0 34rpx;
  height: 70rpx;
  font-size: $uni-font-size-base;
  background: #f3f3f3;
  box-sizing: border-box;
  border-radius: 35rpx;
  .relocation {
    color: #5477f9;
  }
}
.tab-panel {
  height: $uni-font-size-sm * 3;
  position: relative;
  display: flex;
  align-items: center;
  .item {
    display: block;
    width: 150rpx;
    text-align: center;
  }
  .underline {
    background-color: $uni-color-primary;
    width: 50rpx;
    height: $uni-border-radius-base;
    border-radius: $uni-border-radius-base/2;
    position: absolute;
    bottom: 0;
    transition: all 0.3s;
  }
}
.scroll-view-panel {
  flex: 1;
  margin: 20rpx 30rpx 0;
  border-top: 1rpx solid $u-form-item-border-color;
  display: flex;
  justify-content: center;
  align-items: center;
  .scroll-view {
    height: 600rpx;
  }
  .item {
    line-height: 64rpx;
    display: flex;
    justify-content: flex-start;
    align-items: center;
    &.active {
      color: $uni-color-primary;
    }
  }
}
</style>
