<template>
  <view class="table-view op-p-x-20 op-p-y-30 op-bg-fff op-m-x-20">
    <u-row justify="flex-end" customStyle="margin-bottom: 10px">
      <u-col span="1"></u-col>
      <u-col :span="11 - Object.keys(titleObj).length * 2">
        <u-text :text="type == 'FireBoard' ? '门店' : '导购'" align="center" :bold="true"></u-text>
      </u-col>
      <u-col span="2" v-for="(item, index) in Object.keys(titleObj)" :key="index">
        <u-text :text="titleObj[item]" align="center" :bold="true"></u-text>
        <!-- <u-text :text="titleObj[item]" align="center" :bold="true" suffixIcon="arrow-downward"></u-text> -->
      </u-col>
    </u-row>
    <u-line></u-line>
    <template v-if="tableList.length">
      <view class="table-view-content" :style="styleConfig">
        <u-row justify="flex-end" customStyle="margin-bottom: 10px; margin-top: 5px" v-for="(data, index) in tableList" :key="index">
          <u-col span="1">
            <u-text :text="index + 1" align="center" :size="13" color="#666"></u-text>
          </u-col>
          <u-col :span="11 - Object.keys(titleObj).length * 2">
            <u-text
              :text="data.shop_name || data.salesman_name"
              :align="type == 'FireBoard' ? 'left' : 'center'"
              :size="13"
              :bold="true"
              color="#666"
            ></u-text>
          </u-col>
          <u-col span="2" v-for="(item, i) in Object.keys(titleObj)" :key="i">
            <!-- color="#3c5efe" -->
            <u-text :text="data[item] || 0" align="center" :size="13" color="#666"></u-text>
          </u-col>
        </u-row>
      </view>
    </template>
    <u-empty v-else mode="list" text="暂无相关数据" customStyle="padding-top: 20px"></u-empty>
  </view>
</template>

<script>
export default {
  components: {},
  props: {
    tableList: {
      type: Array,
      default: () => []
    },
    titleObj: {
      type: Object,
      default: () => {}
    },
    type: {
      type: String,
      default: ''
    },
    showSelect: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {}
  },
  computed: {
    styleConfig() {
      const res = uni.getSystemInfoSync()
      const height = 316
      if (this.showSelect) {
        return `max-height: ${res.windowHeight - (this.getClientHeight() + height + 38)}px`
      } else {
        return `max-height: ${res.windowHeight - (this.getClientHeight() + height)}px`
      }
    }
  },
  mounted() {
    // this.getSort()
  },
  methods: {
    getClientHeight() {
      const res = uni.getSystemInfoSync()
      const system = res.osName
      if (system === 'ios') {
        return 44 + res.statusBarHeight + res.safeAreaInsets.bottom
      } else if (system === 'android') {
        return 48 + res.statusBarHeight
      } else {
        return 0
      }
    },
    getSort() {
      this.tableList.sort(function (a, b) {
        const nameA = a.customers || 0
        const nameB = b.customers || 0
        return nameB - nameA
      })
      console.log(this.tableList)
    }
  }
}
</script>
<style lang="scss" scoped>
.table-view {
  border-radius: 10rpx;
  &-content {
    // height: 300px;
    overflow: auto;
  }
}
</style>
