<template>
  <view class="price-card">
    <sl-scroll-page
      ref="opScrollList"
      :list="classifyItemList"
      :total="total"
      :loading="loading"
      :customStyle="scrollStyle"
      @reachBottom="reachBottom"
    >
      <view slot="head">
        <sl-search
          placeholder="标准品名称"
          @onSearch="onSearch"
          :showAction="true"
          backgroundColor="#f5f5f5"
          bgColor="#fff"
          class="op-case-search"
          ref="opSearchRef"
        ></sl-search>
      </view>
      <view class="op-case-content" slot="content">
        <!-- // 展示列表 -->
        <template v-if="hasShop">
          <view v-if="!showList" class="op-bg-fff">
            <u-grid :col="4">
              <u-grid-item v-for="(item, index) in classifyList" :key="index" @tap="goToClassifyList(item)">
                <u--image :showLoading="true" :src="dealImgFun(item)" width="50px" height="50px"></u--image>
                <span class="op-m-b-20">
                  <u--text :text="item.name" :size="14" align="center"></u--text>
                </span>
              </u-grid-item>
            </u-grid>
          </view>
          <view v-if="classifyItemList.length">
            <view class="op-case-content-box">
              <u-checkbox-group v-model="checkboxValue" placement="column" @change="checkboxChange">
                <view
                  class="op-bg-fff op-m-10 op-p-20"
                  :style="[cardStyle()]"
                  v-for="(item, index) in classifyItemList"
                  :key="index"
                  @tap="selectFun(item)"
                >
                  <view class="op-flex price-card-content">
                    <view class="checkbox">
                      <u-checkbox activeColor="#3D7FFF" :name="item.id" labelColor="white" :iconSize="14" shape="circle"></u-checkbox>
                    </view>
                    <view class="op-flex-1">
                      <p class="op-font-base h-28">
                        {{ item.name }}
                      </p>
                      <p class="op-font-base h-28">
                        {{ item.no }}
                      </p>
                    </view>
                  </view>
                </view>
              </u-checkbox-group>
            </view>
          </view>
        </template>
        <!-- 手动输入产品 -->
        <template v-else>
          <view class="op-p-20 op-bg-fff">
            <u-form
              :model="addForm"
              :labelWidth="80"
              :labelStyle="{
                color: '#999'
              }"
              borderBottom
            >
              <u-form-item label="产品名称" required>
                <u-input v-model="addForm.productName" inputAlign="right" placeholder="请输入产品名称"></u-input>
              </u-form-item>
              <u-form-item label="产品编码">
                <u-input v-model="addForm.no" inputAlign="right" placeholder="请输入产品编码"></u-input>
              </u-form-item>
              <u-form-item label="产品图片">
                <sl-upload v-model="addForm.attachmentList" accept="image" :width="260 / 4" :height="260 / 4" :deletable="true"></sl-upload>
              </u-form-item>
            </u-form>
          </view>
        </template>
        <view v-if="!classifyItemList.length && hasShop" class="op-p-t-80">
          <u--text text="没有找到产品?" @click="openAdd" color="#3c5efe" align="center"></u--text>
        </view>
      </view>
      <view slot="foot">
        <view :style="fixSafeArea">
          <u-tabbar :value="value" activeColor="#3c5efe">
            <u-tabbar-item text="上一步" @click="step('up')"></u-tabbar-item>
            <u-tabbar-item text="下一步" @click="step('down')"></u-tabbar-item>
          </u-tabbar>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { asyncRequest } from '@/services'
