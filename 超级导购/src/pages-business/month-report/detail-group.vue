<template>
  <view class="month-report-detail">
    <sl-navbar :showSearchBtn="false" :transparentBg="true" type="dark" :placeholder="false"></sl-navbar>
    <view id="reportDataContent">
      <view class="op-relative">
        <view class="detail-group-title1">{{ yearMonth }}</view>
        <view class="detail-group-title2">
          <text class="detail-group-title2-text">({{ monthReportInfo.title || '' }})</text>
          <u-icon
            name="question-circle"
            color="#ff7637"
            size="36rpx"
            @click="handleShowTitleDescription"
            v-if="monthReportInfo.titleDescription"
          ></u-icon>
        </view>
        <sl-image-custom
          width="100%"
          mode="widthFix"
          :showError="false"
          :showLoading="false"
          :lazyLoad="false"
          bgColor="none"
          :src="handlePath(`${imageOssPath}/detail-bg-group.jpg`, 800)"
        ></sl-image-custom>
      </view>
      <view class="op-p-x-lg">
        <view class="detail-group-one op-p-lg">
          <view class="detail-group-title">商场经营数据</view>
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
          </view>
        </view>
        <view
          class="detail-group-one op-p-lg"
          v-if="monthReportInfo && monthReportInfo.customerCountRanking && monthReportInfo.customerCountRanking.length"
        >
          <TableItem :config="monthTableObj1" :ranking="monthReportInfo.customerCountRanking"></TableItem>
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
        <view
          class="detail-group-one op-p-lg"
          v-if="monthReportInfo && monthReportInfo.browseCountRanking && monthReportInfo.browseCountRanking.length"
        >
          <TableItem :config="monthTableObj2" :ranking="monthReportInfo.browseCountRanking"></TableItem>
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
        <view
          class="detail-group-one op-p-lg"
          v-if="monthReportInfo && monthReportInfo.loginUserCountRanking && monthReportInfo.loginUserCountRanking.length"
        >
          <TableItem :config="monthTableObj3" :ranking="monthReportInfo.loginUserCountRanking"></TableItem>
        </view>
        <view
          class="detail-group-one op-p-lg"
          v-if="monthReportInfo && monthReportInfo.localCaseCountRanking && monthReportInfo.localCaseCountRanking.length"
        >
          <TableItem :config="monthTableObj4" :ranking="monthReportInfo.localCaseCountRanking"></TableItem>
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
import { handlePath, formatDate, btnCollector } from '@/utils/tools'
import { getSetting, getBoundingClientRect, getImageInfo } from '@/utils/uniapi'
import { Modal, Toast } from '@/utils/dialog'
import env from '@/utils/env'
import { handleCountUnit, handleTextStyle } from './components/index.js'
import GroupItem from './components/GroupItem.vue'
import TableItem from './components/TableItem.vue'

import KuPainter from '@/root-components/ku-painter'

