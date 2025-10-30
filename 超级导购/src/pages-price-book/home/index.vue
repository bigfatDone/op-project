<template>
  <div class="op-full-page">
    <!-- 搜索栏 -->
    <sl-search placeholder="索引码/元件名称/工艺编码" @onSearch="handleSearch"></sl-search>
    <!-- op-flex op-flex-around op-flex-y-center  -->
    <div class="op-p-x-10 op-p-t-sm op-p-b-lg">
      <div class="conditions-panel" v-for="(item, index) in paramsList" :key="index" @click="openPicker(item, index)">
        <u--text
          :lines="1"
          :text="dictsParams[item.key] ? dictsParams[item.key].label || item.title : item.title"
          suffixIcon="arrow-down"
          align="center"
          :color="item.select ? '#3c5efe' : ''"
        ></u--text>
        <!-- <u--text :lines="1" :text="item.title" suffixIcon="arrow-down" align="center" v-else></u--text> -->
      </div>
    </div>
    <u-picker
      :show="belongTypeListShow"
      :columns="belongTypeList"
      :visibleItemCount="6"
      keyName="label"
      @close="closeBelongTypeListShow"
      @cancel="closeBelongTypeListShow"
      @confirm="belongTypeListConfirm"
      ref="belongTypeRef"
      :immediateChange="true"
    ></u-picker>
    <!-- 内容部分 -->
    <div class="op-flex">
      <!-- 左边分类 -->
      <view class="page-left">
        <sl-scroll-view listId="wordingLabelList" ref="opScrollView">
          <div class="label-panel" slot="content">
            <div class="label-list">
              <div
                :class="[
                  'item',
                  params.labelList === item.id && 'active',
                  index === labelListIndex + 1 && 'active-down',
                  index === labelListIndex - 1 && 'active-up'
                ]"
                v-for="(item, index) in labelList"
                :key="item.id"
                @click="toggleQuery(item)"
              >
                {{ item.name }}
              </div>
            </div>
          </div>
        </sl-scroll-view>
      </view>
      <!-- 右边内容 -->
      <view class="op-flex-1 op-bg-fff">
        <sl-scroll-list
          listId="wordingList"
          :list="dataList"
          :total="total"
          @reachBottom="reachBottom"
          :loading="loadStatus"
          ref="opScrollList"
        >
          <view class="wording-list op-p-y-lg op-p-x-base" v-if="dataList.length" slot="content">
            <template v-for="(item, index) in dataList">
              <view class="item op-m-b-lg" :key="index" v-if="item.children.length">
                <view class="op-p-x-sm"><u--text :text="item.name" :bold="true"></u--text></view>
                <view class="action op-p-t-10">
                  <view
                    class="link"
                    :key="oneindex"
                    v-for="(one, oneindex) in item.children"
                    @click="goToDetail(one)"
                    :class="selectOne.id === one.id ? 'link-active' : ''"
                  >
                    <view class="link-content">
                      {{ one.name }}
                    </view>
                  </view>
                  <!-- <div class="link" v-for="(one, oneindex) in item.children" :key="oneindex" @click="goToDetail(one)">
                    <view class="radius">
                      <u-image src="https://cdn.uviewui.com/uview/album/1.jpg" width="100%" height="60" :radius="5"></u-image>
                    </view>
                    <view class="op-p-y-20 op-p-x-10">
                      <u-button type="primary" :text="one.name"></u-button>
                      <u-text :text="one.name" align="center" size="12" color="#909399" :lines="1"></u-text>
                    </view>
                  </div> -->
                </view>
              </view>
              <view
                class="link"
                :key="index"
                v-if="!item.children.length"
                @click="goToDetail(item)"
                :class="selectOne.id === item.id ? 'link-active' : ''"
              >
                <view class="link-content">
                  {{ item.name }}
                </view>
              </view>
              <!-- <div class="link op-p-t-10 op-p-x-base" :key="index" v-if="!item.children.length" @click="goToDetail(item)">
                <view class="radius">
                  <u-image src="https://cdn.uviewui.com/uview/album/1.jpg" width="100%" height="60" :radius="5"></u-image>
                </view>
                <view class="op-p-y-20 op-p-x-10">
                  <u-button type="primary" :text="item.name"></u-button>
                  <u-text :text="item.name" align="center" size="12" color="#909399" :lines="1"></u-text>
                </view>
              </div> -->
            </template>
          </view>
        </sl-scroll-list>
      </view>
    </div>
  </div>
