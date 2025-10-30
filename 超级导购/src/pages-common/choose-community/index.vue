<template>
  <view>
    <sl-search v-model="searchStr" placeholder="请输入小区名称" @onSearch="getListSearch"></sl-search>
    <sl-scroll-view ref="opScrollView">
      <view slot="content">
        <view class="option-list" v-if="!single">
          <checkbox-group @change="checkboxChange">
            <view class="option-list-item" v-for="(item, index) in dataList" :key="index">
              <label class="option-list-item-label">
                <checkbox color="#4378ff" :value="item.id"></checkbox>
                <view class="option-list-item-label-name">{{ item.name }}</view>
              </label>
            </view>
          </checkbox-group>
        </view>
        <view class="option-list" v-else>
          <radio-group @change="radioChange">
            <view class="option-list-item" v-for="(item, index) in dataList" :key="index">
              <label class="option-list-item-label">
                <radio color="#4378ff" :value="item.id"></radio>
                <view class="option-list-item-label-name">{{ item.name }}</view>
              </label>
            </view>
          </radio-group>
        </view>
        <view class="safe-padding-bottom" style="height: 100rpx"></view>
      </view>
    </sl-scroll-view>
    <div class="fixed-footer safe-padding-bottom">
      <view class="fixed-footer-box">
        <u-button type="error" @click="handleCancel" customStyle="width: 47%;">取消</u-button>
        <u-button type="primary" @click="handleSubmit" customStyle="width: 47%;">
          确定
          <span v-if="!single">({{ checkedData.length }})</span>
        </u-button>
      </view>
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
    ...mapGetters(['userInfo'])
  },
  methods: {
    checkboxChange({ detail: { value } }) {
      this.checkedData = value
    },
    radioChange({ detail: { value } }) {
      this.checkedSingle = value
    },
    getListSearch(txt) {
      this.searchStr = txt
      this.getList()
    },
    async getList() {
      if (this.loading === 'loading') {
        return false
      }
      this.dataList = []
      this.loading = 'loading'
      // 查询虚拟门店
      const { status, data } = await this.$http('customer/getCommunityPage', {
        orgId: this.userInfo?.orgId,
        pageNo: 1,
        pageSize: 1000,
        name: this.searchStr
      })
      if (!status) {
        this.loading = 'error'
        return false
      }
      this.dataList = data?.records || []
      this.loading = 'success'
    },
    handleCancel() {
      this.$back()
    },
    handleSubmit() {
      if (this.single) {
        this.checkedData = [this.checkedSingle]
      }
      if (!this.checkedData.length) {
        return Toast('请选择小区')
      }
      const checkedData = this.dataList.filter((x) => this.checkedData.includes(x.id))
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
.option-list {
  background: #fff;
  padding: 0 24rpx;
  .option-list-item {
    padding: 24rpx;
    .option-list-item-label {
      display: flex;
      align-items: center;
      .option-list-item-label-name {
        margin-left: 24rpx;
      }
    }
  }
}
.fixed-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: #f5f5f5;
  .fixed-footer-box {
    padding: 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
