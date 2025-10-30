<template>
  <!-- 互动雷达 -->
  <sl-scroll-list
    :list="dataList"
    :total="total"
    :loading="loading"
    @reachBottom="reachBottom"
    :maxCount="100"
    customClass="op-height-100 op-p-y-sm"
    :isShowLoadmore="
      (params.actionType === 'INTERACTION' && moreControl.interaction) ||
      params.actionType === 'FOLLOW' ||
      params.actionType === 'SERVICE_PROCESS'
    "
  >
    <template slot="content">
      <view class="interactTrail-tabs op-flex op-p-y-base op-p-x-lg">
        <view
          v-for="(item, index) in actionTypeList"
          :key="item.actionType"
          @click="tabsChange(index)"
          :op-collect-id="`app_serviceNo_${item.actionType.toLocaleLowerCase()}`"
          :class="['item', item.actionType === params.actionType && 'active']"
        >
          {{ item.title }}
        </view>
      </view>
      <!-- 客户喜欢 -->
      <view class="customer_favorite op-p-l-20 op-p-r-10 op-m-t-30" v-if="params.actionType === 'LIKE'">
        <u-empty
          v-if="!favoriteList.length && isLoadEnd"
          mode="list"
          text="暂时没有数据"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
        <view v-for="(caseItem, caseIndex) in dataDealList" :key="caseIndex">
          <u-row>
            <view class="op-font-base">{{ dealbusinessTypeName(caseItem.businessType) }}</view>
          </u-row>
          <u-row v-for="(children, index) in caseItem.children" :key="index" @click="toCaseDetail(children)">
            <u-col span="4">
              <sl-image
                width="200rpx"
                height="160rpx"
                mode="aspectFit"
                radius="12"
                bg-color="d8d8d8"
                :src="children.caseCoverUrl"
              ></sl-image>
            </u-col>
            <u-col span="8">
              <view class="case_content op-p-t-20 op-p-b-10 op-p-l-20">
                <view class="case_name">{{ children.caseName }}</view>
                <view class="case_date op-color-111">{{ formatDate(children.createDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
              </view>
            </u-col>
          </u-row>
        </view>
      </view>
      <div v-else class="interactTrail-list op-p-x-lg op-p-t-lg">
        <view v-if="params.actionType === 'INTERACTION'">
          <view>
            <view class="op-font-base op-color-333">客户的收藏</view>
            <view>
              <view v-if="collectList.length">
                <template v-for="(item, index) in collectList">
                  <div
                    v-if="index < 2"
                    class="design-panel op-bg-fff op-p-sm op-m-x-sm op-m-y-sm op-flex-y-center op-flex-items-stretch"
                    :key="item.id"
                    @click="gotoDetail(item)"
                  >
                    <div class="picture op-m-r-lg">
                      <sl-image-custom
                        width="240rpx"
                        height="180rpx"
                        mode="aspectFit"
                        :src="handlePath(item.image || item.imgUrl, 720)"
                        radius="8rpx"
                      ></sl-image-custom>
                    </div>
                    <div class="info-panel op-flex-1 op-flex-column op-flex-between op-p-y-lg">
                      <div class="title op-nowrap-2 op-m-b-sm">{{ item.businessName || item.displayName }}</div>
                      <div class="desc">收藏时间：{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm:ss') }}</div>
                    </div>
                  </div>
                </template>
              </view>
              <view v-else class="not-data-tips">暂无数据</view>
              <view
                v-if="!moreControl.collect && collectList.length > 2"
                class="op-flex-xy-center op-p-lg"
                @click="toInteractTrail({}, 'collect')"
              >
                <u-icon
                  :label="`点击查看更多`"
                  labelPos="left"
                  labelSize="24rpx"
                  labelColor="#4367ff"
                  name="arrow-right"
                  color="#4367ff"
                  size="12"
                ></u-icon>
              </view>
            </view>
          </view>
          <view class="op-m-t-lg">
            <view class="op-font-base op-color-333">客户的点赞</view>
            <view>
              <view v-if="likeList.length">
                <template v-for="(item, index) in likeList">
                  <div
                    v-if="index < 2"
                    class="design-panel op-bg-fff op-p-sm op-m-x-sm op-m-y-sm op-flex-y-center op-flex-items-stretch"
                    :key="item.id"
                    @click="gotoDetail(item)"
                  >
                    <div class="picture op-m-r-lg">
                      <sl-image-custom
                        width="240rpx"
                        height="180rpx"
                        mode="aspectFit"
                        :src="handlePath(item.image || item.imgUrl, 720)"
                        radius="8rpx"
                      ></sl-image-custom>
                    </div>
                    <div class="info-panel op-flex-1 op-flex-column op-flex-between op-p-y-lg">
                      <div class="title op-nowrap-2 op-m-b-sm">{{ item.businessName || item.displayName }}</div>
                      <div class="desc">点赞时间：{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm:ss') }}</div>
                    </div>
                  </div>
                </template>
              </view>
              <view v-else class="not-data-tips">暂无数据</view>
              <view v-if="!moreControl.like && likeList.length > 2" class="op-flex-xy-center op-p-lg" @click="toInteractTrail({}, 'like')">
                <u-icon
                  :label="`点击查看更多`"
                  labelPos="left"
                  labelSize="24rpx"
                  labelColor="#4367ff"
                  name="arrow-right"
                  color="#4367ff"
                  size="12"
                ></u-icon>
              </view>
            </view>
          </view>
          <view class="op-p-y-lg" v-if="floorList.length">
            <view class="op-font-24 op-color-333">根据客户的收藏和点赞行为，系统智能推荐，用户的小区/楼盘可能如下：</view>
            <view class="floor-content">
              <view
                class="op-flex-xy-center op-flex-between op-m-y-10"
                v-for="item in floorList"
                :key="item.id"
                @click="handleToLocalCase(item)"
              >
                <view class="op-flex-xy-center">
                  <view>
                    <sl-icon color="#4367ff" name="icon-dingwei" size="45rpx"></sl-icon>
                  </view>
                  <view class="op-m-l-lg" style="max-width: 390rpx">
                    <view class="floor-title">{{ item.floorName || '' }}</view>
                    <view class="floor-address">{{ item.cityAddress || '' }}</view>
                  </view>
                </view>
                <view>
                  <u-icon
                    :label="`查看本地案例`"
                    labelPos="left"
                    labelSize="24rpx"
                    labelColor="#4367ff"
                    name="arrow-right"
                    color="#4367ff"
                    size="12"
                  ></u-icon>
                </view>
              </view>
            </view>
          </view>
        </view>
        <u-steps
          current="0"
          direction="column"
          activeIcon="checkmark-circle-fill"
          inactiveIcon="·"
          activeColor="#4378FF"
          inactiveColor="#e5e5e5"
        >
          <template v-for="(item, index) in dataList">
            <u-steps-item
              :key="index"
              v-if="params.actionType === 'INTERACTION' && moreControl.interaction ? index > -1 : index < 3"
              :iconSize="index === 0 ? 16 : 36"
            >
              <view class="content" slot="desc">
                <view class="op-m-b-sm op-color-999">
                  {{ item.actionTime ? $u.timeFormat(item.actionTime, 'yyyy/mm/dd hh:MM:ss') : '' }}
                </view>
                <view class="title op-m-b-sm op-color-main" v-if="item.actionTitle">{{ item.actionTitle }}</view>
                <view
                  class="content-desc op-flex op-flex-between op-flex-y-center op-p-l-lg op-p-y-base"
                  @longpress="handleCopy(item.actionDesc)"
                >
                  <view>
                    <text class="desc op-color-666">{{ item.actionDesc }}</text>
                    <span
                      class="op-phone op-font-24 op-m-l-sm"
                      v-if="item.isMore || item.actionDesc.includes('点赞')"
                      @tap="toInteractTrail(item)"
                    >
                      更多
                    </span>
                  </view>

                  <view class="score op-color-main">
                    <text v-if="item.actionScore">{{ item.actionScore ? '+' : '-' }}{{ item.actionScore }}</text>
                    <text v-else>0</text>
                  </view>
                </view>
              </view>
            </u-steps-item>
          </template>
          <view
            v-if="params.actionType === 'INTERACTION' && !moreControl.interaction && dataList.length > 3"
            class="op-flex-xy-center op-p-lg"
            @click="moreControl.interaction = true"
          >
            <u-icon
              :label="`点击查看用户更多行为明细`"
              labelPos="left"
              labelSize="24rpx"
              labelColor="#4367ff"
              name="arrow-down"
              color="#4367ff"
              size="12"
            ></u-icon>
          </view>
        </u-steps>
      </div>
    </template>
  </sl-scroll-list>
</template>
<script>
import { mapGetters } from 'vuex'
import { handleCopy } from '@/utils/uniapi'
import { formatDate, objectToQuery, handlePath, btnCollector } from '@/utils/tools'
import env from '@/utils/env'
export default {
  data() {
    return {
      isLoadEnd: false,
      actionTypeId: 0,
      actionTypeList: [
        { title: '行为轨迹', actionType: 'INTERACTION' },
        { title: '客户喜欢', actionType: 'LIKE' },
        { title: '跟进轨迹', actionType: 'FOLLOW' },
        { title: '服务轨迹', actionType: 'SERVICE_PROCESS' }
      ],
      params: {
        actionType: '',
        pageSize: 30,
        pageNo: 1
      },
      dataList: [],
      total: 0,
      loading: '',
      favoriteList: [], // 客户喜欢
      collectList: [], // 客户收藏
      likeList: [], // 客户点赞
      floorList: [], // 预测楼盘数据
      // 控制模块的更多数据显示隐藏
      moreControl: {
        collect: false, // 收藏
        like: false, // 点赞
        interaction: false // 行为
      }
    }
  },
  computed: {
    ...mapGetters(['potentialCustomerInfo']),
    potentialInfo() {
      return this.potentialCustomerInfo ? this.potentialCustomerInfo.potentialInfo : null
    },
    dataDealList() {
      // 定义一个期望顺序的数组
      const order = [
        'CERTIFICATE_MANUAL',
        'APPLET_BRAND',
        'CASE',
        'PRODUCT',
        'CUSTOMIZATION_SERIES',
        'CUSTOMIZATION_PRODUCT',
        'CRAFT',
        'MATERIAL',
        'HOT_PACKAGES'
      ]
      const list = this.favoriteList

      list.sort((a, b) => {
        const indexA = order.indexOf(a.businessType)
        const indexB = order.indexOf(b.businessType)
        return indexA - indexB
      })

      return list
    }
  },
  methods: {
    formatDate,
    handleCopy,
    handlePath,
    async tabsChange(index) {
      this.params.actionType = this.actionTypeList[index].actionType
      this.isLoadEnd = false
      if (index === 1) {
        await this.getFavoriteList()
      } else {
        await this.getDataList()
      }
      this.isLoadEnd = true
    },
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('customer/interactiveTrackList', {
          subjectId: this.potentialInfo.id,
          subjectType: 'POTENTIAL',
          businessCode: '',
          showInvalidBehavior: '',
          afterActionTime: '',
          beforeActionTime: '',
          ...this.params
        })
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '互动轨迹列表获取失败')
          return
        }
        if (!data.records.length) {
          this.dataList = []
        } else {
          const list = data.records || []
          this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    // 获取客户喜欢数据
    async getFavoriteList() {
      if (!this.potentialInfo && !this.potentialInfo.customerId) {
        return this.$Toast('获取客户信息失败')
      }

      const request_3 = this.$http('case/getListGroupByCustomerId', {
        customerId: this.potentialInfo.customerId,
        customerType: 'customer',
        includePotentialCustomer: true
      })
      const request_4 = this.$http('case/getListGroupByCustomerId', {
        customerId: this.potentialInfo.id,
        customerType: 'potentialCustomer',
        includePotentialCustomer: false
      })

      const [result_3, result_4] = await Promise.all([request_3, request_4])

      if (!result_3.status || !result_4.status) {
        const message = result_3.message || result_4.message
        return this.$Toast(message)
      }

      const list3 = Object.values(result_3.data)?.length ? Object.values(result_3.data)[0] : []
      const list4 = Object.values(result_4.data)?.length ? Object.values(result_4.data)[0] : []

      this.favoriteList = this.arrayToTree(list3.concat(list4))
    },
    dealbusinessTypeName(businessType) {
      const businessTypeObj = {
        CERTIFICATE_MANUAL: '证书相关',
        APPLET_BRAND: '品牌介绍',
        CASE: '案例', // 1
        PRODUCT: '配套产品', // 1
        CUSTOMIZATION_SERIES: '定制套系',
        CUSTOMIZATION_PRODUCT: '定制产品',
        CRAFT: '工艺',
        MATERIAL: '材料',
        HOT_PACKAGES: '热销套餐'
      }
      return businessTypeObj[businessType]
    },
    arrayToTree(arr) {
      // 创建一个空对象来存储分组的结果
      const grouped = {}

      // 遍历输入数组
      arr.forEach((item) => {
        // 如果分组对象中还没有这个 businessType，则创建一个新的数组来存储它的 children
        if (!grouped[item.businessType]) {
          grouped[item.businessType] = []
        }
        // 将当前项添加到对应 businessType 的 children 数组中
        grouped[item.businessType].push(item)
      })

      // 创建一个新的数组来存储转换后的结果
      const result = []

      // 遍历分组对象，将每个分组转换为带有 children 属性的对象，并添加到结果数组中
      for (const businessType in grouped) {
        if (Object.prototype.hasOwnProperty.call(grouped, businessType)) {
          result.push({
            businessType,
            children: grouped[businessType]
          })
        }
      }

      return result
    },
    // 获取客户收藏数据
    async getCollectList() {
      const params = {
        customerId: this.potentialInfo.mainCustomerId,
        pageSize: 3,
        pageNo: 1
      }
      const { status, data } = await this.$http('customer/getCustomerCollectionList', params)
      if (status) {
        this.collectList = data?.records || []
      }
    },
    // 获取客户点赞数据
    async getLikeList() {
      const params = {
        actionType: 'PRAISE',
        creatorId: this.potentialInfo.mainCustomerId,
        pageSize: 3,
        pageNo: 1
      }
      const { status, data } = await this.$http('collection/getBehaviorPage', params)
      if (status) {
        this.likeList = data?.records || []
      }
    },
    // 根据客户点赞、收藏数据 得到本地楼盘数据
    async getFloorByCollectData() {
      const { status, data } = await this.$http('customer/getFloorByCollectData', { mainCustomerId: this.potentialInfo.mainCustomerId })
      if (status) {
        this.floorList = (data || []).splice(0, 2)
      }
    },
    // 跳转案例库详情
    toCaseDetail(item) {
      const customObject = item.customObject ? JSON.parse(item.customObject) : {}
      const _businessType = item.businessType
      if (_businessType === 'CASE') {
        // 跳转到案例详情
        this.$jumpTo({
          name: 'case-info',
          params: { caseId: item.caseId }
        })
      } else if (_businessType === 'PRODUCT') {
        // 跳转到配套产品详情
        this.$jumpTo({
          name: 'material-good-things-detail',
          params: {
            articleId: item.caseId,
            categoryId: customObject?.categoryId
          }
        })
      } else if (_businessType === 'CUSTOMIZATION_SERIES') {
        // 跳转到定制套系详情
        this.$jumpTo({
          name: 'group-product-setDetails',
          params: {
            id: item.caseId,
            uCCodes: customObject?.uCCodes,
            isBigHome: customObject?.isBigHome,
            isRelated: customObject?.isRelated,
            type: customObject?.type
          }
        })
      } else if (_businessType === 'CUSTOMIZATION_PRODUCT') {
        // 跳转到定制产品详情
        this.$jumpTo({
          name: 'group-product-productDetails',
          params: {
            id: item.caseId,
            uCCodes: customObject?.uCCodes,
            isBigHome: customObject?.isBigHome,
            isRelated: customObject?.isRelated,
            type: customObject?.type
          }
        })
      } else if (_businessType === 'CRAFT') {
        // 跳转到工艺详情
        this.$jumpTo({
          name: 'group-product-defaultDetails',
          params: {
            id: item.caseId,
            uCCodes: customObject?.uCCodes,
            isBigHome: customObject?.isBigHome,
            isRelated: customObject?.isRelated,
            type: customObject?.type
          }
        })
      } else if (_businessType === 'MATERIAL') {
        // 跳转到材料详情
        this.$jumpTo({
          name: 'group-product-defaultDetails',
          params: {
            id: item.caseId,
            uCCodes: customObject?.uCCodes,
            isBigHome: customObject?.isBigHome,
            isRelated: customObject?.isRelated,
            type: customObject?.type
          }
        })
      } else if (_businessType === 'HOT_PACKAGES') {
        // 跳转到热销套餐详情
        this.$jumpTo({
          name: 'hot-package-list',
          params: {
            id: item.caseId,
            title: item.caseName
          }
        })
      } else {
        this.$Toast('此内容暂未配置关联页面')
      }
    },
    // 跳转到本地案例
    handleToLocalCase(item) {
      this.$jumpTo({
        name: 'local-case',
        params: {
          searchText: item?.floorName
        }
      })
    },
    reachBottom() {
      this.getDataList(this.params.pageNo + 1)
    },
    // 更多轨迹-客户收藏
    async toInteractTrail(item, type) {
      if (!this.potentialInfo || !this.potentialInfo.mainCustomerId) {
        return this.$Toast('当前潜客未绑定到客户中心')
      }
      const actionDesc = item?.actionDesc || ''
      if (type === 'collect' || type === 'like' || actionDesc.includes('点赞') || actionDesc.includes('收藏')) {
        const tabsKey = type || (actionDesc.includes('点赞') ? 'like' : 'collect')
        this.$jumpTo({
          name: 'customer-collection',
          params: {
            customerId: this.potentialInfo.mainCustomerId,
            tabsKey: tabsKey
          }
        })
      } else {
        const _query = {
          businessCode: item.businessCode,
          subjectId: this.potentialInfo.id,
          type: 'POTENTIAL',
          actionTime: item.actionTime
        }
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${env.aiUrl}/serviceNo/#/pages/public/moreTrailRecord?${objectToQuery(_query)}`),
            title: '更多记录'
          }
        })
      }
    },
    gotoDetail(item) {
      btnCollector('sales-tool-InteractTrail-detail-enter')
      const _businessType = item?.businessType
      const _actionType = item?.actionType
      if (item.deleted === 1) {
        return this.$Toast('该内容已下架')
      } else if (['PRODUCT', 'product', 'oboni_applet_product', 'oboni_applet_style'].includes(_businessType)) {
        // 配套产品
        this.$jumpTo({
          name: 'material-good-things-detail',
          params: {
            articleId: item.businessId,
            categoryId: item.categoryId
          }
        })
      } else if (_businessType === 'CMS_CHUGUI_HUODONG') {
        // 橱柜活动
        this.$jumpTo({ name: 'activity-detail', params: { articleId: item.businessId, categoryId: item.categoryId } })
      } else if (_businessType === 'SALES_LANGUAGE') {
        // 话术
        this.$jumpTo({ name: 'wording-detail', params: { id: item.businessId } })
      } else if (
        ['COLLECT', 'PRAISE'].includes(_actionType) &&
        ['CASE', 'DESIGN_CASE', 'TEMPLATE_CASE', 'LOCAL_CASE', 'KN_CASE'].includes(_businessType)
      ) {
        // 案例 ps：此处KN_CASE有其他地方用到 必须增加限制条件。
        this.$jumpTo({
          name: 'case-info',
          params: { caseId: item.businessId, businessType: item.businessType }
        })
      } else if (item.jumpUrl?.indexOf('http') === 0) {
        // 跳转到h5
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(item.jumpUrl),
            title: '跳转'
          }
        })
      } else if (['pages/containers/jsonConfigDetail', 'mp-weixin://pages/containers/JsonConfigDetail'].includes(item.jumpUrl)) {
        this.$jumpTo({
          name: 'jsonConfigDetail',
          params: {
            id: item.businessId
          }
        })
      } else if (
        [
          'pages/customShow/customerShowArticle',
          'mp-weixin://pages/containers/CustomerShowArticle',
          'pages/ouboli/home/customerShow/Article'
        ].includes(item.jumpUrl)
      ) {
        this.$jumpTo({
          name: 'customerShowArticle',
          params: {
            id: item.businessId
          }
        })
      } else if (item.categoryId) {
        // 跳转到通用文章详情
        this.$jumpTo({
          name: 'mcs-article-detail',
          params: {
            articleId: item.businessId,
            categoryId: item.categoryId
          }
        })
      } else {
        this.$Toast('此内容暂未配置关联页面')
      }
    },
    init() {
      this.tabsChange(0)
      this.getCollectList()
      this.getLikeList()
      this.getFloorByCollectData()
    }
  }
}
</script>
<style lang="scss" scoped>
.interactTrail-tabs {
  .item {
    flex: 1;
    color: #333;
    height: 64rpx;
    line-height: 64rpx;
    font-size: 28rpx;
    text-align: center;
    border-radius: 40rpx;
    background: #eaecf1;
    &.active {
      color: #fff;
      background: #4378ff;
    }
    & + .item {
      margin-left: $uni-spacing-row-lg;
    }
  }
}
.interactTrail-list {
  font-size: 24rpx;
  line-height: 40rpx;
  .content-desc {
    background: linear-gradient(270deg, #ffffff 0%, #efefef 100%);
    border-radius: 8rpx;
  }
  .score {
    font-size: 36rpx;
    font-weight: 400;
  }
}
.customer_favorite {
  .title {
    font-weight: 600;
    font-size: 28rpx;
  }
  .case_content {
    border-radius: 10rpx;
    height: 160rpx;
    .case_name {
      height: 120rpx;
      font-weight: 600;
      color: black;
      font-size: 28rpx;
      top: 0;
    }
    .case_date {
      height: 20rpx;
      color: rgb(104, 104, 104) k;
      font-size: 24rpx;
      line-height: 20rpx;
      bottom: 0;
    }
  }
}
.design-panel {
  border-radius: 16rpx;
  .picture {
    width: 240rpx;
    height: 180rpx;
    background: #cccccc;
    border-radius: 8rpx;
  }
  .title {
    word-break: break-all;
    font-size: 26rpx;
    font-weight: 500;
    color: #333333;
    line-height: 42rpx;
  }
  .desc {
    font-size: 20rpx;
    font-weight: 400;
    color: #666666;
    line-height: 30rpx;
  }
}
.floor-content {
  .floor-title {
    font-size: 24rpx;
    font-weight: 600;
    color: #4378ff;
  }
  .floor-address {
    font-size: 24rpx;
    color: #333;
  }
}
.not-data-tips {
  font-size: 24rpx;
  color: #333;
  padding: 12rpx 0;
  text-align: center;
}
</style>
