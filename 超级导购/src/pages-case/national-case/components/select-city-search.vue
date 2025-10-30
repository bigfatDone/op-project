<template>
  <div class="select-city-search op-flex-y-center">
    <div class="input-box op-flex-1 op-flex">
      <div class="location-box op-flex-y-center" @click="showSelectCity">
        <u-icon name="map" color="#333"></u-icon>
        <div class="location-text op-nowrap">{{ !locationName || locationName === '中国' ? '全国' : locationName }}</div>
      </div>
      <div class="op-flex-1">
        <sl-search
          @handleClick="handleClick"
          @onSearch="handleSearch"
          :disabled="disabled"
          :placeholder="placeholder"
          :showAction="false"
          padding="0"
          bgColor="#f4f4f4"
        ></sl-search>
      </div>
    </div>
    <SelectCity ref="SelectCityRef" :regionIsShow="false" @regionChange="regionChange" />
  </div>
</template>

<script>
import SelectCity from './select-city.vue'
export default {
  components: {
    SelectCity
  },
  props: {
    disabled: {
      type: Boolean,
      default: false
    },
    placeholder: {
      type: String,
      default: '搜索小区/楼盘'
    }
  },
  data() {
    return {
      locationName: ''
    }
  },
  async created() {},
  methods: {
    initValue(region) {
      this.$refs.SelectCityRef.initValue(region)
    },
    showSelectCity() {
      this.$refs.SelectCityRef.show()
    },
    handleClick() {
      this.$emit('handleClick')
    },
    handleSearch(event) {
      this.$emit('onSearch', event)
    },
    regionChange(event) {
      this.locationName = event.pidsName
        .replace('.市辖区', '')
        .replace(/中国\.|省|市|区|县/g, '')
        .replace(/\./g, '-')
      this.locationName = this.locationName.split('-').pop()
      this.$emit('regionChange', event)
    }
  }
}
</script>
<style lang="scss" scoped>
.select-city-search {
  .input-box {
    padding-left: 28rpx;
    height: 70rpx;
    background: #f4f4f4;
    border-radius: 35rpx;
    overflow: hidden;
    .location-box {
      color: #333;
      .location-text {
        position: relative;
        padding: 0 26rpx 0 14rpx;
        max-width: 180rpx;
        font-size: 28rpx;
        &::before {
          content: '';
          display: block;
          position: absolute;
          right: 14rpx;
          bottom: 4rpx;
          width: 0;
          height: 0;
          border-bottom: 8rpx solid #666;
          border-left: 8rpx solid transparent;
        }
        &::after {
          content: '';
          display: block;
          position: absolute;
          right: 0;
          bottom: 4rpx;
          width: 2rpx;
          height: 28rpx;
          background: #d8d8d8;
        }
      }
    }
  }
}
</style>