import { copyText } from '@/utils/uniapi'
import env from '@/utils/env'
export default {
  components: {},
  data() {
    return {
      value: 1,
      classifyItemList: [],
      selectList: [],
      show: false,
      params: {
        brand: 'brand_oppein',
        category: 'category_chugui',
        pageNo: 1,
        pageSize: 10,
        attributeValues: []
      },
      loading: '',
      total: 0,
      scrollStyle: {
        margin: '0 10rpx 0',
        backgroundColor: '#f1f3f5',
        borderRadius: '12rpx'
      },

      classifyList: [],
      showList: false,
      checkboxValue: [],
      hasShop: true,
      addForm: {
        productName: '',
        no: '',
        attachmentList: []
      },
      backCheckboxList: []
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
  onLoad(options) {
    console.log(88, options)
    this.params.brand = options?.brand
    this.params.category = options?.category
    this.backCheckboxList = JSON.parse(options?.backCheckboxList)
    this.startRequest()
  },
  // onShow() {
  //   this.startRequest()
  // },
  // 下拉刷新
  onPullDownRefresh() {
    this.pullDownRefresh()
  },
  methods: {
    async getListProductClassifyList() {
      const { status, data } = await this.$http('substituteRepair/getListProductClassify', {
        ajaxTime: new Date().getTime(),
        brand: this.params.brand,
        category: this.params.category
      })
      if (status) {
        this.classifyList = data
      }
    },
    startRequest() {
      this.loading = ''
      uni.showLoading({ title: '努力加载中' })
      this.getListProductClassifyList()
      setTimeout(() => {
        uni.hideLoading()
        this.getQueryCommodityByPageFromESFun()
      }, 300)
    },
    // 搜索
    onSearch(e) {
      this.params.searchKeyword = e
      this.getQueryCommodityByPageFromESFun()
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.classifyItemList.length < this.total) {
        this.getQueryCommodityByPageFromESFun(this.params.pageNo + 1)
      }
    },
    // 下拉刷新触发对应组件的刷新事件
    pullDownRefresh() {
      this.classifyItemList = []
      this.getQueryCommodityByPageFromESFun().finally(() => {
        uni.stopPullDownRefresh()
      })
    },
    // 请求列表接口
    async getQueryCommodityByPageFromESFun(pageNo = 1) {
      this.params.pageNo = pageNo
      this.params.orgId = this?.userInfo?.orgId
      pageNo === 1 && (this.classifyItemList = [])
      if (this.loading === 'loading') {
        return false
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('substituteRepair/getQueryCommodityByPageFromES', {
        name: '',
        id: '',
        no: '',
        applicableProductChannels: [],
        attributeCon: [
          {
            attributeCode: 'classify1',
            attributeValues: this.params.attributeValues.length ? this.params.attributeValues : [''],
            searchType: 'EQ'
          }
        ],
        brand: this.params.brand,
        category: this.params.category,
        combination: false,
        marketClassify: '',
        productType: 'STANDARD',
        searchKeyWord: this.params.searchKeyword,
        status: null,
        pageNo: this.params.pageNo,
        pageSize: this.params.pageSize
      })
      if (!status) {
        this.loading = 'error'
        uni.showToast({ title: message || '数据获取失败', icon: 'none' })
        return
      }

      this.loading = 'success'
      const list = data.records || []
      this.total = data.total
      this.classifyItemList = pageNo === 1 ? list : this.classifyItemList.concat(list)
    },
    selectFun(item) {
      if (this.checkboxValue.find((x) => x === item.id)) {
        this.checkboxValue = this.checkboxValue.filter((x) => x !== item.id)
      } else {
        this.checkboxValue.push(item.id)
      }
    },
    // 保修详情
    goToClassifyList(item) {
      this.showList = true
      this.params.attributeValues = item.classify1s
      this.params.brand = item.brand
      this.params.category = item.category

      this.getQueryCommodityByPageFromESFun()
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
    checkboxChange(val) {
      this.checkboxValue = val
      console.log(val, this.checkboxValue)
    },
    step(type) {
      if (type === 'up') {
        if (this.hasShop) {
          this.showList = false
          this.params.attributeValues = []
          this.getQueryCommodityByPageFromESFun()
        } else {
          this.hasShop = true
        }
      } else if (type === 'down') {
        if (this.hasShop) {
          let newList = this.classifyItemList.filter((item) => this.checkboxValue.includes(item.id))
          newList = this.backCheckboxList.concat(newList)
          uni.$emit('updateSubstituteRepair', {
            newList: newList
          })
          uni.navigateBack({
            delta: 1
          })
        } else if (this.addForm.productName) {
          let newList = [this.addForm]
          newList = this.backCheckboxList.concat(newList)
          uni.$emit('updateSubstituteRepair', {
            newList: newList
          })
          uni.navigateBack({
            delta: 1
          })
        } else {
          this.$Toast('请输入产品名称')
        }
      }
    },
    openAdd() {
      this.hasShop = false
    },
    dealImgFun(item) {
      const oss = ` ${env.ossUrl}/MTDS/sale-tool-frontend/product/`
      let url = ''
      const name = item.name
      switch (name) {
        case '百货电器类':
          url = oss + 'baihuodianqi.png'
          break
        case '家具配套类':
          url = oss + 'jiajupeitao.png'
          break
        case '浴室柜(标准品)类':
          url = oss + 'yushigui.png'
          break
        case '集成厨房类"':
          url = oss + 'jichengchufang.png'
          break
        case '装修配套类':
          url = oss + 'zhuanxiupeitao.png'
          break
        case '欧派优材类':
          url = oss + 'oupaiyoucai.png'
          break
        case '其他类':
          url = oss + 'qita.png'
          break

        default:
          url = oss + 'qita.png'
      }
      return url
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
      display: flex;
      // display: inline-block;
      width: 60rpx;
    }
    .flex-1 {
      flex: 1;
      //width: 0;
    }
    .w-30 {
      width: 30%;
    }
    .h-28 {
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
</style>