</template>
<script>
import { mapActions, mapGetters } from 'vuex'
import { Toast, Confirm } from '@/utils/dialog'
import { handleCopy } from '@/utils/uniapi'
export default {
  data() {
    return {
      defaultIndex: [0],
      loadStatus: '',
      isLoadEnd: 0,
      isSelectorPage: false,
      isFavorite: false, // 是否收藏
      backToUrl: '', // 临时编辑完成跳转页面
      callback: 'wordingListSelect',
      // 加载更多
      total: 0,
      labelList: [],
      dataList: [],
      belongTypeListShow: false,
      params: {
        labelList: '',
        belongMarketClassify: ''
      },
      paramsList: [
        {
          title: '品牌',
          key: 'ROOT_brand',
          select: false
        },
        {
          title: '品类',
          key: 'ROOT_category',
          select: false
        },
        {
          title: '产品渠道',
          key: 'ROOT_ProductChannel',
          select: false
        }
      ],
      belongTypeList: [],
      dicts: {
        ROOT_brand: [],
        ROOT_category: [],
        ROOT_ProductChannel: [],
        ROOT_ProductChannelAll: []
      },
      dictsParams: {
        ROOT_brand: '',
        ROOT_category: '',
        ROOT_ProductChannel: ''
      },
      selectLeft: {},
      selectOne: {}
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo', 'environmentInfo']),
    labelListIndex() {
      return this.labelList.findIndex((x) => x.id === this.params.labelList)
    },
    userId() {
      return this?.userInfo?.mtdsUserId
    }
  },
  methods: {
    ...mapActions(['getDictSimple', 'selectDictMapByCon']),
    handleCopy,
    reduce(arr, id) {
      const hash = {}
      return arr.reduce((tempArr, item) => {
        hash[item[id]] ? '' : (hash[item[id]] = true && tempArr.push(item))
        return tempArr
      }, [])
    },
    async getProductChannelListFun(flag) {
      return new Promise((resolve, reject) => {
        this.dealCategory(flag).then((params) => {
          if (this.dictsParams['ROOT_brand']?.value && this.dictsParams['ROOT_category']?.value) {
            this.$showLoading('正在获取列表')
            this.$http('priceBook/getSelectChannelList', {
              brand: this.dictsParams['ROOT_brand']?.value || '',
              category: this.dictsParams['ROOT_category']?.value || ''
            }).then((res) => {
              const { status, data } = res

              if (status && data) {
                this.$set(this.dicts, 'ROOT_ProductChannelAll', data)
              } else if (!status) {
                this.dicts['ROOT_ProductChannelAll'] = []
                this.dicts['ROOT_ProductChannel'] = []
                this.dictsParams['ROOT_ProductChannel'] = {}
              }
              // const list = this.dicts['ROOT_ProductChannelAll'].map((one) => {
              //   if (this.dictsParams['ROOT_brand'].value === one.brand && this.dictsParams['ROOT_category'].value === one.category) {
              //     return {
              //       label: one.channelName,
              //       value: one.channel,
              //       type: 'ROOT_ProductChannel'
              //     }
              //   }
              // })
              // const fileList = list.filter((one) => {
              //   if (one && one.label) {
              //     return one
              //   }
              // })
              this.dicts['ROOT_ProductChannel'] = []
              this.dictsParams['ROOT_ProductChannel'] = {}
              this.dicts['ROOT_ProductChannel'] = this.dicts['ROOT_ProductChannelAll'].map((one) => {
                return {
                  label: one.channelName,
                  value: one.channel,
                  type: 'ROOT_ProductChannel'
                }
              })
              if (this.dicts['ROOT_ProductChannel'].length) {
                this.dictsParams['ROOT_ProductChannel'] = this.dicts['ROOT_ProductChannel'][0]
                this.getLabelList()
              } else {
                this.labelList = []
                this.dataList = []
                this.total = 0
                this.$Toast('暂无相应的产品渠道')
              }
              this.$hideLoading()
              resolve()
            })
          }
        })
      })
    },
    async getBCSortList() {
      const { status, data } = await this.$http('priceBook/getBrandCategorySortList')
      if (!status) {
        return []
      }
      return data
    },
    async getDictsList() {
      // 品牌排序标准
      const data = await this.getBCSortList()
      const brandSortStandard = data
        .map((item) => {
          return { label: item.dictLabel, value: item.dictValue, sort: item.sort, type: 'ROOT_brand' }
        })
        .sort((prev, cur) => prev.sort - cur.sort)
      const currentBrands = this.userInfo?.brandCategoryList.map((item) => item.brand)
      if (this.userInfo?.brandCategoryList?.length) {
        const ROOT_brand = []
        brandSortStandard.map((item) => {
          if (currentBrands.includes(item.value)) {
            ROOT_brand.push({
              label: item.label,
              value: item.value,
              type: 'ROOT_brand'
            })
          }
        })
        this.$set(this.dicts, 'ROOT_brand', this.reduce(ROOT_brand, 'value'))
        this.$set(this.dictsParams, 'ROOT_brand', this.reduce(ROOT_brand, 'value')?.length ? this.reduce(ROOT_brand, 'value')[0] : {})

        this.getProductChannelListFun(true)
      }
    },
    async dealCategory(flag) {
      console.log(flag)
      // 品类排序标准
      const res = new Map()
      const data = await this.getBCSortList()
      const categorySortStandard = data
        .reduce((prev, cur) => {
          cur.children.map((child) => {
            prev.push({
              label: child.dictLabel,
              value: child.dictValue,
              sort: child.sort,
              type: 'ROOT_category'
            })
          })
          return prev
        }, [])
        .filter((a) => !res.has(a.value) && res.set(a.value, 1) && !res.has(a.label) && res.set(a.label, 1))
        .sort((prev, cur) => prev.sort - cur.sort)
      return new Promise((resolve, reject) => {
        let ROOT_category = []
        this.userInfo?.brandCategoryList.map((item) => {
          if (this.dictsParams['ROOT_brand']?.value === item.brand) {
            ROOT_category.push({
              label: item.categoryName,
              value: item.category,
              type: 'ROOT_category'
            })
          }
        })
        const currentBrandCategory = ROOT_category.map((item) => item.value)
        ROOT_category = categorySortStandard
          .map((item) => {
            if (currentBrandCategory.includes(item.value)) {
              return item
            }
          })
          .filter(Boolean)
        this.$set(this.dicts, 'ROOT_category', this.reduce(ROOT_category, 'value'))
        if (flag) {
          this.$set(this.dictsParams, 'ROOT_category', this.dicts['ROOT_category']?.length ? this.dicts['ROOT_category'][0] : {})
          this.$set(this.dictsParams, 'ROOT_ProductChannel', {})
        } else if (!flag) {
          if (!this.dictsParams['ROOT_category']?.value) {
            this.$set(this.dictsParams, 'ROOT_category', this.dicts['ROOT_category']?.length ? this.dicts['ROOT_category'][0] : {})
          }
        }
        resolve(this.dictsParams)
      })
    },
    openPicker(item, index) {
      this.paramsList.forEach((one) => {
        if (one.key === item.key) {
          one.select = !item.select
        }
      })

      // eslint-disable-next-line default-case
      switch (item.key) {
        case 'ROOT_brand':
          this.belongTypeList = [this.dicts['ROOT_brand']]
          break
        case 'ROOT_category':
          this.belongTypeList = [this.dicts['ROOT_category']]
          break
        case 'ROOT_ProductChannel':
          this.belongTypeList = [this.dicts['ROOT_ProductChannel']]
          break
      }
      if (this.belongTypeList.length) {
        const defaultIndex = this.belongTypeList[0].findIndex((x) => x.value === this.dictsParams[item.key]?.value)
        this.defaultIndex = defaultIndex === -1 ? [0] : [defaultIndex]
        this.$refs.belongTypeRef.setIndexs(this.defaultIndex)
      }
      this.belongTypeListShow = true
    },
    goToDetail(item) {
      this.selectOne = item
      this.$jumpTo({
        name: 'price-book-list',
        params: {
          brand: this.dictsParams['ROOT_brand']?.value,
          category: this.dictsParams['ROOT_category']?.value,
          channel: this.dictsParams['ROOT_ProductChannel']?.value,
          // catalogId: this.selectLeft.id
          catalogId: item.id
        }
      })
    },
    toggleQuery(item) {
      this.params.labelList = item.id
      this.selectLeft = item
      this.getDataList(item)
    },
    closeBelongTypeListShow() {
      this.belongTypeListShow = false
      this.paramsList.forEach((one) => {
        one.select = false
      })
    },
    belongTypeListConfirm(e) {
      const type = e.value[0].type
      this.dictsParams[type] = e.value[0]
      this.params.belongType = e.value[0].value
      this.belongTypeListShow = false
      this.paramsList.forEach((one) => {
        one.select = false
      })
      this.selectOne = {}
      if (type === 'ROOT_brand') {
        this.getProductChannelListFun(true)
      } else if (type === 'ROOT_category') {
        this.getProductChannelListFun()
      } else {
        this.$showLoading('正在获取列表')
        this.getLabelList()
        this.$hideLoading()
      }
    },
    // 输入框搜索 change
    handleSearch(val) {
      this.$jumpTo({
        name: 'price-book-list',
        params: {
          brand: this.dictsParams['ROOT_brand']?.value,
          category: this.dictsParams['ROOT_category']?.value,
          channel: this.dictsParams['ROOT_ProductChannel']?.value,
          catalogId: '',
          keyword: val
        }
      })
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    getDataList(item) {
      this.$showLoading('正在获取列表')
      this.dataList = this.labelList.find((one) => one.id === item.id) ? this.labelList.find((one) => one.id === item.id)?.children : []
      this.$hideLoading()
    },
    async getLabelList() {
      if (this.loadStatus === 'loading') {
        return false
      }
      this.loadStatus = 'loading'
      if (
        this.dictsParams['ROOT_brand']?.value &&
        this.dictsParams['ROOT_category']?.value &&
        this.dictsParams['ROOT_ProductChannel']?.value
      ) {
        const { status, data } = await this.$http('priceBook/getSelectCatalogueList', {
          brand: this.dictsParams['ROOT_brand']?.value,
          category: this.dictsParams['ROOT_category']?.value,
          channel: this.dictsParams['ROOT_ProductChannel']?.value
        })
        if (status) {
          this.labelList = data
          this.toggleQuery(data?.length ? data[0] : {})
        } else {
          this.loadStatus = 'error'
          this.labelList = []
          this.dataList = []
          this.total = 0
          this.$hideLoading()
          return false
        }
      }
      this.loadStatus = 'success'
      this.$hideLoading()
    },
    async initStart() {
      if (this.isLoadEnd) {
        return
      }
      this.$showLoading('正在获取列表')
      this.getLabelList()

      this.loadStatus = 'loadmore'
      const scrollView = this.$refs.opScrollView
      scrollView.initScroll()
      const scrollList = this.$refs.opScrollList
      scrollList.initScroll()
      this.isLoadEnd = 1
    }
  },
  // 下拉刷新触发对应组件的刷新事件
  onPullDownRefresh() {
    this.loadStatus = 'loadmore'
    this.dataList = []
    this.getDataList().finally(() => {
      uni.stopPullDownRefresh()
    })
  },
  onLoad(query) {
    query?.title &&
      uni.setNavigationBarTitle({
        title: query.title
      })
    Promise.all([this.getDictsList()]).then((res) => {
      this.initStart()
    })
  }
}
</script>

<style lang="scss" scoped>
.conditions-panel {
  display: inline-block;
  width: calc((100% / 3) - 24rpx);
  padding: 0 10rpx;
  border-right: 2px solid #e2e2e2;
  &:nth-last-child(1) {
    border-right: 0;
  }
  .item {
    font-size: 28rpx;
    padding: 0 24rpx;
    height: 42rpx;
    line-height: 42rpx;
    color: #666;
    position: relative;
    // top: -6rpx;
    &.active {
      color: $u-type-primary;
      &:after {
        content: '';
        display: block;
        position: absolute;
        left: 50%;
        bottom: -15rpx;
        margin-left: -15rpx;
        width: 30rpx;
        height: 5rpx;
        background-color: $u-type-primary;
      }
    }
  }
}
.action-btn {
  width: 169rpx;
  height: 64rpx;
  line-height: 64rpx;
  border-radius: 34rpx;
  font-size: 26rpx;
  // font-weight: bold;
  background-color: $u-type-primary;
  color: #fff;
  text-align: center;
}

.page-left {
  width: 210rpx;
}
.label-panel {
  .label-list {
    background-color: #fff;
  }
  .item {
    width: 210rpx;
    box-sizing: border-box;
    background-color: #f1f3f5;
    font-size: $uni-font-size-base;
    color: $uni-text-color-grey;
    padding-left: 55rpx;
    line-height: 100rpx;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    &.active {
      padding-left: 43rpx;
      border-left: 8rpx solid $u-type-primary;
      color: $u-type-primary;
      background-color: #fff;
    }
    &.active-up {
      border-bottom-right-radius: 16rpx;
    }
    &.active-down {
      border-top-right-radius: 16rpx;
    }
  }
}
.link {
  display: inline-block;
  width: calc((100%) / 3 - 0px);
  text-align: center;
  color: #333333;
  margin-bottom: 10rpx;
  &.link-active {
    .link-content {
      background: #acd1f7;
      color: white;
    }
  }
  .link-content {
    display: flex;
    justify-content: center;
    align-items: center;
    margin: 0 6rpx;
    width: calc(100% -8rpx);
    height: 100rpx;
    // border: 4rpx solid #999;
    background: #e9eff7;
    border-radius: 10rpx;
    padding: 10rpx;
    box-sizing: border-box;
    font-size: 24rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    -webkit-line-clamp: 2; //设置超出行数，要设置超出几行显示省略号就把这里改成几
    -webkit-box-orient: vertical;
    line-height: 28rpx;
  }
  span:active {
    opacity: 0.3;
  }
  .radius {
    padding: 0 10rpx;
  }
}

.wording-list {
  display: flex;
  flex-wrap: wrap;

  .item {
    width: 100%;

    .iconfont {
      margin-right: $uni-spacing-row-sm;
    }
    .title {
      font-size: $uni-font-size-sm;
      color: $uni-text-color;
      margin-bottom: $uni-spacing-col-base;
      text-overflow: -o-ellipsis-lastline;
      overflow: hidden;
      text-overflow: ellipsis;
      display: -webkit-box;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      -webkit-box-orient: vertical;
    }

    .tag {
      display: inline-block;
      color: #ffffff;
      background-color: #3c9cff;
      border-width: 1px;
      border-color: #3c9cff;
      height: 22px;
      line-height: 22px;
      padding: 0 5px;
      border-radius: 3px;
    }

    .count {
      font-size: $uni-font-size-sm;
      color: $uni-text-color-grey;
      width: 120rpx;
    }

    .action {
      display: flex;
      flex-wrap: wrap;
      font-size: $uni-font-size-sm;
      // .link {
      //   display: inline-block;
      //   width: calc((100%) / 3 - 0px);
      //   text-align: center;
      //   color: $u-type-primary;
      //   span:active {
      //     opacity: 0.3;
      //   }
      //   .radius {
      //     padding: 0 10rpx;
      //   }
      // }
    }
  }
}
</style>
