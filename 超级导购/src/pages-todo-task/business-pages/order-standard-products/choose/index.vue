<template>
  <view class="order-standard-products__choose">
    <!-- 滚动列表模块 -->
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading">
      <view slot="head">
        <sl-search
          placeholder="搜索标准品名称、编码、型号"
          v-model="params.searchKeyWord"
          backgroundColor="#f5f5f5"
          @onSearch="
            () => {
              getDataList()
            }
          "
          showAction
          clearabled
        >
          <template #right>
            <sl-icon space="10" name="shaixuan" color="#4367ff" size="18" @click="handleRightSearch"></sl-icon>
          </template>
        </sl-search>
      </view>
      <view slot="content">
        <view v-for="(item, index) in dataList" :key="index" @click="handleSelect(item)">
          <view class="op-flex-y-center op-p-10">
            <sl-choose-icon :value="selectedIds.includes(item.commodityId)"></sl-choose-icon>
            <view>
              <view class="title">{{ item.commodityName || '暂无' }}</view>
              <!-- 产品型号/产品规格 -->
              <view class="op-flex">
                <view class="label">型号/规格：</view>
                <view class="value">{{ item.modelAndSpecification || '暂无' }}</view>
              </view>
              <!-- 产品编码 -->
              <view class="op-flex">
                <view class="label">编码：</view>
                <view class="value">{{ item.no || '暂无' }}</view>
              </view>
              <view class="op-flex">
                <view class="label">描述：</view>
                <view class="value">{{ item.classify || '暂无' }}</view>
              </view>
            </view>
          </view>
          <u-line color="#EAEAEA" v-if="index !== dataList.length - 1" />
        </view>
      </view>
      <view slot="foot">
        <view class="op-flex op-flex-xy-center op-p-lg">
          <view class="op-flex-1">
            <u-button type="error" size="small" @click="$back()">关闭</u-button>
          </view>
          <view class="op-flex-1 op-m-l-lg">
            <u-button type="primary" size="small" @click="handleConfirm">确认</u-button>
          </view>
        </view>
      </view>
    </sl-scroll-page>
    <SearchPopup ref="searchPopupRef" :params="params" @confirm="searchPopupConfirm"></SearchPopup>
  </view>
</template>

<script>
import SearchPopup from './components/searchPopup.vue'
export default {
  components: { SearchPopup },
  data() {
    return {
      loading: '',
      params: {
        name: '', // 名称
        id: '', // 商品ID
        no: '', // 产品编码
        applicableProductChannels: [], // 产品渠道
        attributeCon: [],
        brand: '', // 品牌
        category: '', // 品类
        combination: false,
        marketClassify: '', // 所属事业线
        productType: 'STANDARD', // CUSTOMIZED,STANDARD,SIMPLE,COUPON,MATERIALS
        searchKeyWord: '',
        status: null, // 商品状态 ENABLE,DISABLE
        pageNo: 1,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: [],
      indexList: [],
      employeesListMap: {},
      // 已选择的数据idlist
      selectedIds: [],
      // 已选择的数据dataobj
      selectedDataObj: {}
    }
  },
  computed: {},
  methods: {
    onRefresh() {
      this.getDataList()
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 显示筛选面板
    handleRightSearch() {
      this.$refs.searchPopupRef && this.$refs.searchPopupRef.show()
    },
    // 重置params
    resetParams() {
      const { brand, category, belongMarketClassify } = this.params
      this.params = {
        name: '', // 名称
        id: '', // 商品ID
        no: '', // 产品编码
        applicableProductChannels: [], // 产品渠道
        attributeCon: [],
        brand, // 品牌
        category, // 品类
        combination: false,
        marketClassify: belongMarketClassify, // 所属事业线
        productType: 'STANDARD', // CUSTOMIZED,STANDARD,SIMPLE,COUPON,MATERIALS
        searchKeyWord: '',
        status: null, // 商品状态 ENABLE,DISABLE
        pageNo: 1,
        pageSize: 10
      }
    },
    // 获取标准品列表
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])

      this.loading = 'loading'
      this.params.pageNo = pageNo

      const params = this.$deepClone(this.params)
      Object.keys(params).forEach((key) => {
        if (params[key] === null || params[key] === '' || JSON.stringify(params[key]) === '[]') {
          if (key !== 'attributeCon') {
            delete params[key]
          }
        }
      })
      try {
        const { status, data, message } = await this.$http('todoTask/queryCommodityByPageFromES', params, { loading: '获取数据中...' })
        this.loading = 'success'
        uni.stopPullDownRefresh()
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '获取标准品')
          return
        }
        const makeText = (info, columns) => {
          const data = columns.reduce((prev, next) => {
            const text = info[next] || info['column-' + next] || ''
            text && prev.push(text)
            return prev
          }, [])
          return data.join('/')
        }
        // 将attributes数据拉平
        const handleBaseInfo = (item) => {
          const baseInfo = this.$deepClone(item)
          return (item.attributes || []).reduce((prev, next) => {
            prev['column-' + next.attributeCode] = next.attributeDisplayValues ? next.attributeDisplayValues[0] : null
            return prev
          }, baseInfo)
        }
        const list = (data.records || []).reduce((cur, next) => {
          const baseInfo = handleBaseInfo(next)
          cur.push({
            commodityId: baseInfo.id,
            commodityName: baseInfo.name,
            quantity: 1,
            no: baseInfo.no,
            modelAndSpecification: makeText(baseInfo, ['model', 'specification']),
            classify: makeText(baseInfo, ['classify1', 'classify2', 'classify3', 'classify4', 'classify5', 'classify6']),
            baseInfo
          })
          return cur
        }, [])

        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    // 选择标准品
    handleSelect(item) {
      const index = this.selectedIds.indexOf(item.commodityId)
      if (index < 0) {
        this.selectedIds.push(item.commodityId)
        this.selectedDataObj[item.commodityId] = this.$deepClone(item)
      } else {
        this.selectedIds.splice(index, 1)
      }
    },
    // 筛选面板选择回调
    searchPopupConfirm(data) {
      this.params.attributeCon = data
      this.getDataList()
    },
    // 确认选择
    handleConfirm() {
      const selectedList = (this.selectedIds || []).reduce((prev, next) => {
        prev.push(this.selectedDataObj[next])
        return prev
      }, [])
      uni.$emit('ORDER_STANDARD_PRODUCTS_CHOOSE', selectedList)
      this.$back()
    }
  },
  onLoad(query) {
    this.selectedIds = query?.selectIds ? query?.selectIds.split(',') : []
    this.selectedIds.forEach((item) => {
      this.selectedDataObj[item] = {
        commodityId: item
      }
    })
    this.params.brand = query?.brand
    this.params.category = query?.category
    this.params.belongMarketClassify = query?.belongMarketClassify

    this.getDataList()

    const pageTitle = query?.title || '选择标准品'
    uni.setNavigationBarTitle({ title: decodeURIComponent(pageTitle) })
  },
  onPullDownRefresh() {
    this.getDataList()
  }
}
</script>
<style>
page {
  background-color: #fff;
}
</style>
<style lang="scss" scoped>
.order-standard-products__choose {
  .title {
    font-size: 32rpx;
    color: #111;
    font-weight: 500;
  }
  .label {
    width: 150rpx;
  }
  .value {
    flex: 1;
  }
  .label,
  .value {
    font-size: 26rpx;
    font-weight: 400;
    color: #666;
  }
}
</style>
