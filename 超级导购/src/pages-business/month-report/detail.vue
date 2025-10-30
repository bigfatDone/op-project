<template>
  <view class="month-report-detail">
    <sl-navbar :showSearchBtn="false" :transparentBg="true" type="dark" :placeholder="false"></sl-navbar>
    <view id="reportDataContent">
      <view class="op-relative">
        <view class="title-content head-title">
          <sl-image-custom
            class="title-logo"
            width="328rpx"
            height="56rpx"
            bgColor="transparent"
            :showError="false"
            :showLoading="false"
            :lazyLoad="false"
            :src="handlePath(`${imageOssPath}/title-bg.png`, 350)"
          ></sl-image-custom>
          <view class="title">运营数据一览</view>
        </view>
        <sl-image-custom
          width="100%"
          mode="widthFix"
          :showError="false"
          :showLoading="false"
          :lazyLoad="false"
          :src="handlePath(`${imageOssPath}/detail-bg.png`, 800)"
        ></sl-image-custom>
      </view>
      <view class="op-p-lg">
        <view class="detail-group-one op-p-lg">
          <view class="detail-group-title">业绩分析</view>
          <view class="detail-group-content">
            <view v-if="!loading" class="detail-group-data op-flex op-flex-between op-flex-wrap">
              <view
                v-for="item in monthData1"
                :key="item.valueKey"
                :class="{
                  'detail-group-item': !monthReportInfo.sgMarketMonthReportsAverage,
                  'op-width-100': monthReportInfo.sgMarketMonthReportsAverage
                }"
              >
                <GroupItem :item="item" :monthReportInfo="monthReportInfo"></GroupItem>
              </view>
            </view>
            <view class="tips">注：若发现合同、订单数据与线下统计不一致的，请先核实员工是否如实且准确录入系统。</view>
          </view>
        </view>
        <view class="detail-group-one op-p-lg op-m-t-lg">
          <view class="detail-group-title">活动数据</view>
          <view class="detail-group-content">
            <view v-if="!loading" class="detail-group-data op-flex op-flex-between op-flex-wrap">
              <view
                v-for="item in monthData2"
                :key="item.valueKey"
                :class="{
                  'detail-group-item': !monthReportInfo.sgMarketMonthReportsAverage,
                  'op-width-100': monthReportInfo.sgMarketMonthReportsAverage
                }"
              >
                <GroupItem :item="item" :monthReportInfo="monthReportInfo"></GroupItem>
              </view>
            </view>
          </view>
        </view>
        <view class="op-relative" style="margin-top: 48rpx">
          <view class="title-content">
            <sl-image-custom
              class="title-logo"
              width="328rpx"
              height="56rpx"
              bgColor="transparent"
              :showError="false"
              :showLoading="false"
              :lazyLoad="false"
              :src="handlePath(`${imageOssPath}/title-bg.png`, 350)"
            ></sl-image-custom>
            <view class="title">使用情况一览</view>
          </view>
        </view>
        <view class="detail-group-two op-p-lg op-m-t-lg">
          <view class="detail-group-two-content">
            <view class="detail-group-two-item op-flex-y-center op-flex-between">
              <view class="op-flex-y-center">
                <sl-image-custom
                  width="80rpx"
                  height="80rpx"
                  radius="80rpx"
                  bgColor="transparent"
                  :src="handlePath(`${imageOssPath}/shiyong.png`, 100)"
                ></sl-image-custom>
                <view class="title m-l-22">本月超级导购使用人数</view>
              </view>
              <view class="op-text-right">
                <view class="count">{{ monthReportInfo['loginUserCount'] || 0 }}</view>
                <view class="op-flex-y-center op-flex-wrap op-font-24">
                  <view class="op-m-r-sm">月环比</view>
                  <view class="op-flex-y-center">
                    <view
                      class="op-m-r-sm"
                      :class="{
                        'chain-up': monthReportInfo['loginUserCountChain'] > 0,
                        'chain-down': monthReportInfo['loginUserCountChain'] < 0
                      }"
                    >
                      {{ Math.abs(monthReportInfo['loginUserCountChain']) }}{{ monthReportInfo['loginUserCountChain'] === 0 ? '' : '%' }}
                    </view>
                    <sl-image-custom
                      v-if="monthReportInfo['loginUserCountChain'] !== 0"
                      width="16rpx"
                      height="20rpx"
                      bgColor="transparent"
                      :showLoading="false"
                      :lazyLoad="false"
                      :src="
                        handlePath(`${imageOssPath}/${monthReportInfo['loginUserCountChain'] > 0 ? 'chain-up' : 'chain-down'}.png`, 100)
                      "
                    ></sl-image-custom>
                  </view>
                </view>
              </view>
            </view>
            <view class="detail-group-two-item op-flex-y-center op-flex-between op-m-t-lg">
              <view class="op-flex-y-center">
                <sl-image-custom
                  width="80rpx"
                  height="80rpx"
                  radius="80rpx"
                  bgColor="transparent"
                  :src="handlePath(`${imageOssPath}/fenxiang.png`, 100)"
                ></sl-image-custom>
                <view class="title m-l-22">本月超级导购分享人数</view>
              </view>
              <view class="op-text-right">
                <view class="count">{{ monthReportInfo['shareUserCount'] || 0 }}</view>
                <view class="op-flex-y-center op-flex-wrap op-font-24">
                  <view class="op-m-r-sm">月环比</view>
                  <view class="op-flex-y-center">
                    <view
                      class="op-m-r-sm"
                      :class="{
                        'chain-up': monthReportInfo['shareUserCountChain'] > 0,
                        'chain-down': monthReportInfo['shareUserCountChain'] < 0
                      }"
                    >
                      {{ Math.abs(monthReportInfo['shareUserCountChain']) }}{{ monthReportInfo['shareUserCountChain'] === 0 ? '' : '%' }}
                    </view>
                    <sl-image-custom
                      v-if="monthReportInfo['shareUserCountChain'] !== 0"
                      width="16rpx"
                      height="20rpx"
                      bgColor="transparent"
                      :showLoading="false"
                      :lazyLoad="false"
                      :src="
                        handlePath(`${imageOssPath}/${monthReportInfo['shareUserCountChain'] > 0 ? 'chain-up' : 'chain-down'}.png`, 100)
                      "
                    ></sl-image-custom>
                  </view>
                </view>
              </view>
            </view>

            <view class="detail-group-two-item op-flex-y-center op-flex-between op-m-t-lg">
              <view class="op-flex-y-center">
                <sl-image-custom
                  width="80rpx"
                  height="80rpx"
                  radius="80rpx"
                  bgColor="transparent"
                  :src="handlePath(`${imageOssPath}/zuiwan.png`, 100)"
                ></sl-image-custom>
                <view class="op-flex-x-center op-flex-column">
                  <view class="title m-l-22">本月工作最晚人员</view>
                  <view class="sub-title m-l-22 m-t-14">本月最晚工作时间</view>
                </view>
              </view>
              <view class="op-flex-x-center op-flex-column">
                <view class="count op-text-right">{{ monthReportInfo['loginLastUserName'] || '---' }}</view>
                <view class="sub-title m-t-14 op-text-right">
                  {{ monthReportInfo['loginLastDt'] ? formatDate(monthReportInfo['loginLastDt'], 'yyyy-MM-dd HH:mm') : '0000-00-00 00:00' }}
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
      <view>
        <sl-image-custom
          width="100%"
          mode="widthFix"
          :showError="false"
          :showLoading="false"
          :lazyLoad="false"
          :src="handlePath(`${imageOssPath}/qrcode.jpg`, 800)"
        ></sl-image-custom>
      </view>
    </view>
    <view class="footer-content" @click="scavPoster()">
      <view class="share-btn">下载海报分享</view>
    </view>

    <KuPainter
      customStyle="position: absolute; left: -99999rpx;"
      :dancePalette="painterConfig.dancePalette"
      :palette="painterConfig.palette"
      :LRU="true"
      @didShow="handleDidShow"
      @imgOK="handleImgOk"
      @imgErr="handleImgErr"
      scaleRatio="2"
    />
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import { handlePath, waitForUserInfo, formatDate, btnCollector } from '@/utils/tools'
import { getSetting, getBoundingClientRect, getImageInfo, switchTab } from '@/utils/uniapi'
import { Modal, Toast } from '@/utils/dialog'
import env from '@/utils/env'
import { handleCountUnit, handleTextStyle } from './components/index.js'
import GroupItem from './components/GroupItem.vue'

