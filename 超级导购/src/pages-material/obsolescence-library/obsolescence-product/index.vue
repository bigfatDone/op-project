<template>
  <view>
    <sl-scroll-page :list="dataList" :topHeight="topHeight" :total="total" :loading="loading" @reachBottom="reachBottom" ref="opScrollList">
      <view slot="head" class="op-bg-fff op-m-b-20">
        <sl-search @onSearch="onSearch" bgColor="#EDEFF4" placeholder="请输入搜索关键字" clearabled v-model="params.likeKeyWord">
          <template #right>
            <view @click="showPicker" class="op-p-l-20">
              <u--text
                align="center"
                :text="text"
                :color="currentCode !== 'all' ? '#4378ff' : '#333'"
                :suffixIcon="!screenStatus ? 'arrow-down-fill' : 'arrow-up-fill'"
                :iconStyle="iconStyle"
              ></u--text>
            </view>
          </template>
        </sl-search>
      </view>
      <template #content>
        <view class="op-flex op-bg-fff op-p-30 op-m-b-20 op-m-l-20 op-m-r-20 product_item" v-for="(item, index) in dataList" :key="index">
          <view class="op-flex-start op-m-r-20" v-if="item.imgSrc">
            <sl-image-custom
              width="180rpx"
              height="180rpx"
              radius="12rpx"
              :setBgColor="false"
              :src="handleImgFn(item.imgSrc)"
              mode="aspectFit"
            ></sl-image-custom>
          </view>
          <view :class="item.imgSrc ? 'op-flex-1' : 'op-width-100'">
            <view class="op-flex op-color-333">
              <view class="product_item-title op-font-34">{{ item.name }}</view>
            </view>
            <view class="op-flex op-m-t-10 op-color-666 op-font-24">
              <view class="op-flex-1">产品编码</view>
              <view class="op-flex op-flex-end">{{ item.productNo || '' }}</view>
            </view>
            <view class="op-flex op-m-t-10 op-color-666 op-font-24">
              <view class="op-flex-1">一级目录</view>
              <view class="op-flex op-flex-end">{{ item.classify1 || '' }}</view>
            </view>
            <view class="op-flex op-m-t-10 op-color-666 op-font-24">
              <view class="op-flex-1">二级目录</view>
              <view class="op-flex op-flex-end">{{ item.classify2 || '' }}</view>
            </view>
            <u-transition :show="item.showMore">
              <view class="op-flex op-m-t-10 op-color-666 op-font-24">
                <view class="op-flex-1">三级目录</view>
                <view class="op-flex op-flex-end">{{ item.classify3 || '' }}</view>
              </view>
              <view class="op-flex op-m-t-10 op-color-666 op-font-24">
                <view class="op-flex-1">四级目录</view>
                <view class="op-flex op-flex-end">{{ item.classify4 || '' }}</view>
              </view>
              <view class="op-flex op-m-t-10 op-color-666 op-font-24">
                <view class="op-flex-1">五级目录</view>
                <view class="op-flex op-flex-end">{{ item.classify5 || '' }}</view>
              </view>
              <view class="op-flex op-m-t-10 op-color-666 op-font-24">
                <view class="op-flex-1">六级目录</view>
                <view class="op-flex op-flex-end">{{ item.classify6 || '' }}</view>
              </view>
              <view class="op-flex op-m-t-10 op-color-666 op-font-24">
                <view class="op-flex-1">产品型号</view>
                <view class="op-flex op-flex-end">{{ item.model || '' }}</view>
              </view>
              <view class="op-flex op-m-t-10 op-color-666 op-font-24">
                <view class="op-flex-1">单位</view>
                <view class="op-flex op-flex-end">{{ item.unit || '' }}</view>
              </view>
            </u-transition>
            <view class="op-flex op-m-t-10 op-font-24">
              <view class="op-flex-1"></view>
              <view class="op-flex op-flex-end op-color-999 collapse_icon" @click="handleMoreFn(index)">
                {{ item.showMore ? '收起' : '展开' }}
                <u-icon :name="item.showMore ? 'arrow-up' : 'arrow-down'" color="#999999" size="19"></u-icon>
              </view>
            </view>
          </view>
        </view>
      </template>
    </sl-scroll-page>
    <u-picker
      :show="screenStatus"
      :columns="[classify1List]"
      keyName="name"
      @confirm="pickerConfirm"
      @cancel="screenStatus = false"
    ></u-picker>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath } from '@/utils/tools'
export default {
  props: {
    // 总高度 若有
    topHeight: {
      type: [Number, String],
      default: 0
    }
  },
  data() {
    return {
      loading: 'loading',
      classify1List: [{ name: '全部', code: 'all' }],
      currentCode: 'all',
      total: 0,
      dataList: [],
      params: {
        categoryId: '504',
        likeKeyWord: '',
        tags: [],
        pageNo: 1,
        pageSize: 20
      },
      text: '全部',
      screenStatus: false,
      iconStyle: {
        'font-size': '28rpx',
        'font-weight': '400',
        'padding-left': '10rpx',
        color: '#333'
      }
    }
  },
  computed: {
    ...mapGetters(['systemInfo'])
  },
  methods: {
    handleImgFn(path) {
      return handlePath(path, null, true)
    },
    pickerConfirm(obj) {
      this.currentCode = obj.value[0].code
      this.text = obj.value[0].name || '全部'
      this.params.pageNo = 1
      this.currentCode === 'all'
        ? (this.params.tags = [])
        : (this.params.tags = obj.value.map((tag) => {
            return {
              code: tag.code,
              typeCode: tag.typeCode
            }
          }))
      this.total = 0
      this.pickerClose()
      this.getPageList()
    },
    pickerClose() {
      this.screenStatus = false
      if (this.currentCode !== 'all') {
        this.iconStyle.color = '#4378ff'
      } else {
        this.iconStyle.color = '#333'
      }
    },
    handleMoreFn(index) {
      this.dataList[index].showMore = !this.dataList[index].showMore
    },
    // 打开筛选框
    showPicker() {
      this.screenStatus = true
    },
    reachBottom() {
      if (this.dataList.length < this.total) {
        this.getPageList(this.params.pageNo + 1)
      }
    },
    onSearch() {
      this.getPageList()
    },
    async getClassify1() {
      const { status, data, message } = await this.$http('material/getObsoleteProductClassify1')
      if (!status) {
        return this.$Toast(message)
      }
      data.forEach((item) => {
        this.classify1List.push(item)
      })
    },
    async getPageList(pageNo = 1) {
      if (pageNo === 1) {
        this.dataList = []
      }
      this.params.pageNo = pageNo
      this.loading = 'loading'
      const { status, data } = await this.$http('material/getArticleDetailPage', this.params)
      if (!status) {
        this.loading = 'error'
        return
      }
      const list = data.records.filter(Boolean).map((item, index) => {
        return {
          showMore: false,
          imgSrc: item?.url || '',
          ...JSON.parse(item.content)
        }
      })
      this.dataList = this.dataList.concat(list)
      this.total = data.total
      this.loading = 'success'
    },
    async initStart() {
      await this.getPageList()
      await this.getClassify1()
      this.loading = 'nomore'
    }
  }
}
</script>
<style lang="scss" scoped>
.product_item {
  border-radius: 16rpx;
  &-title {
    font-weight: 500;
  }
}
</style>
