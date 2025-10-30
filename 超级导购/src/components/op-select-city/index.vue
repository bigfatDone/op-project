<template>
  <view class="op_select_city">
    <span style="font-size: 30rpx; color: #333" :class="selectedCityClass">{{ cityData.selectedCity || '' }}</span>
    <span v-if="slotButton">
      <slot name="slotButton"></slot>
    </span>
    <view :style="uZIndexClass">
      <root-portal>
        <u-popup
          :show="regionShow"
          mode="bottom"
          :popup="false"
          :mask="true"
          :closeable="false"
          :safe-area-inset-bottom="true"
          close-icon-color="#ffffff"
          :z-index="uZIndex"
          :maskCloseAble="checkMaskCloseAble"
          @close="close(true)"
        >
          <view class="op_select_city_mask"></view>
          <view class="op_select_city_box" :style="uZIndexClass">
            <view
              style="
                width: 100%;
                line-height: 60rpx;
                display: flex;
                align-items: center;
                text-align: center;
                border-bottom: 1rpx solid #eee;
                padding: 10rpx 0;
              "
            >
              <view
                style="position: absolute; top: 0; left: 0; color: #4378ff; padding-left: 20rpx"
                @tap="toConfirm('cancel')"
                v-if="isShowClose"
              >
                取消
              </view>
              <view style="flex: 1; font-size: 32rpx; font-weight: 500">选择{{ showTitle }}</view>
              <view
                style="position: absolute; top: 0; right: 0; display: flex; padding-right: 10rpx; color: #4378ff"
                @tap="toConfirm('ok')"
                v-if="isShowConfirm"
              >
                确定
              </view>
            </view>
            <view
              style="width: 100%; line-height: 40rpx; text-align: center; border-bottom: 1rpx solid #eee; padding: 10rpx"
              v-if="cityData.selectedCity"
            >
              <span style="font-size: 30rpx; font-weight: 500">{{ cityData.selectedCity || '' }}</span>
            </view>

            <view style="width: 100%; text-align: center; border-bottom: 1rpx solid #eee">
              <view style="width: 100%">
                <u-tabs
                  :list="tabsList"
                  :is-scroll="true"
                  :current="tabsIndex"
                  active-color="#4378ff"
                  inactive-color="#333333"
                  :bold="false"
                  @change="changeTabs"
                  ref="tabs"
                ></u-tabs>
              </view>
            </view>
            <scroll-view scroll-y="true" class="city_list">
              <view
                style="width: 100%; line-height: 60rpx; display: flex"
                :class="{ op_padding_bottom3: index === cityListData[tabsIndex].list.length - 1 }"
                v-for="(item, index) in cityListData[tabsIndex].list"
                :key="index"
                @tap="selectByRegionPid(tabsIndex + 1, item.id, item, 'click')"
              >
                <span :class="{ 'op-color-main': item.id === cityListData[tabsIndex].id }">{{ index + 1 }}、{{ item.name }}</span>
                <u-icon
                  size="34"
                  name="checkbox-mark"
                  color="#4378ff"
                  style="margin-left: 10rpx"
                  v-if="item.id === cityListData[tabsIndex].id"
                ></u-icon>
              </view>
            </scroll-view>
          </view>
        </u-popup>
      </root-portal>
    </view>
  </view>
</template>

<script>
/**
 * city-select 国家省市区级联选择器
 * @property {String Number} z-index 弹出时的z-index值（默认1075）
 * @property {Boolean} mask-close-able 是否允许通过点击遮罩关闭Picker（默认true）
 * @onConfirm 选择完成回调事件
 */