import KuPainter from '@/root-components/ku-painter'

const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/month-report/detail`
export default {
  components: { KuPainter, GroupItem },
  data() {
    return {
      imageOssPath,
      formatDate,
      params: {
        orgId: '',
        orgNo: '',
        year: '',
        month: '',
        dateMonth: '',
        orderByDesc: ''
      },
      monthReportInfo: {},
      monthData1: [
        {
          icon: '/qianke.png',
          name: '潜客数',
          valueKey: 'potentialCustomerCount',
          chainKey: 'potentialCustomerCountChain',
          averageKey: 'potentialCustomerCountAverage',
          count: 0
        },
        {
          icon: '/kehu.png',
          name: '客户数',
          valueKey: 'customerCount',
          chainKey: 'customerCountChain',
          averageKey: 'customerCountAverage',
          count: 0
        },
        {
          icon: '/dingdan.png',
          name: '订单数',
          valueKey: 'payOrderCount',
          chainKey: 'payOrderCountChain',
          averageKey: 'payOrderCountAverage',
          count: 0
        },
        {
          icon: '/hetong.png',
          name: '合同数',
          valueKey: 'contractOrderCount',
          chainKey: 'contractOrderCountChain',
          averageKey: 'contractOrderCountAverage',
          count: 0
        },
        {
          icon: '/jine.png',
          name: '合同金额',
          valueKey: 'contractTotalAmount',
          chainKey: 'contractTotalAmountChain',
          averageKey: 'contractTotalAmountAverage',
          count: 0
        }
      ],
      monthData2: [
        {
          icon: '/changshu.png',
          name: '活动场次',
          valueKey: 'activityCount',
          chainKey: 'activityCountChain',
          averageKey: 'activityCountAverage',
          count: 0
        },
        {
          icon: '/baoguang.png',
          name: '活动曝光数',
          valueKey: 'browseCount',
          chainKey: 'browseCountChain',
          averageKey: 'browseCountAverage',
          count: 0
        },
        {
          icon: '/huohe.png',
          name: '活动获客数',
          valueKey: 'signupCount',
          chainKey: 'signupCountChain',
          averageKey: 'signupCountAverage',
          count: 0
        },
        {
          icon: '/dingdan.png',
          name: '活动订单数',
          valueKey: 'orderCount',
          chainKey: 'orderCountChain',
          averageKey: 'orderCountAverage',
          count: 0
        },
        {
          icon: '/shouru.png',
          name: '活动收入金额',
          valueKey: 'incomeAmount',
          chainKey: 'incomeAmountChain',
          averageKey: 'incomeAmountAverage',
          count: 0
        }
      ],
      painterConfig: {
        palette: null, // 静态模板
        dancePalette: null // 动态模板
      },
      queryOrgNo: '',
      loading: false
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'chargingFnDisabled']),
    hasAverage() {
      return !!this.monthReportInfo.sgMarketMonthReportsAverage
    }
  },
  methods: {
    handlePath,
    // 转换金额单位
    handleCountUnit,
    // 转换文字大小
    handleTextStyle,
    async getDetail() {
      this.loading = true
      const { status, data } = await this.$http('business/getListByOrg', this.params)
      this.loading = false
      if (!status || !data || !data.length) {
        return false
      }
      this.monthReportInfo = data[0]?.monthReportList[0] || {}
    },
    // 保存当前页面为海报
    async scavPoster() {
      this.$showLoading('正在生成海报...')
      this.painterConfig.dancePalette = await this.getTemplate()
      this.painterConfig.palette = this.painterConfig.dancePalette
      this.posterUrl = ''
      this.$showLoading('正在生成图片')
    },
    async getTemplate() {
      const { width: contentWidth, height: contentHeight } = await getBoundingClientRect('#reportDataContent')
      const _width = 750
      const _height = Math.ceil(contentHeight / (contentWidth / _width)) + 100

      const bgImgPath = handlePath(`${imageOssPath}/detail-bg.png`, 800)
      // 获取背景图片 计算实际高度
      const { width: bgImgW, height: bgImgH } = await getImageInfo(bgImgPath)
      const _bgImgH = Math.ceil(bgImgH / (bgImgW / _width))

      return {
        width: _width + 'rpx',
        height: _height + 'rpx',
        background: '#bdd5f8',
        position: 'relative',
        views: [
          {
            id: 'image_1',
            type: 'image',
            url: bgImgPath,
            css: {
              width: _width + 'rpx',
              height: _bgImgH + 'rpx'
            }
          },
          ...this.getTitleStyle((_width - 328) / 2, _bgImgH - 115, '运营数据一览'),
          {
            id: 'rect_1',
            type: 'rect',
            css: {
              width: '700rpx',
              height: this.hasAverage ? '1044rpx' : '800rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: '790rpx',
              left: '24rpx'
            }
          },
          {
            id: 'rect_2',
            type: 'rect',
            css: {
              width: '230rpx',
              height: '68rpx',
              color: '#FF9D45',
              borderRadius: '0 0 22rpx 22rpx',
              top: '790rpx',
              left: '260rpx'
            }
          },
          {
            type: 'text',
            text: '业绩分析',
            css: {
              fontWeight: 'bold',
              width: '230rpx',
              textAlign: 'center',
              fontSize: '32rpx',
              color: '#ffffff',
              top: '800rpx',
              left: '260rpx'
            }
          },
          ...this.monthData1.reduce((acc, cur, index) => {
            const _curX = this.hasAverage ? 48 : index % 2 === 0 ? 48 : 388
            const _curY = this.hasAverage ? 910 + index * 168 : 910 + Math.floor(index / 2) * 198
            const _imgPath = handlePath(`${imageOssPath}${cur.icon}`, 100)
            const _count = this.monthReportInfo[cur.valueKey] || 0
            const _chain = this.monthReportInfo[cur.chainKey] || 0
            const _marketRank = this.hasAverage ? this.monthReportInfo.sgMarketMonthReportsAverage.marketRank : ''
            const _average = this.hasAverage ? this.monthReportInfo.sgMarketMonthReportsAverage[cur.averageKey] : 0
            const _name = cur.name
            acc.push(
              ...this.getItemStyle({
                x: _curX,
                y: _curY,
                imgPath: _imgPath,
                count: _count,
                text: _name,
                chain: _chain,
                marketRank: _marketRank,
                average: _average
              })
            )
            return acc
          }, []),
          {
            type: 'text',
            text: '注：若发现合同、订单数据与线下统计不一致的，请先核实员工是否如实且准确录入系统。',
            css: {
              width: '600rpx',
              fontSize: '22rpx',
              lineHeight: '26rpx',
              color: '#666',
              top: this.hasAverage ? '1750rpx' : '1503rpx',
              left: '76rpx'
            }
          },
          {
            id: 'rect_3',
            type: 'rect',
            css: {
              width: '700rpx',
              height: this.hasAverage ? '960rpx' : '715rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: this.hasAverage ? 1634 + 244 + 'rpx' : 1634 + 'rpx',
              left: '24rpx'
            }
          },
          {
            id: 'rect_4',
            type: 'rect',
            css: {
              width: '230rpx',
              height: '68rpx',
              color: '#FF9D45',
              borderRadius: '0 0 22rpx 22rpx',
              top: this.hasAverage ? 1634 + 244 + 'rpx' : 1634 + 'rpx',
              left: '260rpx'
            }
          },
          {
            type: 'text',
            text: '活动数据',
            css: {
              fontWeight: 'bold',
              width: '230rpx',
              textAlign: 'center',
              fontSize: '32rpx',
              color: '#ffffff',
              top: this.hasAverage ? 1644 + 244 + 'rpx' : 1644 + 'rpx',
              left: '260rpx'
            }
          },
          ...this.monthData2.reduce((acc, cur, index) => {
            const _curX = this.hasAverage ? 48 : index % 2 === 0 ? 48 : 388
            const _curY = this.hasAverage ? 1754 + 244 + index * 168 : 1764 + Math.floor(index / 2) * 198
            const _imgPath = handlePath(`${imageOssPath}${cur.icon}`, 100)
            const _count = this.monthReportInfo[cur.valueKey] || 0
            const _chain = this.monthReportInfo[cur.chainKey] || 0
            const _marketRank = this.hasAverage ? this.monthReportInfo.sgMarketMonthReportsAverage.marketRank : ''
            const _average = this.hasAverage ? this.monthReportInfo.sgMarketMonthReportsAverage[cur.averageKey] : 0
            const _name = cur.name
            acc.push(
              ...this.getItemStyle({
                x: _curX,
                y: _curY,
                imgPath: _imgPath,
                count: _count,
                text: _name,
                chain: _chain,
                marketRank: _marketRank,
                average: _average
              })
            )
            return acc
          }, []),
          ...this.getTitleStyle((750 - 328) / 2, this.hasAverage ? 2398 + 244 + 245 : 2398, '使用情况一览'),
          {
            id: 'rect_5',
            type: 'rect',
            css: {
              width: '700rpx',
              height: '413rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: this.hasAverage ? 2478 + 244 + 245 + 'rpx' : 2478 + 'rpx',
              left: '24rpx'
            }
          },
          {
            id: 'rect_6',
            type: 'rect',
            css: {
              width: '656rpx',
              height: '366rpx',
              color: '#F8FDFF',
              borderRadius: '18rpx',
              top: this.hasAverage ? 2502 + 244 + 245 + 'rpx' : 2502 + 'rpx',
              left: '48rpx'
            }
          },
          {
            type: 'image',
            url: handlePath(`${imageOssPath}/shiyong.png`, 100),
            css: {
              width: '80rpx',
              height: '80rpx',
              left: 72 + 'rpx',
              top: this.hasAverage ? 2528 + 244 + 245 + 'rpx' : 2528 + 'rpx'
            }
          },
          {
            type: 'text',
            text: '本月超级导购使用人数',
            css: {
              fontWeight: 500,
              fontSize: '30rpx',
              color: '#333',
              left: 172 + 'rpx',
              top: this.hasAverage ? 2544 + 244 + 245 + 'rpx' : 2544 + 'rpx'
            }
          },
          {
            type: 'text',
            text: `${this.monthReportInfo['loginUserCount'] || 0}`,
            css: {
              width: '160rpx',
              textAlign: 'right',
              fontWeight: 'bold',
              fontSize: '36rpx',
              color: '#4481FB',
              left: 520 + 'rpx',
              top: this.hasAverage ? 2528 + 244 + 245 + 'rpx' : 2532 + 'rpx'
            }
          },
          ...this.getChainStyle(
            554 - String(Math.abs(this.monthReportInfo['loginUserCountChain'])).length * 12,
            this.hasAverage ? 2532 + 38 + 244 + 245 : 2532 + 38,
            this.monthReportInfo['loginUserCountChain'],
            false
          ),
          {
            type: 'image',
            url: handlePath(`${imageOssPath}/fenxiang.png`, 100),
            css: {
              width: '80rpx',
              height: '80rpx',
              left: 72 + 'rpx',
              top: this.hasAverage ? 2633 + 244 + 245 + 'rpx' : 2633 + 'rpx'
            }
          },
          {
            type: 'text',
            text: '本月超级导购分享人数',
            css: {
              fontWeight: 'bold',
              fontSize: '30rpx',
              color: '#333',
              left: 172 + 'rpx',
              top: this.hasAverage ? 2648 + 244 + 245 + 'rpx' : 2648 + 'rpx'
            }
          },
          {
            type: 'text',
            text: `${this.monthReportInfo['shareUserCount'] || 0}`,
            css: {
              width: '160rpx',
              textAlign: 'right',
              fontWeight: 'bold',
              fontSize: '36rpx',
              color: '#4481FB',
              left: 520 + 'rpx',
              top: this.hasAverage ? 2644 + 244 + 245 + 'rpx' : 2648 + 'rpx'
            }
          },
          ...this.getChainStyle(
            554 - String(Math.abs(this.monthReportInfo['shareUserCountChain'])).length * 12,
            this.hasAverage ? 2648 + 38 + 244 + 245 : 2648 + 38,
            this.monthReportInfo['shareUserCountChain'],
            false
          ),
          {
            type: 'image',
            url: handlePath(`${imageOssPath}/zuiwan.png`, 100),
            css: {
              width: '80rpx',
              height: '80rpx',
              left: 72 + 'rpx',
              top: this.hasAverage ? 2743 + 244 + 245 + 'rpx' : 2743 + 'rpx'
            }
          },
          {
            type: 'text',
            text: '本月工作最晚人员',
            css: {
              fontWeight: 'bold',
              fontSize: '30rpx',
              color: '#333',
              left: 172 + 'rpx',
              top: this.hasAverage ? 2738 + 233 + 245 + 'rpx' : 2738 + 'rpx'
            }
          },
          {
            type: 'text',
            text: `${this.monthReportInfo['loginLastUserName'] || '---'}`,
            css: {
              width: '160rpx',
              textAlign: 'right',
              fontWeight: 'bold',
              fontSize: '30rpx',
              color: '#4481FB',
              left: 520 + 'rpx',
              top: this.hasAverage ? 2738 + 244 + 245 + 'rpx' : 2738 + 'rpx'
            }
          },
          {
            type: 'text',
            text: '本月最晚工作时间',
            css: {
              fontWeight: 400,
              fontSize: '24rpx',
              color: '#666',
              left: 172 + 'rpx',
              top: this.hasAverage ? 2792 + 244 + 245 + 'rpx' : 2792 + 'rpx'
            }
          },
          {
            type: 'text',
            text: `${
              this.monthReportInfo['loginLastDt'] ? formatDate(this.monthReportInfo['loginLastDt'], 'yyyy-MM-dd HH:mm') : '0000-00-00 00:00'
            }`,
            css: {
              width: '260rpx',
              textAlign: 'right',
              fontWeight: 400,
              fontSize: '24rpx',
              color: '#666',
              left: 426 + 'rpx',
              top: this.hasAverage ? 2792 + 244 + 245 + 'rpx' : 2792 + 'rpx'
            }
          },
          {
            type: 'image',
            url: handlePath(`${imageOssPath}/qrcode.jpg`, 800),
            css: {
              width: '100%',
              left: 0,
              top: this.hasAverage ? 2888 + 244 + 245 + 'rpx' : 2888 + 'rpx'
            }
          }
        ]
      }
    },
    // 获取title模块样式
    getTitleStyle(x, y, title) {
      return [
        {
          id: 'image_2',
          type: 'image',
          url: `${imageOssPath}/title-bg.png`,
          css: {
            width: '328rpx',
            height: '56rpx',
            top: y + 'rpx',
            left: x + 'rpx'
          }
        },
        {
          type: 'text',
          text: title,
          css: {
            fontWeight: 400,
            width: '328rpx',
            textAlign: 'center',
            fontSize: '33rpx',
            color: '#ffffff',
            top: y + 5 + 'rpx',
            left: x + 'rpx'
          }
        }
      ]
    },
    // 获取数据Item模块样式
    getItemStyle({ x, y, imgPath, count, text, chain, marketRank, average }) {
      let _count = count
      let _fontSize = this.handleTextStyle(_count)
      if (text.includes('金额')) {
        _count = this.handleCountUnit(_count)
        _fontSize = this.handleTextStyle(this.handleCountUnit(_count))
      }
      const _average = this.handleCountUnit(average)
      return this.hasAverage
        ? [
            {
              type: 'rect',
              css: {
                width: '654rpx',
                height: '144rpx',
                color: '#e8f6fd',
                borderRadius: '18rpx',
                left: x + 'rpx',
                top: y + 'rpx'
              }
            },
            {
              type: 'image',
              url: imgPath,
              css: {
                width: '80rpx',
                height: '80rpx',
                left: x + 24 + 'rpx',
                top: y + 26 + 'rpx'
              }
            },
            {
              type: 'text',
              text: text,
              css: {
                fontSize: '26rpx',
                color: '#020202',
                left: x + 24 + 80 + 24 + 'rpx',
                top: y + 30 + 'rpx'
              }
            },
            {
              type: 'text',
              text: `${_count}`,
              css: {
                fontWeight: 'bold',
                fontSize: '32rpx',
                color: '#4481FB',
                left: x + 24 + 80 + 24 + 'rpx',
                top: y + 30 + 26 + 16 + 'rpx'
              }
            },
            ...this.getChainStyle(x + 24 + 80 + 24 + 26 * 3 + 103, y + 30, chain, this.hasAverage),
            {
              type: 'text',
              text: `${marketRank}市场均值`,
              css: {
                fontSize: '26rpx',
                color: '#020202',
                right: 86 + 'rpx',
                top: y + 30 + 'rpx'
              }
            },
            {
              type: 'text',
              text: `${_average}`,
              css: {
                width: '150rpx',
                fontWeight: 'bold',
                fontSize: '32rpx',
                color: '#FF9D45',
                textAlign: 'center',
                right: 86 + 'rpx',
                top: y + 30 + 26 + 16 + 'rpx'
              }
            }
          ]
        : [
            {
              type: 'rect',
              css: {
                width: '315rpx',
                height: '174rpx',
                color: '#e8f6fd',
                borderRadius: '18rpx',
                left: x + 'rpx',
                top: y + 'rpx'
              }
            },
            {
              type: 'image',
              url: imgPath,
              css: {
                width: '80rpx',
                height: '80rpx',
                left: x + 24 + 'rpx',
                top: y + 24 + 'rpx'
              }
            },
            {
              type: 'text',
              text: text,
              css: {
                fontSize: '26rpx',
                color: '#020202',
                left: x + 24 + 80 + 24 + 'rpx',
                top: y + 20 + 'rpx'
              }
            },
            {
              type: 'text',
              text: `${_count}`,
              css: {
                fontWeight: 'bold',
                fontSize: _fontSize + 'rpx',
                color: '#4481FB',
                left: x + 24 + 80 + 24 + 'rpx',
                top: y + 20 + 24 + 24 + 'rpx'
              }
            },
            ...this.getChainStyle(x + 24 + 80 + 24, y + 20 + 24 + 24 + 24 + 24, chain, this.hasAverage)
          ]
    },
    getChainStyle(x, y, chain, newLine) {
      const _chain = `${Math.abs(chain)}${chain === 0 ? '' : '%'}`
      const result = [
        {
          type: 'text',
          text: '月环比',
          css: {
            fontSize: '26rpx',
            color: '#333333',
            left: x + 'rpx',
            top: y + 'rpx'
          }
        },
        {
          type: 'text',
          text: _chain,
          css: {
            fontSize: newLine ? '26rpx' : '24rpx',
            color: chain > 0 ? '#f10000' : chain < 0 ? '#15d35c' : '#333333',
            left: newLine ? x + 'rpx' : x + 78 + 5 + 'rpx',
            top: newLine ? y + 26 + 16 + 'rpx' : y + 'rpx'
          }
        }
      ]
      if (chain !== 0) {
        result.push({
          type: 'image',
          url: handlePath(`${imageOssPath}/${chain > 0 ? 'chain-up.png' : 'chain-down.png'}`, 100),
          css: {
            width: '16rpx',
            height: '20rpx',
            left: newLine ? x + _chain.length * 13 + 20 + 'rpx' : x + 78 + 5 + _chain.length * 12 + 20 + 'rpx',
            top: newLine ? y + 4 + 26 + 16 + 'rpx' : y + 4 + 'rpx'
          }
        })
      }
      return result
    },
    // 绘制结束生成URL成功
    handleImgOk(data) {
      this.confirmSavePoster(data.path)
      this.painterConfig.palette = null
    },
    // 绘制结束生成URL失败
    handleImgErr() {
      this.$Toast('海报生成失败')
    },
    // 绘制结束
    handleDidShow() {
      this.$hideLoading()
    },
    // 保存到相册
    async confirmSavePoster(posterUrl) {
      this.$showLoading('正在保存图片')
      const { status } = await this.handleDownloadFile(posterUrl)
      this.$hideLoading()
      if (!status) {
        return
      }
      Toast('已保存到相册')
    },
    // 下载图片
    async handleDownloadFile(url) {
      return new Promise(async (resolve) => {
        const saveFile = () => {
          uni.saveImageToPhotosAlbum({
            filePath: url,
            success: () => {
              resolve({ status: true })
            },
            fail: (err) => {
              btnCollector('sale-tool-yearly-report-error', { error: err, type: 'saveImageToPhotosAlbum' })
              if (err?.errMsg.includes('fail auth deny')) {
                settingModal()
              } else if (err?.errMsg.includes('fail cancel')) {
                Toast('已取消保存')
              } else {
                Toast(err?.errMsg || 'saveImageToPhotosAlbum: 操作异常')
              }
              resolve({ status: false })
            }
          })
        }

        // 无授权提醒
        const settingModal = () => {
          uni.showModal({
            title: '提示',
            content: '检测到您没有打开相册保存权限，请打开权限后重新操作下载！',
            cancelText: '拒绝授权',
            cancelColor: '#666',
            confirmText: '去授权',
            confirmColor: '#4367FF',
            success: (res) => {
              if (res.confirm) {
                uni.openSetting({
                  success() {}
                })
              } else if (res.cancel) {
                Toast('已取消授权')
              }
            }
          })
        }

        // 获取用户已授权设置
        const setting = await getSetting()
        // 获取相册授权设置: undefined[未初始化]、true[已授权]、false[已拒绝授权]
        const writePhotosAlbum = setting?.['scope.writePhotosAlbum']
        // 已授权 or 未初始化，先执行[saveImageToPhotosAlbum,saveVideoToPhotosAlbum]，微信自动询问用户权限
        if (writePhotosAlbum || writePhotosAlbum === undefined) {
          saveFile()
        } else {
          settingModal()
        }
      })
    },
    toAccountPage() {
      this.$jumpTo({
        type: 'redirectTo',
        name: 'my-account',
        params: {
          url: encodeURIComponent(
            `/pages-business/month-report/detail?year=${this.params.year}&month=${this.params.month}&orgNo=${this.queryOrgNo}`
          )
        }
      })
    },
    async initPage() {
      const positionsTyes = (this.userInfo?.positionList || []).map((e) => e.type)
      const positionIncludes = ['sysmanager', 'ZhiYiJiLiRen', 'LaoBan']
      const positionVerify = !!positionsTyes.filter((item) => positionIncludes.includes(item)).length
      // 岗位为管理员、职业经理人、老板 & 已付费
      if (positionVerify && !this.chargingFnDisabled) {
        this.$showLoading('正在获取数据..')
        await this.getDetail()
        this.$hideLoading()
      } else if (this.chargingFnDisabled) {
        this.$jumpTo({ name: 'charging-index', replace: true })
      } else {
        Modal({
          title: '温馨提示',
          content: `您没有权限查看该内容，是否切换指定岗位（系统管理员、老板、职业经理人）查看？`,
          confirm: () => {
            this.toAccountPage()
          },
          cancel: () => {
            switchTab('home')
          }
        })
      }
    }
  },
  async onLoad({ year, month, orgNo }) {
    if (!year || !month) {
      return
    }
    this.$showLoading('正在获取数据..')
    this.queryOrgNo = orgNo
    this.params.year = year
    this.params.month = month.length === 1 ? `0${month}` : month
    await waitForUserInfo()
    await this.$store.dispatch('getChargingRole')
    this.$hideLoading()
    const _orgNo = this?.userInfo?.orgNo || ''
    const orgVerify = orgNo && _orgNo && _orgNo.toLocaleUpperCase() === orgNo.toLocaleUpperCase()

    // 商场编码一致
    if (orgVerify) {
      this.initPage()
    } else {
      Modal({
        title: '温馨提示',
        content: `您当前登录的账号非${orgNo}商场的指定岗位账号（系统管理员、老板、职业经理人），是否切换账号查看数据？`,
        confirm: () => {
          this.toAccountPage()
        },
        cancel: () => {
          switchTab('home')
        }
      })
    }
  }
}
</script>
<style>
page {
  background-color: #bdd5f8;
}
</style>
<style lang="scss" scoped>
.month-report-detail {
  .title-content {
    position: relative;
    width: 328rpx;
    height: 56rpx;
    margin: auto;
    .title-logo {
      position: absolute;
    }
    .title {
      font-weight: 400;
      text-align: center;
      color: #ffffff;
      line-height: 56rpx;
      position: relative;
    }
  }
  .head-title {
    position: absolute;
    top: 370px;
    left: 0;
    right: 0;
    z-index: 1;
  }
  .detail-group-one {
    border-radius: 18rpx;
    background: #ffffff;
    position: relative;
    padding-top: 105rpx;
    .detail-group-title {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 230rpx;
      height: 68rpx;
      line-height: 68rpx;
      border-radius: 0 0 22rpx 22rpx;
      background: #ff9d45;
      font-weight: 600;
      font-size: 32rpx;
      text-align: center;
      color: #ffffff;
    }
    .detail-group-content {
      .tips {
        padding: 0 24rpx 24rpx;
        font-weight: 400;
        font-size: 22rpx;
        color: #666666;
      }
      .detail-group-data {
        .detail-group-item {
          width: calc((100% - 24rpx) / 2);
        }
      }
    }
  }
  .detail-group-two {
    border-radius: 18rpx;
    background: #ffffff;
    position: relative;
    padding: 24rpx;
    .detail-group-two-content {
      padding: 24rpx;
      background: linear-gradient(0deg, #f8fdff, #e8f6fd);
      border-radius: 18rpx;
      .detail-group-two-item {
        .m-t-14 {
          margin-top: 14rpx;
        }
        .m-l-22 {
          margin-left: 22rpx;
        }
        .title {
          font-weight: 500;
          font-size: 26rpx;
          color: #333333;
          line-height: 1;
        }
        .count {
          font-weight: 700;
          font-size: 36rpx;
          color: #4481fb;
          line-height: 1;
        }
        .sub-title {
          font-weight: 400;
          font-size: 24rpx;
          color: #666666;
        }
      }
    }
  }
  .chain-up {
    color: #f10000;
  }
  .chain-down {
    color: #15d35c;
  }
  .footer-content {
    padding: 40rpx 30rpx;
    background: #ffffff;
    .share-btn {
      background: #4481fb;
      font-weight: 400;
      font-size: 36rpx;
      text-align: center;
      color: #ffffff;
      line-height: 1;
      border-radius: 99rpx;
      padding: 30rpx 0;
    }
  }
}
</style>
