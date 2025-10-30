<template>
  <div class="group-product__details">
    <sl-navbar :showSearchBtn="false" :title="productTitle"></sl-navbar>
    <scroll-view id="scrollView" :style="{ height: scrollHeight }" scroll-y>
      <template v-if="details">
        <div class="op-relative">
          <swiper :autoplay="true" circular class="case-swiper">
            <swiper-item class="case-swiper-item" v-for="(item, index) in imageList" :key="index">
              <sl-image-custom
                v-if="isImage(item.Url)"
                :src="handlePath(item.Url, 800)"
                width="750rpx"
                height="562rpx"
                mode="aspectFill"
                :previewImages="casePreviewBannerList"
                :isPreview="true"
              ></sl-image-custom>

              <sl-video
                v-if="isVideo(item.Url)"
                :isShow="false"
                :isPreview="true"
                :src="handlePath(item.Url)"
                width="750rpx"
                height="562rpx"
                videoWidth="750rpx"
                videoHeight="562rpx"
                radius="8rpx"
                iconColor="#fff"
                :autoplay="false"
              ></sl-video>
            </swiper-item>
          </swiper>

          <view class="left-tag">
            <view class="tag-item live-tag" v-if="getTopic">{{ getTopic }}</view>
            <view class="tag-item is-big-home" v-if="details.IsBigHome">大家居</view>
          </view>

          <view class="state" :style="{ background: getBgColor }">
            {{ getBgName }}
          </view>
          <view class="huanbao" v-if="huanbao && huanbao.length">
            <view v-for="(item, index) in huanbao" :key="index" class="huanbao-item">
              <text class="huanbao-text" :style="{ fontSize: getFontSize(item) }">
                {{ item.length > 9 ? item.slice(0, 7) + '...' : item }}
              </text>
            </view>
          </view>
        </div>
        <div class="op-p-lg op-bg-fff">
          <div class="title">
            <span>{{ productTitle }}</span>
            <span class="op-m-l-lg change-type" @click="toHistory" v-if="details.Updated">有变更></span>
          </div>
          <div class="op-flex op-flex-wrap" v-if="productChannelStatuses.length && !isMaterialsBorS">
            <div v-for="(item, index) in productChannelStatuses" :key="index" class="tag active op-m-r-base op-m-t-lg">{{ item.name }}</div>
          </div>
        </div>
        <div class="op-bg-fff op-m-y-lg">
          <view v-if="productChannelStatuses.length && isMaterialsBorS" :class="{ 'op-p-b-base': !nextChannelStatuses.length }">
            <sl-u-tabs
              :list="productChannelStatuses"
              lineWidth="60"
              lineColor="#4378ff"
              :activeStyle="{
                color: '#4378ff',
                fontWeight: '600'
              }"
              :inactiveStyle="{
                color: '#333',
                fontWeight: '400'
              }"
              itemStyle="height: 80rpx;"
              @change="changeTabs"
              :scrollable="false"
            ></sl-u-tabs>
          </view>
          <view v-if="nextChannelStatuses.length && isMaterialsBorS" :class="{ 'op-p-b-lg': !infoList.length }">
            <scroll-view style="width: 100%" :scroll-x="true">
              <view class="next-channel-list op-flex">
                <view
                  v-for="(item, index) in nextChannelStatuses"
                  :class="['item-state', 'item', item.ChannelUCCode === nextChannelCode ? 'active' : '']"
                  :key="index"
                  @click="handleNextChannel(item)"
                >
                  {{ item.Channel }}
                </view>
              </view>
            </scroll-view>
          </view>
          <view v-if="skusList.length" class="info-base-content op-p-lg">
            <div class="info-title op-m-b-lg">基础信息</div>
            <div class="info-item-wrapper">
              <scroll-view style="width: 100%; word-wrap: break-word; word-break: break-all" :scroll-x="true">
                <view class="sku-table">
                  <view v-for="(item, index) in skusList" :key="index" class="op-flex op-flex-y-center sku-row">
                    <view class="op-flex op-flex-xy-center" :class="['sku-cell']" style="background-color: #f2f2f2; color: #6b6b6b">
                      {{ item.name }}
                      <view v-if="item.sortType" class="op-m-l-base">
                        <view @click="handleSortClick(index, 'asc')">
                          <u-icon name="arrow-up-fill" size="20rpx" :color="item.sortType === 'asc' ? '#4378ff' : '#606266'"></u-icon>
                        </view>
                        <view @click="handleSortClick(index, 'desc')">
                          <u-icon name="arrow-down-fill" size="20rpx" :color="item.sortType === 'desc' ? '#4378ff' : '#606266'"></u-icon>
                        </view>
                      </view>
                    </view>
                    <view
                      :class="['sku-cell', item.valueList.length < 3 ? 'op-flex-1' : '']"
                      v-for="(value, valueIndex) in item.valueList"
                      :key="valueIndex"
                    >
                      {{ value }}
                    </view>
                  </view>
                </view>
              </scroll-view>
            </div>
          </view>
        </div>
        <div class="op-p-lg op-m-y-lg op-bg-fff">
          <div class="op-flex op-flex-between op-flex-y-center">
            <div class="op-flex op-flex-y-center">
              <div class="info-title op-m-r-lg">{{ query.type === 'technology' ? '关联材料' : '关联工艺' }}</div>
              <div class="op-flex op-m-l-lg">
                <div
                  v-for="(item, index) in stateTags"
                  :key="index"
                  :class="['m-tags', item.checked ? 'active' : '']"
                  @click="handleTags(item)"
                >
                  {{ item.name }}
                </div>
              </div>
            </div>
            <div style="font-size: 24rpx; color: #666666" @click="viewMore()">更多></div>
          </div>
          <scroll-view style="width: 100%" :scroll-X="true" class="scroll-list op-m-t-lg">
            <view class="op-flex">
              <Item
                v-for="(item, index) in dataList"
                :key="index"
                class="scroll-list-item"
                :imageHeight="166"
                :item="item"
                :isOneChannel="uCCodes.length === 1"
                :isBigHome="false"
                :isRelated="true"
                :showChannelStatuses="false"
                @onDetail="toDetail(item)"
                @onHistory="toHistory"
              ></Item>
            </view>
            <view class="no-data" v-if="!dataList.length">暂无数据</view>
          </scroll-view>
        </div>

        <div class="op-p-lg op-m-y-lg op-bg-fff" v-if="showSet">
          <div class="op-flex op-flex-between op-flex-y-center">
            <div class="op-flex op-flex-y-center">
              <div class="info-title op-m-r-lg">相关套系</div>
              <div class="op-flex op-m-l-lg">
                <div
                  v-for="(item, index) in stateTags_set"
                  :key="index"
                  :class="['m-tags', item.checked ? 'active' : '']"
                  @click="handleTags_set(item)"
                >
                  {{ item.name }}
                </div>
              </div>
            </div>
            <div style="font-size: 24rpx; color: #666666" @click="viewMore_set()">更多></div>
          </div>
          <scroll-view style="width: 100%" :scroll-X="true" class="scroll-list op-m-t-lg">
            <view class="op-flex">
              <Item
                v-for="(item, index) in dataList_set"
                :key="index"
                class="scroll-list-item"
                :item="item"
                :imageHeight="166"
                :isBigHome="false"
                :isRelated="true"
                :showChannelStatuses="false"
                @onDetail="toDetail_set(item)"
                @onHistory="toHistory"
              ></Item>
            </view>
            <view class="no-data" v-if="!dataList_set.length">暂无数据</view>
          </scroll-view>
        </div>
        <view class="op-bg-fff op-p-lg tips">
          温馨提示：因灯光及显示器等因素，可能造成产品图片与实际颜色存在些许差异，请以实际收到的货品为准。
        </view>
        <!-- 底部占位 -->
        <view class="safe-padding-bottom" style="height: 100rpx"></view>
      </template>
    </scroll-view>
    <view class="share-btn op-bg-fff" v-if="details">
      <view class="op-flex-1 op-flex-x-center">
        <u-button type="primary" shape="circle" @click="behaviorShare">分享</u-button>
      </view>
    </view>
    <!-- 分享 -->
    <SharePopup
      biType=""
      ref="SharePopupRef"
      :timelineIsShow="false"
      :posterIsCustom="false"
      :shareData="shareData"
      :showPoster="false"
    ></SharePopup>
  </div>