const imageOssPath = `${env.ossProUrl}/MTDS/sale-tool-frontend/images/month-report/detail`
export default {
  components: { KuPainter, GroupItem, TableItem },
  data() {
    return {
      imageOssPath,
      formatDate,
      yearMonth: '',
      params: {
        dateMonth: '',
        userId: ''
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
        }
      ],
      monthTableObj1: {
        title: '商场客户数排名前',
        ranking: 10,
        head: ['排名', '商场名称', '市场级别', '经销部', '客户数']
      },
      monthTableObj2: {
        title: '商场活动曝光排名前',
        ranking: 10,
        head: ['排名', '商场名称', '市场级别', '经销部', '活动曝光数']
      },
      monthTableObj3: {
        title: '商场使用人数占比排名前',
        ranking: 10,
        head: ['排名', '商场名称', '市场级别', '经销部', '使用占比']
      },
      monthTableObj4: {
        title: '商场上传本地案例排名前',
        ranking: 10,
        head: ['排名', '商场名称', '市场级别', '经销部', '本地案例数']
      },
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
    handleShowTitleDescription() {
      Modal({
        content: this.monthReportInfo.titleDescription,
        showCancel: false,
        confirmText: '关闭'
      })
    },
    async getBelongLineFn() {
      return new Promise(async (resolve, reject) => {
        this.loading = true
        const { status, data } = await this.$http('user/getBelongLine', { accountId: this.userInfo.id, shopCheck: false })
        this.loading = false
        if (!status || !data) {
          return reject(false)
        }
        resolve(data)
      })
    },
    async getManageLineListByRegexpAccountId() {
      return new Promise(async (resolve, reject) => {
        this.loading = true
        const { status, data } = await this.$http('user/selectManageLineListByRegexpAccountId', {
          regexpAccountId: this.userInfo.id,
          includeDel: false
        })
        this.loading = false
        if (!status || !data) {
          return reject(false)
        }
        resolve(data)
      })
    },
    async getDetail() {
      this.loading = true
      const { status, data } = await this.$http('business/getGroupCurrentMonthReport', this.params)
      this.loading = false
      if (!status || !data) {
        return false
      }
      this.monthReportInfo = data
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
      const _height = 7500

      const bgImgPath = handlePath(`${imageOssPath}/detail-bg-group.jpg`, 800)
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
          {
            type: 'text',
            text: this.yearMonth,
            css: {
              width: '100%',
              top: '106rpx',
              textAlign: 'center',
              color: '#ff7637',
              fontSize: '58rpx',
              fontWeight: 600
            }
          },
          {
            type: 'text',
            text: this.monthReportInfo.title,
            css: {
              width: '100%',
              top: '260rpx',
              textAlign: 'center',
              fontSize: '38rpx',
              color: '#4481fb'
            }
          },
          {
            type: 'rect',
            css: {
              width: '700rpx',
              height: '520rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: '790rpx',
              left: '25rpx'
            }
          },
          {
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
            text: '商场经营数据',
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
            type: 'rect',
            css: {
              width: '700rpx',
              height: '1300rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: '1330rpx',
              left: '25rpx'
            }
          },
          {
            type: 'rect',
            css: {
              width: '290rpx',
              height: '68rpx',
              color: '#FF9D45',
              borderRadius: '0 0 22rpx 22rpx',
              top: '1330rpx',
              left: '230rpx'
            }
          },
          {
            type: 'text',
            text: '商场客户数排名前3',
            css: {
              fontWeight: 'bold',
              width: '290rpx',
              textAlign: 'center',
              fontSize: '32rpx',
              color: '#ffffff',
              top: '1340rpx',
              left: '230rpx'
            }
          },
          ...this.getTableStyle(1420, this.monthTableObj1.head, this.monthReportInfo.customerCountRanking),
          {
            type: 'rect',
            css: {
              width: '700rpx',
              height: '486rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: '2650rpx',
              left: '24rpx'
            }
          },
          {
            type: 'rect',
            css: {
              width: '230rpx',
              height: '68rpx',
              color: '#FF9D45',
              borderRadius: '0 0 22rpx 22rpx',
              top: '2650rpx',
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
              top: '2660rpx',
              left: '260rpx'
            }
          },
          ...this.monthData2.reduce((acc, cur, index) => {
            const _curX = index % 2 === 0 ? 48 : 388
            const _curY = 2740 + Math.floor(index / 2) * 198
            const _imgPath = handlePath(`${imageOssPath}${cur.icon}`, 100)
            const _count = this.monthReportInfo[cur.valueKey] || 0
            const _chain = this.monthReportInfo[cur.chainKey] || 0
            const _marketRank = ''
            const _average = 0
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
            type: 'rect',
            css: {
              width: '700rpx',
              height: '1300rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: '3160rpx',
              left: '25rpx'
            }
          },
          {
            type: 'rect',
            css: {
              width: '400rpx',
              height: '68rpx',
              color: '#FF9D45',
              borderRadius: '0 0 22rpx 22rpx',
              top: '3160rpx',
              left: '175rpx'
            }
          },
          {
            type: 'text',
            text: '商场活动曝光排名前3',
            css: {
              fontWeight: 'bold',
              width: '400rpx',
              textAlign: 'center',
              fontSize: '32rpx',
              color: '#ffffff',
              top: '3170rpx',
              left: '175rpx'
            }
          },
          ...this.getTableStyle(3250, this.monthTableObj2.head, this.monthReportInfo.browseCountRanking),
          ...this.getTitleStyle((750 - 328) / 2, 4500, '使用情况一览'),
          {
            type: 'rect',
            css: {
              width: '700rpx',
              height: '1300rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: '4580rpx',
              left: '25rpx'
            }
          },
          {
            type: 'rect',
            css: {
              width: '400rpx',
              height: '68rpx',
              color: '#FF9D45',
              borderRadius: '0 0 22rpx 22rpx',
              top: '4580rpx',
              left: '175rpx'
            }
          },
          {
            type: 'text',
            text: '商场使用人数占比排名前3',
            css: {
              fontWeight: 'bold',
              width: '400rpx',
              textAlign: 'center',
              fontSize: '32rpx',
              color: '#ffffff',
              top: '4590rpx',
              left: '175rpx'
            }
          },
          ...this.getTableStyle(4670, this.monthTableObj3.head, this.monthReportInfo.loginUserCountRanking),
          {
            type: 'rect',
            css: {
              width: '700rpx',
              height: '1300rpx',
              color: '#FFF',
              borderRadius: '18rpx',
              top: '5910rpx',
              left: '25rpx'
            }
          },
          {
            type: 'rect',
            css: {
              width: '500rpx',
              height: '68rpx',
              color: '#FF9D45',
              borderRadius: '0 0 22rpx 22rpx',
              top: '5910rpx',
              left: '125rpx'
            }
          },
          {
            type: 'text',
            text: '商场上传本地案例排名前3',
            css: {
              fontWeight: 'bold',
              width: '500rpx',
              textAlign: 'center',
              fontSize: '32rpx',
              color: '#ffffff',
              top: '5920rpx',
              left: '125rpx'
            }
          },
          ...this.getTableStyle(6000, this.monthTableObj4.head, this.monthReportInfo.localCaseCountRanking),
          {
            type: 'image',
            url: handlePath(`${imageOssPath}/qrcode.jpg`, 800),
            css: {
              width: '100%',
              left: 0,
              top: 7200 + 'rpx'
            }
          }
        ]
      }
    },
    // 获取表格块样式
    getTableStyle(top, config, data) {
      // top 是从ABC商场按钮开始计算的距离点，config是表头数据，data是表格数据
      const listObj = {
        A: [],
        B: [],
        C: []
      }
      data.forEach((item) => {
        listObj[item.orgType].push(item)
      })
      const getTab = (top, key) => {
        return [
          {
            type: 'rect',
            css: {
              width: '200rpx',
              height: '60rpx',
              color: '#4481fb',
              borderRadius: '50rpx',
              top: top + 'rpx',
              left: '276rpx'
            }
          },
          {
            type: 'text',
            text: `${key}级商场`,
            css: {
              width: '200rpx',
              textAlign: 'center',
              fontSize: '30rpx',
              color: '#ffffff',
              top: top + 10 + 'rpx',
              left: '276rpx'
            }
          },
          {
            type: 'rect',
            css: {
              width: '650rpx',
              height: '300rpx',
              color: '#fff',
              borderWidth: '1rpx',
              borderColor: '#e9ecf3',
              borderRadius: '16rpx',
              top: top + 80 + 'rpx',
              left: '50rpx'
            }
          },
          {
            type: 'rect',
            css: {
              width: '650rpx',
              height: '70rpx',
              color: '#e9ecf3',
              borderRadius: '16rpx 16rpx 0 0',
              top: top + 80 + 'rpx',
              left: '50rpx'
            }
          }
        ]
      }
      const getHeader = (top, head) => {
        const arr = []
        head.forEach((item, index) => {
          arr.push({
            type: 'text',
            text: item,
            css: {
              width: index ? '140rpx' : '90rpx',
              textAlign: 'center',
              fontSize: '26rpx',
              color: '#666',
              top: top + 96 + 'rpx',
              left: !index ? '50rpx' : index === 1 ? '140rpx' : +index * 140 + 'rpx'
            }
          })
        })
        return arr
      }
      const getBody = (top, list) => {
        let arr = []
        list.forEach((item, index) => {
          arr = [
            ...arr,
            {
              type: 'text',
              text: index + 1,
              css: {
                width: '90rpx',
                textAlign: 'center',
                fontSize: '24rpx',
                color: '#333',
                top: top + 150 + 16 + index * 70 + 'rpx',
                left: '50rpx'
              }
            },
            {
              type: 'text',
              text: item.orgName,
              css: {
                width: '140rpx',
                textAlign: 'center',
                fontSize: '24rpx',
                color: '#333',
                top: top + 150 + 16 + index * 70 + 'rpx',
                left: '140rpx'
              }
            },
            {
              type: 'text',
              text: item.marketRank,
              css: {
                width: '140rpx',
                textAlign: 'center',
                fontSize: '24rpx',
                color: '#333',
                top: top + 150 + 16 + index * 70 + 'rpx',
                left: '280rpx'
              }
            },
            {
              type: 'text',
              text: item.salesName,
              css: {
                width: '140rpx',
                textAlign: 'center',
                fontSize: '24rpx',
                color: '#333',
                top: top + 150 + 16 + index * 70 + 'rpx',
                left: '420rpx'
              }
            },
            {
              type: 'text',
              text: item.count || item.useProportion || '',
              css: {
                width: '140rpx',
                textAlign: 'center',
                fontSize: '24rpx',
                color: '#333',
                top: top + 150 + 16 + index * 70 + 'rpx',
                left: '560rpx'
              }
            }
          ]
        })
        return arr
      }
      return [
        ...getTab(top, 'A'),
        ...getHeader(top, config),
        ...getBody(
          top,
          listObj['A'].filter((item, index) => index < 3)
        ),
        ...getTab(top + 400, 'B'),
        ...getHeader(top + 400, config),
        ...getBody(
          top + 400,
          listObj['B'].filter((item, index) => index < 3)
        ),
        ...getTab(top + 800, 'C'),
        ...getHeader(top + 800, config),
        ...getBody(
          top + 800,
          listObj['C'].filter((item, index) => index < 3)
        )
      ]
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
    }
  },
  async onLoad({ year, month }) {
    if (!year || !month) {
      return
    }
    this.params.dateMonth = `${year}-${month.length === 1 ? `0${month}` : month}`
    this.params.userId = this.userInfo.id
    this.yearMonth = `${year}年${month.length === 1 ? `0${month}` : month}月`
    this.$showLoading('正在获取数据..')
    const belongLine = await this.getBelongLineFn()
    // 非营销线人员显示
    if (!belongLine?.length) {
      await this.getDetail()
    } else {
      // 营销线人员有管理线别才有权限
      const marketLine = await this.getManageLineListByRegexpAccountId()
      if (marketLine && marketLine?.length) {
        await this.getDetail()
      } else {
        this.$Toast('您的账号暂未配置uc数据权限', () => {
          this.$back()
        })
      }
    }
    this.$hideLoading()
  }
}
</script>
<style>
page {
  background-color: #b9d2f8;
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

  .detail-group-title1 {
    width: 100%;
    text-align: center;
    position: absolute;
    top: 106rpx;
    left: 0;
    z-index: 1;
    font-size: 40rpx;
    background-image: -webkit-linear-gradient(top, #ffdbac, #ff7637);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    font-size: 58rpx;
    font-weight: 600;
  }
  .detail-group-title2 {
    width: 100%;
    text-align: center;
    position: absolute;
    top: 260rpx;
    left: 0;
    z-index: 1;
    font-size: 36rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    .detail-group-title2-text {
      background-image: -webkit-linear-gradient(top, #4481fb, #4e6ac1);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      font-size: 38rpx;
      margin-right: 6rpx;
    }
  }
  .detail-group-one {
    border-radius: 18rpx;
    background: #ffffff;
    position: relative;
    padding-top: 105rpx;
    margin-top: 24rpx;
    .detail-group-title {
      position: absolute;
      top: 0;
      left: 50%;
      transform: translateX(-50%);
      min-width: 230rpx;
      height: 68rpx;
      line-height: 68rpx;
      padding: 0 24rpx;
      box-sizing: border-box;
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
      .detail-group-tabs {
        display: flex;
        align-items: center;
        justify-content: space-around;
        .detail-grou-tabs-tab {
          background: #e1e7f3;
          border-radius: 50rpx;
          padding: 12rpx 36rpx;
          color: #666;
        }
        .active {
          background: #4481fb;
          color: #fff;
        }
      }
      .detail-group-table {
        border: 1rpx solid #e9ecf3;
        border-radius: 16rpx;
        margin-top: 24rpx;
        .detail-group-table-header {
          background: #f2f6fd;
          display: flex;
          align-items: center;
          justify-content: space-around;
          padding: 16rpx 0;
          color: #666;
          font-size: 28rpx;
          border-bottom: 1rpx solid #e9ecf3;
          text-align: center;
          .th1 {
            width: 80rpx;
          }
          .th {
            flex: 1;
          }
        }
        .detail-group-table-body {
          color: #333;
          font-size: 24rpx;
          .tr {
            padding: 16rpx 0;
            display: flex;
            align-items: center;
            justify-content: space-around;
            text-align: center;
            border-bottom: 1rpx solid #e9ecf3;
            .td1 {
              width: 80rpx;
            }
            .td {
              flex: 1;
            }
          }
        }
        .detail-group-table-footer {
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 24rpx;
          padding: 16rpx;
          color: #4481fb;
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
