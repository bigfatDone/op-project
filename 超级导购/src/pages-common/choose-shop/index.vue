<template>
  <view>
    <sl-search v-model="searchStr" placeholder="请输入搜索的门店名称" @onSearch="getListSearch"></sl-search>
    <sl-scroll-view ref="opScrollView">
      <view slot="content">
        <u-checkbox-group v-if="!single" placement="column" v-model="checkedData">
          <view
            v-for="(item, index) in showList"
            :key="index"
            class="op-bg-fff op-flex op-flex-items-center op-p-x-lg op-p-y-base u-border-bottom"
            @click="
              item.checked = !item.checked
              toggleItem(item)
            "
          >
            <div class="op-m-r-base">
              <u-checkbox :name="item.shopId" v-model="item.checked" @click.native.stop="toggleItem(item)">&nbsp;</u-checkbox>
            </div>
            <div class="file-info">
              <div class="op-font-28 op-color-333 op-nowrap">{{ item.shopName }}</div>
              <div class="op-font-24 op-color-999 op-m-t-sm">{{ item.shopLocationAddress || '' }}</div>
              <!-- <div class="op-font-24 op-color-999 op-m-t-sm">{{ item.shopTel }}</div> -->
            </div>
          </view>
        </u-checkbox-group>
        <u-radio-group v-else placement="column" v-model="checkedSingle">
          <view
            v-for="(item, index) in showList"
            :key="index"
            class="op-bg-fff op-flex op-flex-items-center op-p-x-lg op-p-y-base u-border-bottom"
            @click="
              item.checked = !item.checked
              toggleItemSingle(item)
            "
          >
            <div class="op-m-r-base">
              <u-radio :name="item.shopId">&nbsp;</u-radio>
            </div>
            <div class="file-info">
              <div class="op-font-28 op-color-333 op-nowrap">{{ item.shopName }}</div>
              <div class="op-font-24 op-color-999 op-m-t-sm">{{ item.shopLocationAddress || '' }}</div>
              <!-- <div class="op-font-24 op-color-999 op-m-t-sm">{{ item.shopTel }}</div> -->
            </div>
          </view>
        </u-radio-group>
        <view class="op-p-lg op-text-center show-more op-font-24" v-if="showNumber < dataList.length" @click="showNumber += 20">
          显示更多(已显示{{ showList.length }}个门店，共{{ dataList.length }}个门店)
        </view>
        <view class="safe-padding-bottom" style="height: 128rpx"></view>
      </view>
    </sl-scroll-view>
    <div class="fix-panel uni-app--maxwidth safe-padding-bottom">
      <div class="op-p-lg">
        <u-button type="primary" @click="handleSubmit">
          确定选择
          <span v-if="!single">({{ checkedData.length }})</span>
        </u-button>
      </div>
    </div>
  </view>
</template>
<script>
import { Toast } from '@/utils/dialog'
import { mapGetters } from 'vuex'
export default {
  data() {
    return {
      orgId: '',
      searchStr: '',
      dataList: [],
      checkedData: [],
      checkedSingle: '',
      showNumber: 20,
      callback: 'chooseShopCallback',
      // 是否单选
      single: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    showList() {
      return this.dataList.slice(0, this.showNumber)
    }
  },
  methods: {
    toggleItem(data) {
      const index = this.checkedData.findIndex((shopId) => data.shopId === shopId)
      if (index === -1) {
        this.checkedData.push(data.shopId)
      } else {
        this.checkedData.splice(index, 1)
      }
    },
    toggleItemSingle(data) {
      this.checkedSingle = data.shopId
    },
    getListSearch(txt) {
      this.searchStr = txt
      this.getList()
    },
    async getList() {
      if (this.loading === 'loading') {
        return false
      }
      const orgId = this.orgId || this.userInfo?.marketId || this.userInfo?.orgId || ''
      if (!orgId) {
        return false
      }
      this.dataList = []
      this.loading = 'loading'
      // 查询虚拟门店
      const { status, data } = await this.$http('common/getFictitiousShopListByConToPost', {
        orgId,
        searchStr: this.searchStr
      })
      if (!status) {
        this.loading = 'error'
        return false
      }
      const list = data.map((x) => ({
        ...x,
        checked: this.checkedData.includes(x.shopId)
      }))
      this.dataList = list
      this.loading = 'success'
    },
    handleSubmit() {
      if (this.single) {
        this.checkedData = [this.checkedSingle]
      }
      if (!this.checkedData.length) {
        return Toast('请选择门店')
      }
      const checkedData = this.dataList.filter((x) => this.checkedData.includes(x.shopId))
      uni.$emit(this.callback, checkedData)
      this.$back()
    }
  },
  onLoad({ callback, single }) {
    this.single = !!single
    if (callback) {
      this.callback = callback
    }
    this.getList()
    this.$refs.opScrollView.initScroll()
  }
}
</script>

<style lang="scss" scoped>
.fix-panel {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
}
.show-more {
  color: #4367ff;
}
</style>
