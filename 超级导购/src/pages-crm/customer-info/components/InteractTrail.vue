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
      <scroll-view scroll-x class="interactTrail-tabs op-flex op-p-y-base op-p-x-lg">
        <template v-for="(item, index) in actionTypeList">
          <view
            v-if="showTab(item)"
            :key="item.actionType"
            @click="tabsChange(index)"
            :op-collect-id="`app_serviceNo_${item.actionType.toLocaleLowerCase()}`"
            :class="['item', item.actionType === params.actionType && 'active']"
          >
            {{ item.title }}
          </view>
        </template>
      </scroll-view>
      <!-- 动态跟进 -->
      <view v-if="params.actionType === 'DYNAMIC_FOLLOW_UP' && hasInWhitelist">
        <FollowupList ref="followupListRef" :service-id="serviceNoInfo.serviceId" />
      </view>
      <!-- 客户喜欢 -->
      <view class="customer_favorite op-p-l-20 op-p-r-10 op-m-t-30" v-else-if="params.actionType === 'LIKE'">
        <u-empty
          v-if="!favoriteList.length && isLoadEnd"
          mode="list"
          text="暂时没有数据"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
        <u-row v-for="(caseItem, caseIndex) in favoriteList" :key="caseIndex" @click="toCaseDetail(caseItem)">
          <u-col span="4">
            <sl-image width="200rpx" height="160rpx" mode="aspectFit" radius="12" bg-color="d8d8d8" :src="caseItem.caseCoverUrl"></sl-image>
          </u-col>
          <u-col span="8">
            <view class="case_content op-p-l-20">
              <view class="case_name">{{ caseItem.caseName }}</view>
              <view class="case_date op-color-111">{{ formatDate(caseItem.createDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
            </view>
          </u-col>
        </u-row>
      </view>
      <!-- 大屏轨迹 -->
      <view class="customer_favorite op-p-l-20 op-p-r-10 op-m-t-30" v-else-if="params.actionType === 'BOARD_JOURNEY'">
        <u-empty
          v-if="!boardJourney.length && isLoadEnd"
          mode="list"
          text="暂时没有数据"
          icon="https://mtdsosscdn.oppein.com/empty/list.png"
        ></u-empty>
        <template v-else-if="boardJourney.length">
          <div class="board-journey-select op-flex-y-center op-flex-between" @click="boardJourneyPickerShow = true">
            <text class="op-font-sm op-color-333">{{ boardJourney[boardJourneySelected].label }}</text>
            <u-icon name="arrow-down-fill" size="24rpx" color="#999"></u-icon>
          </div>
          <view class="op-m-y-lg op-font-base op-color-333">浏览记录</view>
          <u-row
            v-for="(caseItem, caseIndex) in boardJourney[boardJourneySelected].viewList"
            :key="caseIndex"
            @click="boardJourneyGotoDetail(caseItem)"
          >
            <u-col span="4">
              <sl-image
                width="200rpx"
                height="160rpx"
                mode="aspectFit"
                radius="12"
                bg-color="d8d8d8"
                :src="caseItem.thumbnailUrl"
              ></sl-image>
            </u-col>
            <u-col span="8">
              <view class="case_content op-p-l-20">
                <view class="case_name">{{ caseItem.articleTitle }}</view>
                <view class="case_date op-color-111">时间：{{ formatDate(caseItem.createDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
                <view class="case_date op-color-111">
                  时长：
                  <text v-if="caseItem.hour">{{ caseItem.hour }}时</text>
                  <text v-if="caseItem.min">{{ caseItem.min }}分</text>
                  <text v-if="caseItem.second">{{ caseItem.second }}秒</text>
                </view>
              </view>
            </u-col>
          </u-row>
          <view class="op-m-y-lg op-font-base op-color-333">喜欢列表</view>
          <u-row
            v-for="(caseItem, caseIndex) in boardJourney[boardJourneySelected].likeList"
            :key="caseIndex"
            @click="boardJourneyGotoDetail(caseItem)"
          >
            <u-col span="4">
              <sl-image
                width="200rpx"
                height="160rpx"
                mode="aspectFit"
                radius="12"
                bg-color="d8d8d8"
                :src="caseItem.thumbnailUrl"
              ></sl-image>
            </u-col>
            <u-col span="8">
              <view class="case_content op-p-l-20">
                <view class="case_name">{{ caseItem.articleTitle }}</view>
                <view class="case_date op-color-111">时间：{{ formatDate(caseItem.createDt, 'yyyy-MM-dd HH:mm:ss') }}</view>
              </view>
            </u-col>
          </u-row>
        </template>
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
                    <text v-else-if="!item.hideScore">0</text>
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

      <u-picker
        :show="boardJourneyPickerShow"
        keyName="label"
        :columns="[boardJourney]"
        :defaultIndex="[boardJourneySelected]"
        @confirm="boardJourneyPickerHandle"
        @cancel="boardJourneyPickerShow = false"
      ></u-picker>
    </template>
  </sl-scroll-list>
</template>
<script>
import { mapGetters } from 'vuex'
import { handleCopy } from '@/utils/uniapi'
import { formatDate, objectToQuery, handlePath, btnCollector } from '@/utils/tools'
import env from '@/utils/env'
import FollowupList from '@/pages-crm/customer-info/components/followup/FollowupList.vue'
export default {
  components: { FollowupList },
  data() {
    return {
      isLoadEnd: false,
      actionTypeList: [
        { title: '动态跟进', actionType: 'DYNAMIC_FOLLOW_UP' },
        { title: '行为轨迹', actionType: 'INTERACTION' },
        { title: '大屏轨迹', actionType: 'BOARD_JOURNEY' },
        { title: '客户喜欢', actionType: 'LIKE' },
        { title: '跟进轨迹', actionType: 'FOLLOW' },
        { title: '服务轨迹', actionType: 'SERVICE_PROCESS' },
        { title: '抢单记录', actionType: 'GRABBING_RECORD' }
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
      boardJourney: [], // 大屏轨迹
      boardJourneySelected: 0, // 大屏轨迹当前选中
      boardJourneyPickerShow: false,
      // 控制模块的更多数据显示隐藏
      moreControl: {
        collect: false, // 收藏
        like: false, // 点赞
        interaction: false // 行为
      },
      hasInWhitelist: false // 是否有权限
    }
  },
  computed: {
    ...mapGetters(['customerInfo', 'userInfo']),
    serviceNoInfo() {
      return this.customerInfo ? this.customerInfo.serviceNoInfo : null
    }
  },
  methods: {
    formatDate,
    handleCopy,
    handlePath,
    async tabsChange(index) {
      this.params.actionType = this.actionTypeList[index].actionType
      this.isLoadEnd = false
      if (this.params.actionType === 'LIKE') {
        await this.getFavoriteList()
      } else if (this.params.actionType === 'BOARD_JOURNEY') {
        await this.getBoardJourney()
      } else if (this.params.actionType === 'GRABBING_RECORD') {
        await this.getPoolLog()
      } else if (this.params.actionType === 'DYNAMIC_FOLLOW_UP') {
        // 动态跟进
        this.$nextTick(async () => {
          await this.$refs.followupListRef?.fetchDynamicFollowUpData()
        })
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
          subjectId: this.serviceNoInfo.serviceId,
          subjectType: 'SERVICE',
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
    async getBoardJourney() {
      if (!this.serviceNoInfo && !this.serviceNoInfo.customerId) {
        return this.$Toast('获取客户信息失败')
      }
      const { status, data } = await this.$http('case/getCustomerJourneyRecords', { customerId: this.serviceNoInfo.customerId })
      if (status) {
        this.boardJourney = (data || []).map((x, i, arr) => ({
          ...x,
          label: `第${arr.length - i}次进店 ${formatDate(x.createDt, 'yyyy-MM-dd HH:mm:ss')} ${x.hour}时${x.min}分${x.second}秒`,
          viewList: [],
          likeList: [],
          isLoaded: false
        }))
        if (this.boardJourney.length > 0) {
          await this.getBoardJourneyDetail(this.boardJourney[0])
        }
      }
    },
    async getBoardJourneyDetail(journey) {
      if (!journey || journey.isLoaded) {
        return
      }
      const { status, data } = await this.$http('case/getCustomerJourneyBehaviors', {
        customerId: this.serviceNoInfo.customerId,
        // behaviorType,
        createDtStart: journey.createDt,
        createDtEnd: journey.finishDt,
        pageNo: 1,
        pageSize: 50
      })
      if (status) {
        const list = (data?.records || []).map((x) => ({ ...x, customObjectParse: x.customObject ? JSON.parse(x.customObject) : {} }))
        journey.viewList = list.filter((x) => x.behaviorType === 'view')
        journey.likeList = list.filter((x) => x.behaviorType === 'like')
        journey.isLoaded = true
      }
    },
    boardJourneyPickerHandle(value) {
      const index = value.indexs[0]
      this.boardJourneySelected = index
      const item = this.boardJourney[index]
      this.getBoardJourneyDetail(item)
      this.boardJourneyPickerShow = false
    },
    boardJourneyGotoDetail(item) {
      const info = item.customObjectParse
      if (info.type === 'product') {
        this.$jumpTo({
          name: 'material-good-things-detail',
          params: {
            articleId: info.id,
            categoryId: info.categoryId
          }
        })
      } else if (info.type === 'case') {
        this.$jumpTo({
          name: 'case-info',
          params: {
            caseId: info.id,
            businessType: info.businessType
          }
        })
      } else if (info.businessType === 'BRAND_CULTURE') {
        // 品牌实力
        this.$jumpTo({
          name: 'natural-materials-detail',
          params: {
            articleId: info.id,
            categoryId: info.categoryId
          }
        })
      } else if (info.businessType === 'CUSTOMIZATION_SERIES' || info.businessType === 'CUSTOMIZATION_PRODUCT') {
        // plm-套系产品
        this.$jumpTo({
          name: 'group-product-setDetails',
          params: { ...info }
        })
      } else if (info.businessType === 'MATERIAL' || info.businessType === 'CRAFT') {
        // plm-工艺材料
        this.$jumpTo({
          name: 'group-product-defaultDetails',
          params: { ...info }
        })
      } else if (info.businessType === 'hot-package-list') {
        // 热销套餐-套餐配置列表
        this.$jumpTo({
          name: 'hot-package-list',
          params: {
            id: info.id
          }
        })
      } else if (info.businessType === 'hot-package-detail' || info.businessType === 'HOT_PACKAGES') {
        // 热销套餐-套餐配置详情
        this.$jumpTo({
          name: 'mcs-detail',
          params: {
            articleId: info.id,
            categoryId: info.categoryId,
            packageId: info.packageId,
            businessType: 'HOT_PACKAGES'
          }
        })
      }
    },
    async getFavoriteList() {
      if (!this.serviceNoInfo && !this.serviceNoInfo.customerId) {
        return this.$Toast('获取客户信息失败')
      }
      const { status, data, message } = await this.$http('case/listByCustomerId', {
        customerId: this.serviceNoInfo.customerId,
        customerType: 'customer',
        includePotentialCustomer: true
      })

      if (!status) {
        return this.$Toast(message)
      }

      this.favoriteList = data
    },
    // 获取客户收藏数据
    async getCollectList() {
      if (!this.serviceNoInfo.mainCustomerId) {
        return
      }
      const params = {
        customerId: this.serviceNoInfo.mainCustomerId,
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
        creatorId: this.serviceNoInfo.mainCustomerId,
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
      if (!this.serviceNoInfo.mainCustomerId) {
        return
      }
      const { status, data } = await this.$http('customer/getFloorByCollectData', { mainCustomerId: this.serviceNoInfo.mainCustomerId })
      if (status) {
        this.floorList = (data || []).splice(0, 2)
      }
    },
    // 获取抢单记录
    async getPoolLog() {
      const { status, data } = await this.$http('customer/poolLog', {
        serviceId: this.serviceNoInfo.serviceId
      })
      if (!status) {
        return
      }
      this.dataList = data.map((item) => {
        item.actionTime = item.createDt
        item.actionDesc = item.remark
        item.hideScore = true
        return item
      })
    },
    toCaseDetail(item) {
      const params = {
        businessType: item.businessType || item.type || 'DESIGN_CASE',
        biType: item.biType || 'group-case',
        caseId: item.caseId || item.id
      }
      this.$jumpTo({
        name: 'case-info',
        params: params
      })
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
      if (['DYNAMIC_FOLLOW_UP', 'BOARD_JOURNEY'].includes(this.params.actionType)) {
        return
      }
      this.getDataList(this.params.pageNo + 1)
    },
    // 更多轨迹-客户收藏
    toInteractTrail(item, type) {
      const actionDesc = item?.actionDesc || ''
      if (type === 'collect' || type === 'like' || actionDesc.includes('点赞') || actionDesc.includes('收藏')) {
        const tabsKey = type || (actionDesc.includes('点赞') ? 'like' : 'collect')
        this.$jumpTo({
          name: 'customer-collection',
          params: {
            customerId: this.serviceNoInfo.mainCustomerId,
            tabsKey: tabsKey
          }
        })
      } else {
        const _query = {
          businessCode: item.businessCode,
          subjectId: this.serviceNoInfo.serviceId,
          customerId: this.serviceNoInfo.mainCustomerId,
          type: 'SERVICE',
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
    // 是否展示xxx模块
    showTab({ actionType }) {
      if (actionType !== 'DYNAMIC_FOLLOW_UP') {
        return true
        // 第三事业部时候添加：动态跟进
      } else if (actionType === 'DYNAMIC_FOLLOW_UP' && this.hasInWhitelist) {
        return true
      }
    },
    // 动态跟进模块列表刷新
    fetchDynamicFollowUpData() {
      this.$refs.followupListRef.fetchDynamicFollowUpData()
    },
    async checkWhitelist() {
      // 根据白色单提供入口，添加【添加跟进按钮】
      this.hasInWhitelist = await this.$http('customer/checkWhitelist', {
        businessType: 'sale_tool_dynamicsFollow_login',
        businessId: this.userInfo.orgNo
      })
        .then((res) => res.data)
        .catch((_) => false)
      return this.hasInWhitelist
    },
    async init() {
      await this.checkWhitelist()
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
  white-space: nowrap;
  box-sizing: border-box;
  width: 100%;
  .item {
    padding: 0 24rpx;
    display: inline-block;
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
    display: flex;
    flex-flow: column;
    justify-content: center;
    .case_name {
      //height: 120rpx;
      font-weight: 600;
      color: black;
      font-size: 28rpx;
    }
    .case_date {
      height: 20rpx;
      color: rgb(104, 104, 104) k;
      font-size: 24rpx;
      line-height: 20rpx;
      margin-top: 24rpx;
    }
  }
  .board-journey-select {
    border-radius: 8rpx;
    height: 64rpx;
    padding: 0 24rpx;
    border: 1rpx solid #cccccc;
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
