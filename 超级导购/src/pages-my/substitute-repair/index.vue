<template>
  <view class="price-card">
    <sl-scroll-page
      ref="opScrollList"
      :emptyText="tabsKey === 0 ? '可直接新增报修，或通过搜索选择服务单报修' : '暂时没有报修记录'"
      :list="repairList"
      :total="total"
      :loading="loading"
      :customStyle="scrollStyle"
      @reachBottom="reachBottom"
    >
      <view slot="head">
        <u-tabs
          :list="tabsList"
          :itemStyle="{ height: '44px', backgroundColor: '#ffffff' }"
          :current="tabsKey"
          :scrollable="false"
          @change="tabsEmit"
          lineColor="#3c5efe"
        ></u-tabs>
        <sl-search
          :placeholder="tabsKey === 0 ? ' 客户电话/服务单号' : '客户姓名/客户电话/工单流水号'"
          @onSearch="onSearch"
          :showAction="true"
          backgroundColor="#f5f5f5"
          bgColor="#fff"
          class="op-case-search"
          ref="opSearchRef"
        ></sl-search>
      </view>
      <view class="op-case-content" slot="content" v-if="repairList.length">
        <view class="op-case-content-box">
          <u-checkbox-group v-model="checkboxValue" placement="column" @change="checkboxChange">
            <view
              class="op-bg-fff op-m-10 op-p-20"
              :style="[cardStyle()]"
              v-for="(item, index) in repairList"
              :key="index"
              @tap="goToDetail(item)"
            >
              <view class="op-flex price-card-content">
                <view class="checkbox" v-if="tabsKey == 0">
                  <u-checkbox
                    activeColor="#3D7FFF"
                    :name="item.serviceOrderId"
                    labelColor="white"
                    :iconSize="14"
                    shape="circle"
                  ></u-checkbox>
                </view>
                <view class="op-flex-1">
                  <p class="relative op-p-b-sm" v-if="tabsKey == 1">
                    <span class="op-font-base bold">工作流水：{{ item.no }}</span>
                    <span class="op-font-base bold status" :class="item.reportStatus !== 'all' ? '' : 'cancel'">
                      {{ item.reportStatusName }}
                    </span>
                  </p>
                  <p class="op-font-sm op-p-b-10 relative">
                    <span class="inline-block text-middle op-p-r-10 op-text-center">
                      <u-icon name="account-fill" size="20" color="#909399"></u-icon>
                    </span>
                    <span class="op-p-r-20 text-middle op-color-333 op-font-base bold">
                      {{ item.customerName || '' }}
                    </span>
                    <span class="text-middle op-color-333">
                      {{ item.customerPhone || '' }}
                    </span>
                    <span class="tag-title op-color-999" v-if="tabsKey == 0">
                      {{ dealTag(item, 'brand', true) }}
                      <view class="op-p-l-10">
                        <span class="tag" :class="item.category">{{ dealTag(item, 'category', true) }}</span>
                      </view>
                    </span>
                    <span class="tag-title op-color-999" v-if="tabsKey == 1 && item.workOrders && item.workOrders.length">
                      {{ dealTag(item.workOrders, 'brand') }}
                      <view class="op-p-l-10">
                        <span class="tag" :class="item.workOrders[0].category">{{ dealTag(item.workOrders, 'category') }}</span>
                      </view>
                    </span>
                  </p>
                  <u-line v-if="tabsKey == 1"></u-line>
                  <p class="op-font-sm op-color-666" v-if="tabsKey == 0">服务单号：{{ item.no || '' }}</p>
                  <p class="op-font-sm op-color-666 op-p-y-10">创建人： {{ item.creator || '' }}</p>
                  <p class="op-font-sm op-color-666" v-if="tabsKey == 0">收货地址：{{ item.installAddress || '' }}</p>
                  <p class="op-font-sm op-color-666" v-if="tabsKey == 1">
                    创建时间：{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm:ss') || '' }}
                  </p>
                </view>
              </view>
            </view>
          </u-checkbox-group>
        </view>
      </view>
      <view slot="foot">
        <view class="op-flex op-p-x-20 foot" :style="fixSafeArea" v-if="loading === 'success' && tabsKey === 0">
          <view class="all-checkbox" v-if="repairList.length">
            <u-checkbox-group v-model="checkAll" placement="column" @change="checkAllFun">
              <u-checkbox activeColor="#3D7FFF" name="checkAll" label="全选" :iconSize="14" shape="circle"></u-checkbox>
            </u-checkbox-group>
          </view>
          <view class="op-flex-1">
            <u-button type="primary" @click="initiateRepair" color="#3c5efe" customStyle="height: 34px">
              <template v-if="checkboxValue.length">新增报修({{ checkboxValue.length }})</template>
              <template v-else>新增报修</template>
            </u-button>
          </view>
        </view>
      </view>
    </sl-scroll-page>

    <u-modal
      ref="uModal"
      title="发起报修"
      :show="show"
      :show-cancel-button="true"
      @confirm="confirm"
      @cancel="show = false"
      class="uModal"
      width="350px"
      confirmText="下一步"
    >
      <view class="modal">
        <p>定制品报修</p>
        <view v-if="!checkboxValue.length">
          <view class="op-flex op-p-b-10">
            <view class="w-160">
              <span class="op-color-red">*</span>
              产品品牌：
            </view>
            <view class="op-flex-1">
              <span
                v-for="brand in brandList"
                :key="brand.id"
                class="tag"
                @click="chooseTag('brand', brand)"
                :class="chooseBrand.id === brand.id ? 'selected' : ''"
              >
                {{ brand.name }}
              </span>
            </view>
          </view>
          <view class="op-flex op-p-b-10">
            <view class="w-160">
              <span class="op-color-red">*</span>
              产品品类：
            </view>
            <view class="op-flex-1">
              <span
                v-for="category in categoryList"
                :key="category.id"
                class="tag"
                :class="{ selected: chooseCategory.map((x) => x.id).includes(category.id) }"
                @click="chooseTag('category', category)"
              >
                <template v-if="category.name == '橱柜'">{{ category.name }}(含厨电百货)</template>
                <template v-else-if="category.name == '集成家居'">衣柜(含家配成品)</template>
                <template v-else>
                  {{ category.name }}
                </template>
              </span>
            </view>
          </view>
        </view>
        <view v-else class="op-p-y-20">
          <u-checkbox-group v-model="selectCheckbox" placement="column" @change="selectCheckboxChange">
            <!-- <view class="op-flex"> -->
            <view
              v-for="newItem in newList"
              :key="newItem.serviceOrderId"
              class="tag tag-border"
              :class="selectCheckbox.includes(newItem.serviceOrderId) ? 'tag-border-blue' : ''"
            >
              <u-checkbox
                activeColor="#3D7FFF"
                :labelColor="selectCheckbox.includes(newItem.serviceOrderId) ? '#3D7FFF' : '#000000'"
                :name="newItem.serviceOrderId"
                :label="dealBrandCategory(newItem)"
                :iconSize="14"
                shape="circle"
              ></u-checkbox>
            </view>
            <!-- </view> -->
          </u-checkbox-group>
        </view>
        <view class="op-flex">
          <view class="w-160">标准品报修</view>
          <view class="op-flex-1 max-600">
            <span class="tag unselected" @click="chooseTag('unselected')" v-if="!checkboxValue.length && !pickerObj.brandCategoryName">
              选择品牌品类
            </span>

            <u-checkbox-group v-model="backCheckbox" placement="column" @change="selectCheckboxChange">
              <!-- <view class="op-flex"> -->
              <view
                v-for="(newItem, index) in backCheckboxList"
                :key="index"
                class="tag tag-border"
                :class="backCheckbox.includes(newItem.productId || newItem.productName) ? 'tag-border-blue' : ''"
              >
                <u-checkbox
                  v-if="newItem.no"
                  activeColor="#3D7FFF"
                  :labelColor="backCheckbox.includes(newItem.productId || newItem.productName) ? '#3D7FFF' : '#000000'"
                  :name="newItem.productId || newItem.productName"
                  :label="`${newItem.name || newItem.productName}-${newItem.no}`"
                  :iconSize="14"
                  shape="circle"
                ></u-checkbox>
                <u-checkbox
                  v-else
                  activeColor="#3D7FFF"
                  :labelColor="backCheckbox.includes(newItem.productId || newItem.productName) ? '#3D7FFF' : '#000000'"
                  :name="newItem.productId || newItem.productName"
                  :label="newItem.name || newItem.productName"
                  :iconSize="14"
                  shape="circle"
                ></u-checkbox>
              </view>
              <!-- </view> -->
            </u-checkbox-group>

            <template v-if="columns.length">
              <span class="tag unselected" @click="chooseTag('unselectedCheck')" v-if="pickerObj.brandCategoryName">
                {{ pickerObj.brandCategoryName }}
              </span>
            </template>
            <span class="tag selected" @click="chooseTag('standard')">选择报修标准品</span>
          </view>
        </view>
      </view>
    </u-modal>
    <u-picker
      :show="showPicker"
      :columns="columns"
      keyName="brandCategoryName"
      @confirm="confirmPicker"
      @cancel="showPicker = false"
    ></u-picker>
  </view>
</template>
<script>
import { mapGetters, mapActions } from 'vuex'
import { asyncRequest } from '@/services'
import { copyText } from '@/utils/uniapi'
import { formatDate } from '@/utils/tools'
export default {
  components: {},
  data() {
    return {
      value: 1,
      repairList: [],
      tabsKey: 0,
      tabsList: [
        {
          name: '新增报修',
          value: 'BIND_CUSTOMER'
        },
        {
          name: '报修记录',
          value: 'UNBIND_CUSTOMER'
        }
      ],
      selectObj: null,
      show: false,
      params: {
        searchKeyword: '',
        orgId: '',
        pageNo: 1,
        pageSize: 10
      },
      loading: '',
      total: 0,
      scrollStyle: {
        margin: '0 10rpx 0',
        backgroundColor: '#f1f3f5',
        borderRadius: '12rpx'
      },
      brandList: [],
      categoryList: [],
      chooseBrand: {},
      chooseCategory: [],
      showPicker: false,
      columns: [],
      checkboxValue: [],
      selectCheckbox: [],
      newList: [],
      pickerObj: {},
      backCheckbox: {},
      backCheckboxList: [],
      brandDics: [],
      categoryDics: [],
      checkAll: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    fixSafeArea() {
      const systemInfo = this.systemInfo
      let safeH = 0
      if (systemInfo.uniPlatform === 'mp-weixin') {
        safeH = systemInfo ? systemInfo.screenHeight - systemInfo.safeArea.bottom : 0
      } else {
        return `padding-bottom: 0px; bottom: 0;`
      }
      // let fixedHeight = 50
      const fixedHeight = 0
      if (safeH) {
        return `bottom: ${fixedHeight}px;padding-bottom: ${safeH}px;`
        // return `bottom: ${fixedHeight + safeH}px;`
      } else {
        return `bottom: ${fixedHeight}px;`
      }
    }
  },
  async onLoad(options) {
    options?.title &&
      uni.setNavigationBarTitle({
        title: options.title
      })
    this.tabsKey = options.tabsKey === 1 ? 1 : 0
    // 字典获取简单用法
    const resData = await this.selectDictMapByCon({
      dictTypeList: ['ROOT_brand', 'ROOT_category'],
      restart: true // restart是否重新获取数据 为true时无论是否已存储数据 都会重新请求接口获取
    })
    this.brandDics = resData.ROOT_brand
    this.categoryDics = resData.ROOT_category
    this.startRequest()
  },
  onShow() {
    const that = this
    uni.$on('updateSubstituteRepair', function (data) {
      that.backCheckboxList = data.newList
      that.backCheckbox = that.backCheckboxList.map((item) => item.productId || item.productName)
    })
  },
  // 下拉刷新
  onPullDownRefresh() {
    this.pullDownRefresh()
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'getDictSimple']),
    formatDate: formatDate,
    dealTag(list, type, extra = false) {
      let find = null
      let category = null
      if (extra) {
        find = this.brandDics.find((e) => e.value === list.brand)
        category = this.categoryDics.find((e) => e.value === list.category)
      } else if (list && list.length) {
        find = this.brandDics.find((e) => e.value === list[0].brand)
        category = this.categoryDics.find((e) => e.value === list[0].category)
      }
      if (type === 'brand') {
        return find ? find.extendAttr1 : ''
      } else {
        return category ? (category.label === '集成家居' ? '衣柜' : category.label) : ''
      }
    },
    async getAllBrandOrCategoryListToTreeList() {
      const { status, data } = await this.$http('common/getAllBrandOrCategoryListToTree')
      if (status) {
        this.brandList = data
      }
    },
    startRequest() {
      this.loading = ''
      uni.showLoading({ title: '努力加载中' })
      this.getAllBrandOrCategoryListToTreeList()
      setTimeout(() => {
        uni.hideLoading()
        this.getrepairListFun()
      }, 300)
    },
    // tab切换
    tabsEmit(item) {
      this.tabsKey = item.index
      this.getrepairListFun()
    },
    // 搜索
    onSearch(e) {
      this.params.searchKeyword = e
      this.checkboxValue = []
      this.columns = []
      this.pickerObj = {}
      this.getrepairListFun()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.repairList.length < this.total) {
        this.getrepairListFun(this.params.pageNo + 1)
      }
    },
    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.repairList = []
      this.getrepairListFun().finally(() => {
        uni.stopPullDownRefresh()
      })
    },
    // 请求列表接口
    async getrepairListFun(pageNo = 1) {
      this.params.pageNo = pageNo
      this.params.orgId = this?.userInfo?.orgId
      pageNo === 1 && (this.repairList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      let res = null
      if (this.tabsKey === 0) {
        res = await this.$http('substituteRepair/getQueryServiceOrderList', {
          ajaxTime: new Date().getTime(),
          queryType: 'REPAIR',
          openid: '',
          keyword: this.params.searchKeyword
        })
      } else {
        res = await this.$http('substituteRepair/getQueryWorkOrderPage', {
          ajaxTime: new Date().getTime(),
          pageNo: this.params.pageNo,
          pageSize: this.params.pageSize,
          keyword: this.params.searchKeyword,
          openid: '',
          queryType: 'REPAIR'
        })
      }
      const { status, data, message } = res
      if (!status) {
        this.loading = 'error'
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }

      this.loading = 'success'
      const records = this.tabsKey === 0 ? data : data.records
      const list = records || []
      this.total = data.total
      this.repairList = pageNo === 1 ? list : this.repairList.concat(list)
    },
    // 发起报修
    initiateRepair() {
      if (this.repairList.length) {
        if (this.checkboxValue.length) {
          this.newList = this.repairList.filter((item) => this.checkboxValue.includes(item.serviceOrderId))
          this.selectCheckbox = this.checkboxValue
          this.columns = [this.dealPicker(this.newList)]
          this.pickerObj = this.dealPicker(this.newList)[0]
          this.getListStandardProductFun()
          this.show = true
        } else {
          this.$Toast('请选择服务单')
        }
      } else {
        this.show = true
      }
    },
    async getListStandardProductFun() {
      const { status, data } = await this.$http('substituteRepair/getListStandardProduct', {
        ajaxTime: new Date().getTime(),

        serviceOrderIds: this.checkboxValue.join(',')
      })
      if (status && data) {
        this.backCheckboxList = data.map((item) => {
          item.no = item.productNo
          return item
        })
        this.backCheckbox = this.backCheckboxList.map((item) => item.productId || item.productName)
      }
    },
    // 保修详情、选择服务单
    goToDetail(item) {
      // // 保修详情
      if (this.tabsKey === 1) {
        this.$jumpTo({
          name: 'substitute-repair-detail',
          params: {
            no: item.no,
            title: item.reportStatusName === '已报修' ? '报修单记录' : '发起报修',
            type: item.reportStatusName === '已报修' ? 'view' : 'edit'
          }
        })
      } else if (this.tabsKey === 0) {
        // 选择服务单
        if (this.checkboxValue.find((x) => x === item.serviceOrderId)) {
          this.checkboxValue = this.checkboxValue.filter((x) => x !== item.serviceOrderId)
        } else {
          this.checkboxValue.push(item.serviceOrderId)
        }
      }
    },
    // 选择服务单
    checkboxChange(val) {
      this.checkboxValue = val
    },
    selectCheckboxChange() {
      const newList = this.repairList.filter((item) => this.checkboxValue.includes(item.serviceOrderId))
      this.columns = [this.dealPicker(newList)]
      this.pickerObj = this.dealPicker(newList)[0]
    },
    // 处理品牌品类数据
    dealSelect(list) {
      if (list.length) {
        const arr = JSON.parse(JSON.stringify(list))
        arr.forEach((ele) => {
          ele.brandId = this.chooseBrand.id
          ele.name = this.chooseBrand.name + '-' + ele.name
        })
        return arr
      } else {
        return []
      }
    },
    //品牌品类选择
    chooseTag(type, item) {
      switch (type) {
        case 'brand':
          this.chooseCategory = []
          if (this.chooseBrand.id === item.id) {
            this.chooseBrand = {}
          } else {
            this.chooseBrand = item
          }
          this.categoryList = item.children
          break
        case 'category':
          if (this.chooseCategory.find((x) => x.id === item.id)) {
            // this.chooseCategory = this.chooseCategory.filter((x) => x !== item.id)
            this.chooseCategory = this.chooseCategory.filter((x) => x.id !== item.id)
          } else {
            // this.chooseCategory.push(item.id)
            this.chooseCategory.push(item)
          }
          this.chooseCategory.map((item) => {
            item.brandCode = this.chooseBrand.code
            item.brandName = this.chooseBrand.name
            return item
          })
          this.columns = [this.dealPicker(this.chooseCategory)]
          this.pickerObj = this.dealPicker(this.chooseCategory).length ? this.dealPicker(this.chooseCategory)[0] : {}

          break
        case 'standard':
          if (this.checkboxValue.length) {
            this.$jumpTo({
              name: 'substitute-repair-select-list',
              params: { ...this.pickerObj, backCheckboxList: JSON.stringify(this.backCheckboxList) }
            })
          } else if (this.chooseBrand.id) {
            if (!this.chooseCategory.length) {
              this.$Toast('请选择品类')
            } else {
              // 品牌品类已选
              this.$jumpTo({
                name: 'substitute-repair-select-list',
                params: this.pickerObj
              })
            }
          } else {
            this.$Toast('请选择品牌品类')
          }
          break
        case 'unselected':
          this.$Toast('请选择品牌品类')
          break
        // 选择picker
        case 'unselectedCheck':
          this.showPicker = true
          // this.columns =
          break
        default:
      }
    },
    jumpToPage() {
      const newList = this.backCheckboxList.filter((item) => this.backCheckbox.includes(item.productId || item.productName))
      console.log({
        justStandard: !this.selectCheckbox.length,
        custom: JSON.stringify(this.pickerObj),
        customList: JSON.stringify(this.newList.filter((item) => this.selectCheckbox.includes(item.serviceOrderId))),
        standard: JSON.stringify(newList),
        title: '发起报修',
        type: 'edit'
      })
      const customList = this.newList.filter((item) => this.selectCheckbox.includes(item.serviceOrderId))
      customList.forEach((item) => {
        if (!item.brand) {
          item.brand = item.brandName
        }
        if (!item.category) {
          item.category = item.categoryName || item.name
        }
      })
      const custom = this.pickerObj
      if (!custom.brand) {
        custom.brand = this.pickerObj.brandName
      }
      if (!custom.category) {
        custom.category = this.pickerObj.categoryName || this.pickerObj.name
      }
      this.$jumpTo({
        name: 'substitute-repair-detail',
        params: {
          justStandard: !this.selectCheckbox.length,
          custom: JSON.stringify(custom),
          customList: JSON.stringify(this.newList.filter((item) => this.selectCheckbox.includes(item.serviceOrderId))),
          standard: JSON.stringify(newList),
          title: '发起报修',
          type: 'edit'
        }
      })
    },
    // 下一步确认
    confirm() {
      // 选择服务单
      if (this.repairList.length) {
        if (this.checkboxValue.length) {
          this.jumpToPage()
        } else {
          this.$Toast('请选择品牌品类')
        }
      } else if (!this.repairList.length) {
        // 不选择服务单
        if (this.chooseBrand.id && this.chooseCategory.length) {
          this.jumpToPage()
        } else if (this.chooseBrand.id && !this.chooseCategory.length) {
          this.$Toast('请选择品类')
        } else {
          this.$Toast('请选择品牌品类')
        }
      }
    },
    // 全选
    checkAllFun(val) {
      console.log(val, this.checkAll)
      if (val.length) {
        this.checkboxValue = this.repairList.map((item) => item.serviceOrderId)
      } else {
        this.checkboxValue = []
      }
    },
    // 卡片样式
    cardStyle() {
      return {
        borderTopLeftRadius: '10rpx',
        borderTopRightRadius: '10rpx',
        borderBottomLeftRadius: '10rpx',
        borderBottomRightRadius: '10rpx'
      }
    },
    // 处理展示数据
    dealBrandCategory(item, special = false) {
      const find = this.brandList.find((x) => x.code === (item.brand || item.brandCode))

      if (find) {
        const children = find.children.find((x) => x.code === (item.category || item.code))
        let childrenNme = ''
        if (children.name === '集成家居' && special) {
          childrenNme = '家配成品'
        } else if (children.name === '橱柜' && special) {
          childrenNme = '厨电百货'
        } else {
          childrenNme = children.name
        }
        return (find.name || find.brandName) + '-' + childrenNme
      }
      return ''
    },
    // 处理dealPicker数据
    dealPicker(list) {
      const that = this
      const arr = list
      arr.map((item) => {
        item.brandCategoryName = that.dealBrandCategory(item, true)
      })
      return arr || []
    },
    // 选中picker数据
    confirmPicker(e) {
      if (e.value.length) {
        this.pickerObj = e.value[0]
      }
      this.showPicker = false
    }
  }
}
</script>
<style lang="scss" scoped>
.price-card {
  overflow: hidden;
  .price-card-content {
    // display: flex;
    // flex-direction: column;
    width: 100%;
    //align-items: flex-end;
    //justify-content: flex-start;
    .relative {
      position: relative;
    }
    .bold {
      font-weight: 600;
    }
    .status {
      position: absolute;
      right: 0;
      color: #3c5efe;
    }
    .cancel {
      color: #c8cbd3;
    }
    .tag-title {
      position: absolute;
      right: 0;
      top: 0;
      display: flex;
      .tag {
        height: 16px;
        font-size: 12px;
        // border: 1rpx solid;
        padding: 2rpx 8rpx;
        border-radius: 8rpx;
        color: white;
        background: #3c5efe;
        // &.category_yigui {
        //   background: #c0ca33;
        // }
        // &.category_chugui {
        //   background: #f4776c;
        // }

        &.category_chugui {
          background-color: #f36c60;
        }

        &.category_yigui {
          // content: '衣柜';
          background-color: #bdd259;
        }

        &.category_mumen {
          // content: '木门';
          background-color: #5991f7;
        }

        &.category_weiyu {
          // content: '卫浴';
          background-color: #ffc000;
        }

        &.category_qiangshi {
          // content: '软装';
          background-color: #9d87fc;
        }

        &.category_ruanzhuang {
          // content: '软装';
          background-color: #f2af4a;
        }

        &.category_jinshumenchuang {
          // content: '金属';
          background-color: #c8b49c;
        }

        &.category_zhuangjiamen {
          // content: '装甲';
          background-color: #a4afc6;
        }

        &.category_zhuangxiu {
          // content: '装修';
          background-color: #a4afc6;
        }

        &.category_youcai {
          // content: '优材';
          background-color: #a4afc6;
        }
      }
    }
    &.price-card-content-middle {
      justify-content: space-between;
    }
    &__button-group {
      width: 100%;
      display: flex;
      justify-content: flex-end;
      gap: 15rpx;
      padding-top: 10rpx;
    }
    .checkbox {
      display: inline-block;
      width: 60rpx;
      padding-top: 68rpx;
    }
    .flex-1 {
      flex: 1;
      //width: 0;
    }
    .w-30 {
      width: 30%;
    }
    .h-28 {
      height: 56rpx;
      line-height: 56rpx;
    }
    .right-0 {
      right: 0;
    }
    .op_position_relative {
      position: relative;
    }
    .title {
      white-space: nowrap;
      display: inline-block;
      width: 100%;
      // width: calc(100% - 200rpx);
      text-overflow: ellipsis;
      overflow: hidden;
    }
    .op_position_absolute {
      position: absolute;
    }
    .op_position_absolute.right-0 {
      font-weight: 400;
    }
    .op-p-l-4 {
      padding-left: 4rpx;
    }
    .op-p-l-10 {
      padding-left: 10rpx;
    }
    .op-p-r-14 {
      padding-right: 14rpx;
    }
  }
  .inline-block {
    display: inline-block;
  }
  .text-middle {
    vertical-align: middle;
  }
  .op-case-content-box {
    overflow: hidden;
  }
}
.all-checkbox {
  width: 200rpx;
}
.modal {
  width: 100%;
  font-size: 28rpx;
  .w-160 {
    font-size: 28rpx;
    width: 160rpx;
  }
  .op-color-red {
    color: red;
  }
  .tag {
    display: inline-block;
    font-size: 24rpx;
    background: #f5f5f5;
    color: #666;
    margin-right: 10rpx;
    margin-bottom: 10rpx;
    padding: 4rpx 10rpx;
    border-radius: 10rpx;
    &.selected {
      background: #3c5efe33;
      color: #3c5efe;
    }
    &.unselected {
      border: 1rpx solid #3c5efe;
      color: #3c5efe;
      background: white;
    }
    &-border {
      border: 1rpx solid;
      background: white;
      padding: 20rpx;
      &-blue {
        border-color: #3c5efe;
      }
    }
  }
}
.icon-left {
  margin-left: 24rpx;
  font-size: 28rpx;
  line-height: 60rpx;
}
.price-tag {
  color: white;
  background-color: #3c5efe;
  border-radius: 22rpx;
  padding: 2rpx 10rpx;
  margin-right: 4rpx;
  font-size: 12px;
}
.price-tag + .op-color-main {
  min-width: 150rpx;
  display: inline-block;
}
.max-600 {
  max-height: 600rpx;
  overflow: auto;
}
</style>
