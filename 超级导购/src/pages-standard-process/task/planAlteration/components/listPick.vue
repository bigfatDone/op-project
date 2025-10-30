<template>
  <view class="plan-alteration__pick op-bg-fff">
    <view class="tabs-container op-flex op-flex-around">
      <view v-for="(item, index) in tabs" :key="index" @click="handleTab(item)" class="op-flex">
        <span class="op-m-r-10">{{ item.name }}</span>
        <u-icon name="arrow-down-fill" size="22rpx"></u-icon>
      </view>
    </view>
    <u-picker
      :show="show"
      :columns="columns"
      keyName="label"
      @confirm="confirm"
      :closeOnClickOverlay="true"
      @close="show = false"
      @cancel="show = false"
    ></u-picker>
    <spacePopup ref="spacePopupRef" opetateType="search" @confirm="handleConfirm"></spacePopup>
  </view>
</template>
<script>
import { sourceList } from '../static/var'
import { mapActions } from 'vuex'
import spacePopup from '@/pages-standard-process/task/components/space-popup'
export default {
  components: {
    spacePopup
  },
  props: {
    serviceId: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      show: false,
      columns: [],
      tabs: [
        {
          name: '全部空间',
          value: 'spaceCode'
        },
        {
          name: '变更来源',
          value: 'source'
        },
        {
          name: '品牌品类',
          value: 'brandCategorys'
        }
      ],
      brandCategoryList: [],
      spaceList: [],
      currentTab: 'spaceCode'
    }
  },
  async mounted() {
    const { status, message, data } = await this.$http('standardProcess/getBrandCategoryByServiceId', { serviceId: this.serviceId })
    if (!status) {
      this.$Toast(message || '品牌品类获取失败！')
    } else {
      this.brandCategoryList = data
      this.brandCategoryList.forEach((item) => {
        item.label = item.brandName + ' ' + item.categoryName
      })
      this.brandCategoryList.unshift({
        label: '全部',
        id: ''
      })
    }
    this.getSpaceTypeList()
  },
  methods: {
    ...mapActions(['getDictSimple']),
    async getSpaceTypeList() {
      // 空间类型字典
      const list = await this.getDictSimple({
        type: 'ROOT_MTDS_space_type_design',
        restart: true
      })
      //  目前用label查询
      this.spaceList = list.map((space) => {
        return {
          id: space.label,
          label: space.label
        }
      })
      this.spaceList.unshift({
        label: '全部',
        id: ''
      })
    },
    handleTab(item) {
      if (item.value === 'spaceCode') {
        this.$refs.spacePopupRef.open()
        //this.columns = [this.spaceList]
      } else if (item.value === 'source') {
        this.show = true
        this.columns = [sourceList]
      } else {
        this.show = true
        this.columns = [this.brandCategoryList]
      }
      this.currentTab = item.value
    },
    confirm(value) {
      this.show = false
      let params = value.value[0].id
      if (this.currentTab === 'brandCategorys') {
        params =
          this.brandCategoryList.find((item) => {
            return item.brandName + ' ' + item.categoryName === value.value[0].label
          }) || {}
      }
      this.$emit('confirm', this.currentTab, params)
      const label = value.value[0].label
      const tabs = this.tabs.find((item) => {
        return item.value === this.currentTab
      })
      if (label === '全部') {
        const labelMap = {
          spaceCode: '全部空间',
          source: '变更来源',
          brandCategorys: '品牌品类'
        }
        tabs.name = labelMap[this.currentTab]
      } else {
        tabs.name = label
      }
    },
    handleConfirm(list) {
      const selectList = JSON.parse(JSON.stringify(list))
      selectList.forEach((item) => {
        item.spaceCode = item.spaceCode
        item.spaceName = item.spaceName
        item.twoSpaceCode = item.twoSpaceCode
        item.twoSpaceName = item.twoSpaceName
      })
      this.$emit('confirm', this.currentTab, selectList)
      const tabs = this.tabs.find((item) => {
        return item.value === this.currentTab
      })
      if (!selectList.length) {
        const labelMap = {
          spaceCode: '全部空间',
          source: '变更来源',
          brandCategorys: '品牌品类'
        }
        tabs.name = labelMap[this.currentTab]
      } else {
        tabs.name = selectList.map((item) => item.twoSpaceName).join('、')
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.plan-alteration__pick {
  padding: 20rpx;
}
.tabs-container {
  font-size: 26rpx;
}
</style>
