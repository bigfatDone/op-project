<template>
  <div>
    <div class="search op-p-lg">
      <sl-search
        class="op-flex-1"
        placeholder="请输入搜索关键字"
        padding="0"
        bgColor="#f1f3f8"
        v-model="queryForm.searchStr"
        @onSearch="onSearch"
        :clearabled="true"
        :showAction="false"
        ref="opSearchRef"
      >
        <template #right>
          <view class="search-btn op-m-l-10" @click="onSearch">搜索</view>
        </template>
      </sl-search>
    </div>
    <scroll-view id="scrollContent" class="scroll-content" :scroll-y="true" @scrolltolower="reachBottom">
      <view class="op-height-100 op-p-lg">
        <view v-if="loadingText" class="empty op-flex op-flex-xy-center">
          <u-empty width="100%" mode="list" :text="loadingText" :textSize="16"></u-empty>
        </view>
        <view class="option op-bg-fff op-m-b-lg op-p-lg" v-for="(item, index) in dataList" :key="index" @click="chooseChange(index)">
          <view class="op-flex op-flex-y-center">
            <sl-choose-icon :value="item.isChecked" activeColor="#4378FF" shape="circle"></sl-choose-icon>
            <view class="op-m-l-lg">
              <view>{{ item.orgName }}</view>
              <view class="op-m-t-lg">{{ item.orgNo }}</view>
            </view>
          </view>
        </view>
      </view>
    </scroll-view>

    <div class="footer-wrap op-bg-fff op-p-b-lg">
      <view class="op-flex op-p-b-lg op-p-lg">
        <view class="op-flex-1 op-p-r-sm">
          <u-button
            text="取消"
            :customStyle="{
              height: '88rpx',
              fontSize: '32rpx',
              borderRadius: '44rpx',
              color: '#666666',
              border: '1rpx solid #999999',
              fontWeight: 600,
              backgroundColor: '#ffffff'
            }"
            @click="$back()"
          ></u-button>
        </view>
        <view class="op-flex-1 op-p-l-sm">
          <u-button
            text="确定"
            :customStyle="{
              height: '88rpx',
              fontSize: '32rpx',
              borderRadius: '44rpx',
              color: '#ffffff',
              border: '1rpx solid #4378ff',
              fontWeight: 600,
              backgroundColor: '#4378ff'
            }"
            @click="handleSubmit"
          ></u-button>
        </view>
      </view>
    </div>
  </div>
</template>
<script>
import { mapGetters } from 'vuex'
import { Toast } from '@/utils/dialog'

export default {
  components: {},
  data() {
    return {
      loadingText: '请输入关键字进行搜索',
      queryForm: {
        searchStr: '',
        orgBelongMarketClassifyList: [],
        pageNo: 1,
        pageSize: 20
      },
      isChecked: false,
      multipleChoose: false,
      total: 0,
      dataList: []
    }
  },
  computed: {
    ...mapGetters(['systemInfo', 'userInfo'])
  },
  created() {},
  onLoad(query) {
    this.queryForm.orgBelongMarketClassifyList = (this.userInfo?.belongMarketClassifyList || []).map((item) => item.belongMarketClassify)
    this.multipleChoose = query.isMultiple === 'yes'
  },
  methods: {
    onSearch() {
      if (!this.queryForm.searchStr) {
        return Toast('请输入关键字')
      }
      this.dataList = []
      this.getList()
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.queryForm.pageNo += 1
        this.getList()
      }
    },
    async getList() {
      uni.showLoading()
      this.loadingText = '数据加载中...'
      const { status, data, message } = await this.$http('HonorWall/getOrgPageListByConToPost', this.queryForm)
      if (!status) {
        uni.hideLoading()
        uni.showToast({ title: message, icon: 'none', duration: 3000 })
        this.loadingText = '数据加载异常'
        return
      }
      this.total = data.total
      this.dataList = this.dataList.concat(
        (data.records || []).map((item) => {
          return {
            ...item,
            isChecked: false
          }
        })
      )
      if (!data.total) {
        this.loadingText = '暂无数据'
      } else {
        this.loadingText = ''
      }
      uni.hideLoading()
    },
    chooseChange(index) {
      if (!this.multipleChoose) {
        this.dataList.forEach((item) => {
          item.isChecked = false
        })
      }
      this.dataList[index].isChecked = !this.dataList[index].isChecked
    },
    handleSubmit() {
      const checkedData = this.dataList.filter((item) => item.isChecked)
      if (!checkedData.length) {
        return Toast('请选择商场')
      }
      uni.$emit('choose-market', checkedData)
      this.$back()
    }
  }
}
</script>

<style lang="scss" scoped>
.search {
  width: 750rpx;
  background-color: #fff;
  box-sizing: border-box;

  .search-btn {
    padding: 12rpx 30rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 999rpx;
    border: 2rpx solid #c4d5ff;
    font-size: 22rpx;
    font-weight: 400;
    color: #ffffff;
    text-align: center;
  }
}
.scroll-content {
  width: 750rpx;
  height: 81vh;
  overflow-y: scroll;
  scrollbar-width: none;
  padding-bottom: 50rpx;
  .empty {
    height: 100%;
  }
  .option {
    border-radius: 16rpx;
  }
}
.footer-wrap {
  background-color: #ffffff;
  width: 750rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  z-index: 20;
}
</style>