export default {
  name: 'OpSelectCity',
  props: {
    // 是否允许通过点击遮罩关闭Picker
    maskCloseAble: {
      type: Boolean,
      default: true
    },
    // 可选
    selectedCityClass: {
      type: String,
      default: ''
    },
    // 弹出的z-index值
    zIndex: {
      type: [String, Number],
      default: 0
    },
    initRegionId: {
      type: String,
      default: ''
    },
    // 选择到的层级：从0开始
    // 默认4表示选择到街道（国外到省级）
    // 2表示选择到市级（国外到省级）
    selectLevel: {
      type: Number,
      default: 4
    },
    isAutoConfirm: {
      type: Boolean,
      default: true
    },
    isShowClose: {
      type: Boolean,
      default: false
    },
    isShowConfirm: {
      type: Boolean,
      default: true
    },
    slotButton: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      regionShow: false, // 控制组件是否显示
      regionId: '', // 当前已选择的区域数据
      tabsIndex: 0, // 各级id
      cityListData: [
        {
          id: '',
          list: [] // 国家
        },
        {
          id: '',
          list: [] // 省份
        },
        {
          id: '',
          list: [] // 市级
        },
        {
          id: '',
          list: [] // 区级
        },
        {
          id: '',
          list: [] // 街道
        }
      ],
      tabsList: [
        {
          name: '选择国家'
        },
        {
          name: '选择省'
        },
        {
          name: '选择市'
        },
        {
          name: '选择区'
        },
        {
          name: '选择街道'
        }
      ],
      cityData: {
        pidsList: [],
        pidsName: '',
        selectedCity: '',
        level: 0,
        confirmType: '' // ok or cancel
      }
    }
  },
  computed: {
    uZIndex() {
      return this.zIndex || this.$u.zIndex.popup
    },
    uZIndexClass() {
      return { 'z-index': `${this.uZIndex}!important` }
    },
    isInternation() {
      return this.initRegionId ? (this.initRegionId.includes('I') ? true : false) : true // true为国际，false为国内
    },
    showTitle() {
      const str = '国家-省-市-区-街道'
      return str
        .split('-')
        .splice(0, this.selectLevel + 1)
        .join('-')
    },
    checkLevel() {
      const value = this.isInternation ? 1 : this.selectLevel
      return this.cityData.level === 0 || this.cityData.level > value
    },
    checkMaskCloseAble() {
      return this.maskCloseAble && this.checkLevel
    }
  },
  methods: {
    changeTabs({ index }) {
      this.tabsIndex = index
      if (this.cityListData[index].list.length < 1) {
        this.close()
      }
    },
    setRegionId(id) {
      this.regionId = id
    },
    toShowRegion() {
      return new Promise(async (resolve) => {
        const promiseList = []
        let pidsListLength = this.cityData.pidsList.length
        if (pidsListLength) {
          pidsListLength = pidsListLength > this.selectLevel ? this.selectLevel : pidsListLength - 1
          for (let i = 0; i < pidsListLength; i += 1) {
            await promiseList.push(this.selectByRegionPid(i + 1, this.cityData.pidsList[i], null, ''))
          }
          Promise.all(promiseList).then(() => {
            this.selectByRegionPid(pidsListLength + 1, this.cityData.pidsList[pidsListLength], null, '')
            this.tabsIndex = pidsListLength
            this.cityData.selectedCity = this.cityData.pidsName
              .split('.')
              .slice(0, pidsListLength + 1)
              .join('')
          })
        }
        resolve(true)
      })
    },
    async toSelectCity(regionId, isReset = false) {
      if (isReset) {
        this.resetCityData()
      }
      if (this.regionId) {
        return
      }
      if (regionId) {
        // 当前选择的
        this.regionId = regionId
        await this.getRegionByIdToAnonymous(regionId)
      }
      // 所有的
      await this.selectByRegionPid(0, '0', null, '')

      // 回显数据
      this.toShowRegion()
    },
    confirmData(isConfirm) {
      if (this.isAutoConfirm || isConfirm) {
        this.cityData.confirmType = 'ok'
        this.$emit('confirmCityData', this.cityData)
      }
    },
    setCityData(data) {
      if (!data) {
        return
      }
      data.pidsList = (data && data.pids && data.pids.split(',')) || []
      data.pidsList.forEach((item, index) => {
        this.cityListData[index].id = item
        return item
      })
      let str = ''
      if (data.pidsName) {
        str = (data.pidsName.includes('.') && data.pidsName.split('.').join('')) || data.pidsName
      }
      data.selectedCity = str
      this.cityData = data
      this.confirmData(false)
    },
    // 获取区域详情
    async getRegionByIdToAnonymous(regionId) {
      return new Promise(async (resolve) => {
        const { data } = await this.$http('common/getRegionByIdToAnonymous', { regionId: regionId })
        if (data) {
          this.setCityData(data)
        }
        resolve(this.cityData)
      })
    },
    // 获取国家省市区数据
    async selectByRegionPid(typeId = 0, regionPid = '0', item, source = '') {
      if (typeId > 4) {
        this.setCityData(item)
        this.setRegion(4, item)
        return
      }
      if (source === 'click') {
        this.resetData(typeId)
        this.setRegionId(item.id)
        this.setCityData(item)
      }
      return new Promise(async (resolve) => {
        const { data } = await this.$http('common/getRegionListByPidToAnonymous', { regionPid: regionPid })
        this.cityListData[typeId].list = data || [] // 设置选择的下一级列表
        if (typeId) {
          this.cityListData[typeId - 1].id = regionPid
        }
        // 设置选择的id
        this.setTabsList(typeId, this.cityListData[typeId].list.length)
        if (this.cityListData[typeId].list.length < 1) {
          this.close()
        }
        if (typeId === 0 && !this.isInternation) {
          this.cityListData[typeId].list = this.cityListData[typeId].list.filter((x) => x.id === '1')
        }
        resolve(this.cityData)
      })
    },
    setTabsList(typeId, listLength = 0) {
      if (this.selectLevel <= typeId - 1) {
        this.close(true)
        return
      }
      const list = [{ name: '选择国家' }]
      switch (typeId) {
        case 1:
          listLength && list.push({ name: '选择省' })
          break
        case 2:
          list.push({ name: '选择省' })
          listLength && list.push({ name: '选择市' })
          break
        case 3:
          list.push({ name: '选择省' })
          list.push({ name: '选择市' })
          listLength && list.push({ name: '选择区' })
          break
        case 4:
          list.push({ name: '选择省' })
          list.push({ name: '选择市' })
          list.push({ name: '选择区' })
          listLength && list.push({ name: '选择街道' })
          break
        default:
          break
      }
      this.tabsList = list
      if (listLength) {
        this.tabsIndex = typeId
      }
      this.$forceUpdate()
    },
    setRegion(typeId = 0, item) {
      if (item) {
        this.cityListData[typeId].id = item.id
      }
      this.$forceUpdate()
      if (item && typeId === 4) {
        this.close(false)
      }
    },
    clearData(index) {
      this.cityListData[index].id = ''
      this.cityListData[index].list = []
    },
    resetData(typeId = 0) {
      const maxIndex = 5
      for (let i = typeId; i < maxIndex; i += 1) {
        this.clearData(i)
      }
    },
    show() {
      this.regionShow = true
    },
    async close(isConfirm = false) {
      await this.confirmData(isConfirm)
      this.regionShow = false
    },
    resetCityData() {
      this.cityData = {
        pidsList: [],
        pidsName: '',
        selectedCity: '',
        level: 0,
        confirmType: ''
      }
      this.regionId = ''
      this.tabsIndex = 0
      this.$forceUpdate()
    },
    toConfirm(type) {
      this.cityData.confirmType = type
      this.close(type === 'ok')
    }
  }
}
</script>
<style lang="scss">
.op_select_city {
  display: inline-block;
  .hide {
    display: none;
  }
}
.city_list {
  box-sizing: border-box;
  width: 100%;
  padding: 10rpx;
  text-align: left;
  height: 50vh;
  overflow-y: scroll;
  -webkit-overflow-scrolling: touch !important;
}
.op_select_city_mask {
  position: fixed;
  top: 0;
  left: 0;
  background-color: rgba(0, 0, 0, 0.5);
  width: 100vw;
  height: 100vh;
  z-index: 2;
}
.op_select_city_box {
  overflow-y: scroll;
  -webkit-overflow-scrolling: touch !important;
  background: #fff;
  z-index: 99;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100vw;
  height: 70vh;
}
.op_padding_bottom3 {
  padding-bottom: 10rpx;
}
</style>