</template>
<script>
import { handlePathV2, isImage, isVideo, deepClone, formatDate, isNumber, isArray } from '@/utils/tools'
import { mapGetters } from 'vuex'
import SharePopup from '@/root-components/share-popup/index.vue'
import { stringify } from 'qs'
import { uniRequestPromise } from '@/utils/uniapi'
import env from '@/utils/env'
import Item from './components/item.vue'
import { _getBgName, _getBgColor, arrSortByKey } from './tool'
const default_tags = [
  { code: '新品', name: '新品', checked: true },
  { code: '在售', name: '在售', checked: true },
  { code: '淘汰', name: '淘汰', checked: false }
]
export default {
  components: {
    Item,
    SharePopup
  },
  data() {
    return {
      scrollHeight: '100vh',
      imageList: [],
      casePreviewBannerList: [],
      // 状态
      stateTags: deepClone(default_tags),
      // 套系状态
      stateTags_set: deepClone(default_tags),
      dataList: [],
      dataList_set: [],
      details: null,
      query: {},
      // 是否大家居进来
      isBigHome: false,
      // 是否关联数据进来
      isRelated: false,
      showSet: false,
      currentTab: '',
      tabDetails: null,
      productChannelStatuses: [],
      skuListCopy: [], // 备份
      skusList: [],
      nextChannelCode: '',
      nextChannelStatuses: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    // 首页大家居、搜索页材料列表进来如果品类是多条 需要展示品类tab
    isMaterialsBorS() {
      return this.query?.type === 'materials' && this.uCCodes.length > 1
    },
    productTitle() {
      if (!this.details) {
        return ''
      }
      let productName = this.details.ProductName
      let productCode = this.details.ProductCode
      // 大家居多渠道取单渠道
      if (this.nextChannelStatuses.length && this.isMaterialsBorS && this.tabDetails) {
        productName = this.tabDetails.ProductName
        productCode = this.tabDetails.ProductCode
      }

      return (productCode || '') + (productCode && productName ? '/' : '') + (productName || '')
    },
    getBgColor() {
      if (!this.details) {
        return ''
      }
      return _getBgColor(this.details, this.isBigHome, this.isRelated)
    },
    getBgName() {
      if (!this.details) {
        return ''
      }
      return _getBgName(this.details, this.isBigHome, this.isRelated)
    },
    infoList() {
      const details = this.isMaterialsBorS ? this.tabDetails : this.details
      let productAttributes = details?.ProductAttributes || []
      productAttributes = productAttributes.filter((item) => {
        return !(item.AttrValues.length === 1 && item.AttrValues[0] === '/')
      })
      return productAttributes
    },
    // 环保等级标识
    huanbao() {
      const _info = this.infoList.filter((item) => item.AttrName === '环保等级')?.[0] || {}
      const _attrValues = _info?.AttrValues || []
      return _attrValues.length > 3 ? _attrValues.slice(0, 3) : _attrValues
    },
    uCCodes() {
      if (!this.query.uCCodes) {
        return []
      }
      return this.query.uCCodes.split(',')
    },
    getTopic() {
      if (!this.details) {
        return ''
      }
      const list = (this.details?.Topics || []).filter((e) => e && e !== '无') || []
      return list.length > 0 ? list[0] : ''
    },
    shareData() {
      const channel_PLM_select = this.$storage.getItem('channel_PLM_select')
      const brandUrlMap = {
        欧铂丽: 'brand_oboli',
        欧铂尼: 'brand_oboni'
      }
      const brandCode = brandUrlMap[channel_PLM_select?.brandName] || 'brand_oppein'
      const params = {
        title: this.productTitle,
        shareType: `plm-${this.query.type}`,
        caseId: this.query.id,
        uCCodes: this.query.uCCodes,
        isBigHome: this.query?.isBigHome,
        isRelated: this.query?.isRelated,
        type: this.query.type,
        isOboli: brandCode === 'brand_oboli' ? 'yes' : '',
        isOboni: brandCode === 'brand_oboni' ? 'yes' : '',
        brandCode
      }
      return params
    },
    // 老板 集团人员看全部 不传hasPrice
    isBossOrGroupPerson() {
      return ['LaoBan'].includes(this.userInfo?.positionType) || this.userInfo?.orgId === '1'
    }
  },
  methods: {
    isImage,
    isVideo,
    toHistory(item) {
      const params = {
        uCCodes: this.query.uCCodes,
        productCode: item ? item.ProductCode : this.details.ProductCode
      }
      this.$jumpTo({
        name: 'group-product-announcement-history',
        params
      })
    },
    changeTabs(item) {
      this.currentTab = item.tabType
      this.getDetails(this.query.id, this.currentTab)
      this.getRelatedList()
      this.getRelatedSet(true)
    },
    getFontSize(text) {
      return text.length > 2 ? (text.length > 6 ? '16rpx' : '18rpx') : '34rpx'
    },

    handlePath(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    viewMore() {
      const params = {
        type: this.query.type === 'technology' ? 'materials' : 'technology',
        uCCodes: this.query.uCCodes,
        id: this.query.id
      }
      this.isMaterialsBorS && (params.productTypeUCCodes = this.currentTab)
      this.$jumpTo({ name: 'group-product-search', params })
    },
    viewMore_set() {
      const params = {
        type: this.query.type + '_set',
        uCCodes: this.query.uCCodes,
        id: this.query.id
      }
      this.isMaterialsBorS && (params.productTypeUCCodes = this.currentTab)
      this.$jumpTo({ name: 'group-product-search', params })
    },
    handleTags(item) {
      item.checked = !item.checked
      this.getRelatedList()
    },
    handleTags_set(item) {
      item.checked = !item.checked
      this.getRelatedSet()
    },
    toDetail(item) {
      const params = {
        id: item.Oid || item.ProductOid,
        uCCodes: this.query.uCCodes,
        type: this.query.type === 'technology' ? 'materials' : 'technology',
        isBigHome: '0',
        isRelated: '1'
      }
      this.$jumpTo({
        name: 'group-product-defaultDetails',
        params
      })
    },
    toDetail_set(item) {
      const params = {
        id: item.Oid || item.ProductOid,
        uCCodes: this.query.uCCodes,
        isBigHome: '0',
        isRelated: '1',
        type: 'set'
      }
      this.$jumpTo({
        name: 'group-product-setDetails',
        params
      })
    },
    // 前1~2位是否为数字
    isFirstTwoDigits(str) {
      return /^\d{1}/.test(str) || /^\d{2}/.test(str)
    },
    isNumCol(list = []) {
      if (!isArray(list)) {
        return false
      }
      const len = list.filter((item) => !!item && this.isFirstTwoDigits(item))?.length || 0
      return list.length > 1 && len === list.length
    },
    getMaxNum(list) {
      const numbers = list.map((item) => item?.valueList?.length || 0)
      return Math.max(...numbers)
    },
    getSortNum(str) {
      // 判断是否全为数字
      if (/^\d+$/.test(str)) {
        return Number(str)
      } else {
        // 截取数字部分
        const numberPart = str.replace(/[^\d.]/g, '')
        return Number(numberPart)
      }
    },
    handleSortClick(index, type) {
      if (!this.skusList[index]?.sortType) {
        return
      }
      this.$nextTick(() => {
        this.skusList[index].sortType = type
        if (type === 'asc') {
          // 升序
          this.skusList[index].valueList = this.skusList[index].valueList.sort((a, b) => this.getSortNum(a) - this.getSortNum(b))
        } else if (type === 'desc') {
          // 降序
          this.skusList[index].valueList = this.skusList[index].valueList.sort((a, b) => this.getSortNum(b) - this.getSortNum(a))
        } else {
          this.skusList[index].valueList = this.skuListCopy[index].valueList
        }
      })
    },
    handleSkuList() {
      const maxNumber = this.getMaxNum(this.skusList)
      this.skuListCopy = deepClone(this.skusList)
      const addCol = (_valueList) => {
        // 列数不相同的进行补齐列数
        if (maxNumber > 1 && _valueList.length < maxNumber) {
          const diff = maxNumber - _valueList.length
          for (let i = 1; i <= diff; i++) {
            _valueList.push('')
          }
        }
      }

      this.skusList.forEach((item, index) => {
        const valueList = item.valueList || []
        // 是否是数字列
        const numCol = this.isNumCol(deepClone(valueList))
        addCol(valueList)
        if (maxNumber > 1 && numCol) {
          item.sortType = 'default'
        }
      })
    },
    getSkusList(skuList) {
      // 去掉SKUAttributes为空的数据
      let SKUs = skuList.filter((item) => item.SKUAttributes.length)
      // 属性值
      const keyNameList = []
      // 去重
      const getStr = (SKUAttributes) => {
        return SKUAttributes.map((item) => item.AttrValues.join('')).join('')
      }
      SKUs = SKUs.reduce((acc, cur) => {
        cur.SKUAttributes.forEach((item) => {
          if (!keyNameList.includes(item.AttrName)) {
            keyNameList.push(item.AttrName)
          }
        })
        const hasDuplicate = acc.some((item) => getStr(item.SKUAttributes) === getStr(cur.SKUAttributes))
        if (!hasDuplicate) {
          acc.push(cur)
        }
        return acc
      }, [])
      // 处理数组缺失的属性 空值代表缺失的属性值
      SKUs.forEach((item) => {
        keyNameList.forEach((key) => {
          if (!item.SKUAttributes.some((attr) => attr.AttrName === key)) {
            item.SKUAttributes.push({
              AttrName: key,
              AttrValues: []
            })
          }
        })
      })
      this.skusList = []
      SKUs.forEach((item) => {
        item.SKUAttributes.forEach((attr) => {
          const obj = this.skusList.find((skus) => skus.name === attr.AttrName)
          if (obj) {
            obj.valueList.push(attr.AttrValues.join('/'))
          } else {
            this.skusList.push({
              name: attr.AttrName,
              valueList: attr.AttrValues || []
            })
          }
        })
      })
    },
    handleNextChannel(item) {
      this.nextChannelCode = item.ChannelUCCode
      this.getDetails(this.query.id, '', this.nextChannelCode)
    },
    async getDetails(id, productTypeUCCodes = '', channelCode = '') {
      const now = new Date()
      const params = {
        productOid: id,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd')
      }

      productTypeUCCodes && (params.productTypeUCCodes = productTypeUCCodes)

      if (channelCode) {
        params.uCCodes = channelCode
      } else {
        params.uCCodes = this.uCCodes
      }

      if (!productTypeUCCodes && !channelCode) {
        this.query.productStatuses && (params.productStatuses = this.query.productStatuses.split(','))
        this.query.isNewProduct && (params.isNewProduct = this.query.isNewProduct === '1')
      }
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/GetProductDtl?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      if (Data) {
        if (productTypeUCCodes) {
          this.nextChannelStatuses = Data.ProductChannelStatuses
          this.nextChannelCode = this.nextChannelStatuses[0]?.ChannelUCCode
          this.nextChannelCode && this.getDetails(this.query.id, '', this.nextChannelCode)
        } else if (channelCode) {
          this.getSkusList(Data.SKUs)
          this.tabDetails = Data
        } else {
          this.imageList = Data.Pictures
          this.casePreviewBannerList = Data.Pictures.map((item) => {
            return {
              url: this.handlePath(item.Url),
              type: 'IMAGE'
            }
          })
          this.details = Data
          // 品类

          let statuses = this.details?.ProductChannelStatuses || []
          // 去重
          statuses = statuses.reduce((acc, cur) => {
            const hasDuplicate = acc.some((item) => item.ProductType === cur.ProductType)
            if (!hasDuplicate) {
              acc.push(cur)
            }
            return acc
          }, [])

          const sortNum = {
            category_chugui: 1,
            category_yigui: 2,
            category_mumen: 3,
            category_weiyu: 4
          }

          statuses = statuses.map((item) => {
            return {
              name: item.ProductType === '集成家居' ? '衣柜' : item.ProductType,
              tabType: item.ProductTypeUCCode,
              sort: sortNum[item.ProductTypeUCCode] || 999
            }
          })

          arrSortByKey(statuses, 'sort', true)

          this.productChannelStatuses = statuses

          if (this.isMaterialsBorS) {
            this.currentTab = statuses[0].tabType
            this.currentTab && this.getDetails(this.query.id, this.currentTab)
          } else if (this.query?.type === 'materials') {
            // 材料篇单渠道也有SKUs
            this.getSkusList(Data.SKUs)
          } else {
            let productAttributes = Data?.ProductAttributes || []
            productAttributes = productAttributes.filter((item) => {
              return !(item.AttrValues.length === 1 && item.AttrValues[0] === '/')
            })
            this.skusList = []
            productAttributes.forEach((attr) => {
              this.skusList.push({
                name: attr.AttrName,
                valueList: attr.AttrValues || []
              })
            })
          }
        }

        if (Data?.Scopes?.length) {
          this.skusList.push({
            name: '应用范围',
            valueList: Data.Scopes
          })
        }

        this.handleSkuList()
      }
    },
    // 相关套系
    async getRelatedSet(show = false) {
      this.dataList_set = []
      let productStatuses = []
      if (show) {
        productStatuses = this.stateTags_set.map((item) => item.code)
      } else {
        productStatuses = this.stateTags_set.filter((item) => item.checked).map((item) => item.code)
        // 如果没有选中状态，则默认查所有
        if (!productStatuses.length) {
          productStatuses = this.stateTags_set.map((item) => item.code)
        }
      }
      productStatuses.includes('在售') && productStatuses.push('拟淘汰')
      const now = new Date()
      const params = {
        productStatuses: productStatuses.filter((item) => item !== '新品'),
        // 是否新增
        isNewProduct: productStatuses.includes('新品'),
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd'),
        pageIndex: 1,
        pageSize: 10
      }
      if (this.query.type === 'technology') {
        params.product02Oid = this.query.id
      } else {
        params.product01Oid = this.query.id
      }
      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (params.hasPrice = false)
      params.uCCodes = this.uCCodes
      this.isMaterialsBorS && (params.productTypeUCCodes = this.currentTab)
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/${
          this.query.type === 'technology' ? 'GetProductSetByProduct02' : 'GetProductSetByProduct01'
        }?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      if (Data && Data.length) {
        if (show) {
          this.showSet = !!Data.length
          // 三个状态都有数据情况下 请求在售跟新品
          this.showSet && this.getRelatedSet()
        } else {
          this.dataList_set = Data
        }
      }
    },
    async getRelatedList() {
      this.dataList = []
      let productStatuses = this.stateTags.filter((item) => item.checked).map((item) => item.code)
      // 如果没有选中状态，则默认查所有
      if (!productStatuses.length) {
        productStatuses = this.stateTags.map((item) => item.code)
      }
      productStatuses.includes('在售') && productStatuses.push('拟淘汰')
      const now = new Date()
      const params = {
        productStatuses: productStatuses.filter((item) => item !== '新品'),
        // 是否新增
        isNewProduct: productStatuses.includes('新品'),
        // 统计文件未读
        userName: this.userInfo?.account,
        // 最近一年是否变更
        updatedOnStart: formatDate(now.setFullYear(now.getFullYear() - 1), 'yyyy-MM-dd'),
        updatedOnEnd: formatDate(now, 'yyyy-MM-dd'),
        isSet: false,
        pageIndex: 1,
        pageSize: 10
      }
      // 老板 集团人员看全部 不传hasPrice
      !this.isBossOrGroupPerson && (params.hasPrice = false)
      if (this.query.type === 'technology') {
        params.product02Oid = this.query.id
      } else {
        params.product01Oid = this.query.id
      }
      params.uCCodes = this.uCCodes
      this.isMaterialsBorS && (params.productTypeUCCodes = this.currentTab)
      const { Data } = await uniRequestPromise({
        url: `${env.plmGateway}/Products/${
          this.query.type === 'technology' ? 'GetProduct01ByProduct02' : 'GetProduct02ByProduct01'
        }?${stringify(params, { arrayFormat: 'repeat' })}`,
        method: 'get'
      })
      if (Data && Data.length) {
        if (this.query.type === 'technology') {
          Data.forEach((item) => {
            this.dataList.push(...item.Products)
          })
        } else {
          this.dataList = Data
        }
      }
    },
    async getScrollHeight() {
      const scrollViewEle = await this.$u.getRect('#scrollView')
      this.scrollHeight = `calc(100vh - ${scrollViewEle.top}px)`
    },
    behaviorShare() {
      this.$refs.SharePopupRef.show()
    }
  },
  async onLoad(query) {
    this.query = query
    this.isBigHome = query.isBigHome === '1'
    this.isRelated = query.isRelated === '1'
    this.getScrollHeight()
    await this.getDetails(query.id || '')
    this.getRelatedList()
    this.getRelatedSet(true)
  }
}
</script>
<style lang="scss" scoped>
.group-product__details {
  .case-swiper {
    background: #000;
    width: 100%;
    height: 562rpx;
    z-index: 1;
    .case-swiper-item {
      width: 100%;
      height: 100%;
      position: relative;
      display: flex;
      align-items: center;
    }
  }
  .no-data {
    text-align: center;
    height: 200rpx;
    line-height: 200rpx;
    font-size: 24rpx;
    color: #666666;
  }
  .title {
    font-weight: 600;
    font-size: 42rpx;
    color: #333333;
    .change-type {
      width: 114rpx;
      height: 46rpx;
      line-height: 46rpx;
      text-align: center;
      background: #ff0000;
      border-radius: 6rpx;
      font-size: 24rpx;
      color: #ffffff;
      display: inline-block;
      vertical-align: middle;
    }
  }
  .tag {
    background: #f0f0f0;
    border-radius: 6rpx;
    font-size: 22rpx;
    color: #666666;
    padding: 8rpx 12rpx;
    &.active {
      background: #4378ff;
      color: #ffffff;
    }
  }
  .info-title {
    font-weight: 600;
    font-size: 34rpx;
    color: #333333;
  }
  .info-base-content {
    .info-more {
      padding-top: 24rpx;
    }
  }
  .next-channel-list {
    padding: 24rpx 24rpx 0;
    .item {
      padding: 0 24rpx;
      text-align: center;
      height: 60rpx;
      line-height: 60rpx;
      font-size: 26rpx;
      color: #333;
      white-space: nowrap;
      margin-right: 16rpx;
      border-radius: 40rpx;
    }
    .item-state {
      border: 2rpx solid #dadada;
      background: #fff;
      color: #6b6b6b;
      &.active {
        background: #4378ff;
        border: 2rpx solid #4378ff;
        color: #fff;
      }
    }
  }
  .info-item-wrapper {
    .info-item {
      font-size: 28rpx;
      color: #666666;
      .head {
        width: 320rpx;
        padding-right: 10rpx;
        text-align: left;
        display: inline-block;
      }
    }
    .info-item-attrs {
      width: calc(100% - 330rpx);
    }
    .info-item-attr-value {
      color: #333;
    }
    .sku-cell {
      width: 220rpx;
      text-align: center;
      border-top: 2rpx solid #e2e0e0;
      border-right: 2rpx solid #e2e0e0;
      padding: 14rpx 0;
      align-self: stretch;
      font-size: 28rpx;
      flex-shrink: 0;
      flex-wrap: wrap;
    }
    .sku-row {
      .sku-cell:first-child {
        border-left: 2rpx solid #e2e0e0;
      }
      &:last-child {
        .sku-cell {
          border-bottom: 2rpx solid #e2e0e0;
        }
      }
    }
  }
  .m-tags {
    border: 2rpx solid #dadada;
    padding: 0 24rpx;
    text-align: center;
    height: 50rpx;
    line-height: 50rpx;
    font-size: 24rpx;
    color: #333;
    white-space: nowrap;
    margin-right: 10rpx;
    border-radius: 29rpx;
    background: #ffffff;
    &.active {
      background: #e2edff;
      border: 2rpx solid #4378ff;
      color: #4378ff;
    }
  }
  .scroll-list {
    display: flex;
    .scroll-list-item {
      width: 220rpx;
      margin-right: 24rpx;
      flex-shrink: 0;
    }
  }

  .state {
    position: absolute;
    left: 0;
    top: 0;
    width: 88rpx;
    height: 50rpx;
    text-align: center;
    line-height: 50rpx;
    background: #4ad7a6;
    border-radius: 8rpx 0 8rpx 0;
    font-size: 24rpx;
    color: #ffffff;
  }
  .left-tag {
    position: absolute;
    left: 15rpx;
    bottom: 15rpx;
    .tag-item {
      width: 90rpx;
      height: 40rpx;
      border-radius: 6rpx;
      font-size: 22rpx;
      text-align: center;
      line-height: 40rpx;
    }
    .is-big-home {
      background: rgba(170, 112, 4, 0.4);
      color: #ffffff;
    }
    .live-tag {
      background: rgba(0, 0, 0, 0.4);
      color: #ffffff;
      margin-bottom: 15rpx;
    }
  }
  .huanbao {
    position: absolute;
    right: 20rpx;
    top: 70rpx;
    .huanbao-item {
      width: 120rpx;
      height: 120rpx;
      margin-bottom: 20rpx;
      background-image: url('https://mtdsosscdn.oppein.com//MTDS/sale-tool-frontend/images/pages-business/group-product-library/huanbao.png');
      background-size: cover;
      background-position: center;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
    }
    .huanbao-text {
      font-weight: 600;
      padding: 2rpx 6rpx;
      white-space: nowrap;
      border-radius: 20rpx;
      color: #008d36;
      background-color: #ffffff;
      margin-bottom: 14rpx;
      max-width: 132rpx;
    }
  }
}
.tips {
  font-size: 24rpx;
  color: #999999;
  letter-spacing: 2rpx;
}
.share-btn {
  color: #999999;
  padding: 40rpx;
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  box-sizing: border-box;
}
</style>
