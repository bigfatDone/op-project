<template>
  <view class="pages__yearly-report-2024">
    <sl-navbar :showSearchBtn="false" :transparentBg="true" :placeholder="false" :customPageBar="false"></sl-navbar>
    <view
      class="scroll-fullpage"
      @touchstart="scrollTouchstart"
      @touchmove="scrollTouchmove"
      @touchend="scrollTouchend"
      :style="{ transform: 'translateY(-' + scrollindex * 100 + '%)', 'margin-top': margintop + 'px' }"
    >
      <view
        class="section"
        v-for="(item, index) in sectionConfig"
        :key="index"
        :class="{ active: scrollindex === index || maxScrollindex >= index }"
      >
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="item.bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view v-if="item.textList" :style="item.style">
          <text class="text-item fadein" v-for="(textItem, ti) in item.textList" :key="ti" :style="textItem.style">
            <text v-if="textItem.text">{{ textItem.text }}</text>
            <template v-if="textItem.detail">
              <text v-for="(tx, ti2) in textItem.detail" :key="ti2" :style="tx.style">{{ tx.text }}</text>
            </template>
          </text>
        </view>

        <view class="qrcode" v-if="item.qrcode">
          <sl-image-custom
            :lazyLoad="true"
            :showError="false"
            :showLoading="false"
            :src="item.qrcode"
            bgColor="transparent"
            width="100%"
            mode="widthFix"
          ></sl-image-custom>
        </view>
      </view>
    </view>

    <view class="up-tips op-flex-xy-center op-flex-column" v-if="scrollindex < sectionConfig.length - 1">
      <view class="up-icon animation-flash" style="animation-delay: 0.33s">
        <sl-icon name="icon-xiangyoujiantou1" color="#ffffff" size="14"></sl-icon>
      </view>
      <view class="up-icon animation-flash" style="animation-delay: 0.16s">
        <sl-icon name="icon-xiangyoujiantou1" color="#ffffff" size="14"></sl-icon>
      </view>
      <view class="up-icon animation-flash">
        <sl-icon name="icon-xiangyoujiantou1" color="#ffffff" size="14"></sl-icon>
      </view>
      <view class="up-text">滑动翻页</view>
    </view>

    <view class="save-btn" v-if="sectionConfig[scrollindex].saveBtn" @click.stop="scavPoster">
      <sl-image-custom
        :lazyLoad="true"
        :showError="false"
        :showLoading="false"
        :src="sectionConfig[scrollindex].saveBtn"
        bgColor="transparent"
        width="100%"
        mode="widthFix"
      ></sl-image-custom>
    </view>
    <view class="download-tv-app fadein" v-if="sectionConfig[scrollindex].tvapp" @click="downloadTvApp">
      <text>点击下载安装包</text>
    </view>
    <!--
    <u-popup :show="posterShow" ref="poster" mode="center" :safeAreaInsetBottom="false" bgColor="transparent" @close="posterShow = false">
      <view class="yearly-report-poster" :style="{ height: '75vh' }">
        <view :style="{ height: 'calc(100% - 120rpx)' }">
          <image :src="posterUrl" :style="{ height: '100%', borderRadius: '12rpx' }" mode="heightFix"></image>
        </view>
        <div class="btn-group">
          <div class="post-cancel-btn" @click="posterShow = false">取消</div>
          <div class="post-save-btn" @click="confirmSavePoster">保存到相册</div>
        </div>
      </view>
    </u-popup>
     -->
    <canvas
      type="2d"
      style="z-index: 688; position: absolute; left: -1000px"
      :style="{ width: posterWidthPx, height: posterHeightPx }"
      id="postCanvas"
    ></canvas>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import { waitForUserInfo, formatDate, btnCollector, objectToStyle } from '@/utils/tools'
import { getImageInfo, getSetting } from '@/utils/uniapi'
import { Toast } from '@/utils/dialog'
import env from '@/utils/env'
const prefix = `${env.ossCdnProUrl}/MTDS/sale-tool-frontend/images/yearly-report/2024`
const suffix = '?t=1'
const bg1 = `${prefix}/P1.jpg${suffix}`
const bg2 = `${prefix}/P2.jpg${suffix}`
const bg3 = `${prefix}/P3.jpg${suffix}`
const bg4 = `${prefix}/P4.jpg${suffix}`
const bg5 = `${prefix}/P5.jpg${suffix}`
const bg51 = `${prefix}/P5-1.jpg${suffix}`
const bg52 = `${prefix}/P5-2.jpg${suffix}`
const bg53 = `${prefix}/P5-3.jpg${suffix}`
const bg6 = `${prefix}/P6.jpg${suffix}`
const bg61 = `${prefix}/P6-1.jpg${suffix}`
const bg7 = `${prefix}/P7.jpg${suffix}`
const bg71 = `${prefix}/P7-1.jpg${suffix}`
const bg8 = `${prefix}/P8.jpg${suffix}`
const bg81 = `${prefix}/P8-1.jpg${suffix}`
const bg9 = `${prefix}/P9.jpg${suffix}`
const bg91 = `${prefix}/P9-1.jpg${suffix}`
const bg10 = `${prefix}/P10.jpg${suffix}`
const bg11 = `${prefix}/P11.jpg${suffix}`
const saveBtn = `${prefix}/save.png${suffix}`
// const qrcode = ''
const qrcode = `${prefix}/qrcode.png${suffix}`
export default {
  data() {
    return {
      yearlyReportData: {},
      // 当前页面的索引值
      scrollindex: 0,
      maxScrollindex: 0,

      // 开始的位置x
      starty: 0,
      // 结束的位置y
      endy: 0,
      // 触发翻页的临界值
      critical: 100,
      // 滑动下拉距离
      margintop: 0,
      canvasShow: false,
      posterShow: false,
      posterUrl: '',
      // 画布高度，单位px
      posterHeight: 0,
      // 画布宽度，单位px
      posterWidth: 0,
      posterLoading: false
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    posterWidthPx() {
      return this.posterWidth + 'px'
    },
    posterHeightPx() {
      return this.posterHeight + 'px'
    },
    // 每一页的背景图和保存按钮等信息
    sectionConfig() {
      return [
        // 1. 首页
        { bgImg: bg1 },
        ...this.accountInfo,
        // 5. 获取潜客数量
        this.qiankeInfo,
        // 6. 帮助客户参加国补
        this.guobuInfo,
        // 7. 上传本地案例
        this.caseInfo,
        // 8. 分享素材
        this.shareInfo,
        // 9. 参与优惠宝活动
        this.activityInfo,
        // 10. 超级导购大屏
        {
          bgImg: bg10,
          saveBtn,
          qrcode,
          tvapp: true,
          style: objectToStyle({ fontSize: '28rpx', color: '#ffffff' }),
          textList: [
            {
              text: '超级导购大屏',
              style: objectToStyle({ top: '186rpx', fontSize: '48rpx', fontWeight: 'bold' })
            },
            {
              text: '2024年8月29日上线',
              style: objectToStyle({ top: '267rpx', fontSize: '32rpx', animationDelay: '0.6s' })
            },
            {
              text: '展厅接待新武器，大屏营销更霸气，',
              style: objectToStyle({ top: '342rpx', fontWeight: 'bold', animationDelay: '1.2s' })
            },
            {
              text: '客户体验更舒适。',
              style: objectToStyle({ top: '390rpx', fontWeight: 'bold', animationDelay: '1.2s' })
            },
            {
              text: '你也快来试试吧~',
              style: objectToStyle({ top: '470rpx', animationDelay: '1.8s' })
            }
          ]
        },
        // 11. 总结
        this.totalInfo
      ]
    },
    accountInfo() {
      return this.yearlyReportData.exist
        ? [
            // 2. 系统使用天数
            {
              bgImg: bg2,
              saveBtn,
              qrcode,
              style: objectToStyle({ fontSize: '28rpx', color: '#ffffff' }),
              textList: [
                {
                  text: 'Hi~',
                  style: objectToStyle({ top: '351rpx', fontSize: '48rpx' }),
                  detail: [{ text: this.userInfo.name || '游客', style: objectToStyle({ fontSize: '72rpx' }) }]
                },
                {
                  style: objectToStyle({ top: '475rpx', animationDelay: '0.6s' }),
                  detail: [
                    {
                      text: this.yearlyReportData.sdate ? formatDate(this.yearlyReportData.sdate, 'yyyy') : '2023',
                      style: objectToStyle({ fontSize: '36rpx' })
                    },
                    { text: '年' },
                    {
                      text: this.yearlyReportData.sdate ? formatDate(this.yearlyReportData.sdate, 'MM') : '03',
                      style: objectToStyle({ fontSize: '36rpx' })
                    },
                    { text: '月' },
                    {
                      text: this.yearlyReportData.sdate ? formatDate(this.yearlyReportData.sdate, 'dd') : '01',
                      style: objectToStyle({ fontSize: '36rpx' })
                    },
                    { text: '日，我们第一次相遇，' }
                  ]
                },
                {
                  style: objectToStyle({ top: '535rpx', animationDelay: '0.6s' }),
                  detail: [
                    { text: '距离与您初次见面已经过去了' },
                    {
                      text: this.yearlyReportData.usedDate || '0',
                      style: objectToStyle({ fontSize: '36rpx' })
                    },
                    { text: '天。' }
                  ]
                },
                {
                  style: objectToStyle({ top: '625rpx', animationDelay: '1.2s' }),
                  text: '商海沉浮，有幸与您一起扬帆起航，并肩作战'
                }
              ]
            },
            // 3. 使用功能模块
            {
              bgImg: bg3,
              saveBtn,
              qrcode,
              style: objectToStyle({ fontSize: '32rpx', color: '#ffffff' }),
              textList: [
                {
                  style: objectToStyle({ top: '230rpx' }),
                  text: '今年你使用了',
                  detail: [
                    {
                      text: this.yearlyReportData.moduleCount || '0',
                      style: objectToStyle({ fontSize: '48rpx', color: '#F56215' })
                    },
                    { text: '个功能模块，' }
                  ]
                },
                {
                  style: objectToStyle({ top: '290rpx', animationDelay: '0.6s' }),
                  text: '使用最多的功能是',
                  detail: [
                    {
                      text: this.yearlyReportData.usedMostModuleName || '超级导购',
                      style: objectToStyle({ fontSize: '48rpx', color: '#F56215' })
                    }
                  ]
                },
                { text: '这些功能因你而变得更有价值~', style: objectToStyle({ fontSize: '36rpx', top: '389rpx', animationDelay: '1.2s' }) }
              ]
            },
            // 4. 最晚打开系统
            {
              bgImg: bg4,
              saveBtn,
              qrcode,
              style: objectToStyle({ fontSize: '32rpx', color: '#ffffff' }),
              textList: [
                {
                  style: objectToStyle({ top: '230rpx' }),
                  detail: [
                    {
                      text: this.yearlyReportData.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'MM') : '06',
                      style: objectToStyle({ fontSize: '48rpx', color: '#F56215' })
                    },
                    { text: '月' },
                    {
                      text: this.yearlyReportData.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'dd') : '01',
                      style: objectToStyle({ fontSize: '48rpx', color: '#F56215' })
                    },
                    { text: '号是个难忘的日子，' }
                  ]
                },
                {
                  style: objectToStyle({ top: '290rpx', animationDelay: '0.6s' }),
                  detail: [
                    {
                      text: this.yearlyReportData.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'HH') : '12',
                      style: objectToStyle({ fontSize: '48rpx', color: '#F56215' })
                    },
                    { text: '点' },
                    {
                      text: this.yearlyReportData.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'mm') : '30',
                      style: objectToStyle({ fontSize: '48rpx', color: '#F56215' })
                    },
                    { text: '分还在使用超级导购，' }
                  ]
                },
                { text: '你努力工作的样子，真的很酷！', style: objectToStyle({ fontSize: '36rpx', top: '389rpx', animationDelay: '1.2s' }) }
              ]
            }
          ]
        : [
            {
              bgImg: bg2,
              saveBtn,
              qrcode,
              style: objectToStyle({ fontSize: '28rpx', color: '#ffffff' }),
              textList: [
                {
                  text: 'Hi~',
                  style: objectToStyle({ top: '351rpx', fontSize: '48rpx' }),
                  detail: [{ text: this.userInfo.name || '游客', style: objectToStyle({ fontSize: '72rpx' }) }]
                },
                {
                  style: objectToStyle({ top: '475rpx', animationDelay: '0.6s' }),
                  detail: [
                    {
                      text: '2024年',
                      style: objectToStyle({ fontSize: '36rpx' })
                    },
                    { text: '我们虽擦肩而过。' }
                  ]
                },
                {
                  style: objectToStyle({ top: '535rpx', animationDelay: '0.6s' }),
                  detail: [
                    {
                      text: '2025年',
                      style: objectToStyle({ fontSize: '36rpx' })
                    },
                    { text: '我们将并肩而行。' }
                  ]
                },
                {
                  style: objectToStyle({ top: '625rpx', animationDelay: '1.2s' }),
                  text: '风里雨里，我们一直都在。'
                }
              ]
            }
          ]
    },
    // 5. 获取潜客数量
    // 根据获取潜客数量，返回对应信息
    qiankeInfo() {
      const qiankeInfo = {
        style: objectToStyle({ fontSize: '32rpx', color: '#333' }),
        bgImg: bg5,
        saveBtn,
        qrcode,
        textList: []
      }
      const qiankeNums = +this.yearlyReportData?.qiankeNums || 0
      if (qiankeNums === 0) {
        qiankeInfo.textList = [
          {
            style: objectToStyle({ top: '230rpx' }),
            text: '转发即可获客，已经有'
          },
          {
            style: objectToStyle({ top: '290rpx', animationDelay: '0.6s' }),
            detail: [
              {
                text: '10000+',
                style: objectToStyle({ fontSize: '72rpx', color: '#F56215' })
              },
              { text: '家人' }
            ]
          },
          { text: '获得了更多潜在客户，你也来试试吧~', style: objectToStyle({ fontSize: '36rpx', top: '389rpx', animationDelay: '1.2s' }) }
        ]
      } else {
        let color = '#CF995C'
        let name = '获客能手'
        if (qiankeNums > 0 && qiankeNums <= 10) {
          qiankeInfo.bgImg = bg51
        } else if (qiankeNums > 10 && qiankeNums <= 20) {
          qiankeInfo.bgImg = bg52
          color = '#EFA551'
          name = '获客精英'
        } else if (qiankeNums > 20) {
          qiankeInfo.bgImg = bg53
          color = '#3965D3'
          name = '获客大神'
        }
        qiankeInfo.textList = [
          {
            style: objectToStyle({ top: '230rpx', fontSize: '80rpx', fontWeight: 'bold' }),
            text: '哇塞！'
          },
          {
            style: objectToStyle({ top: '320rpx', animationDelay: '0.6s' }),
            text: '累计获得了',
            detail: [
              {
                text: qiankeNums,
                style: objectToStyle({ fontSize: '60rpx', color })
              },
              { text: '名潜客。' }
            ]
          },
          {
            style: objectToStyle({ fontSize: '36rpx', top: '460rpx', animationDelay: '1.2s' }),
            detail: [
              {
                text: name,
                style: objectToStyle({ fontSize: '72rpx', color, fontWeight: 'bold' })
              },
              { text: '非你莫属' }
            ]
          }
        ]
      }
      return qiankeInfo
    },
    // 6. 帮助客户参加国补
    guobuInfo() {
      const subsidyCount = +this.yearlyReportData?.subsidyCount || 0
      let shareInfo = {
        bgImg: bg9,
        saveBtn,
        qrcode,
        style: objectToStyle({ fontSize: '36rpx', color: '#333' }),
        textList: [
          {
            style: objectToStyle({ top: '230rpx' }),
            text: '国补政策，该省省，该花花'
          },
          {
            style: objectToStyle({ fontSize: '48rpx', fontWeight: 'bold', top: '310rpx', animationDelay: '0.6s' }),
            detail: [
              { text: '你也试试' },
              {
                text: '为客户申请国补吧~',
                style: objectToStyle({ color: '#F56215' })
              }
            ]
          }
        ]
      }
      if (subsidyCount > 0) {
        shareInfo = {
          bgImg: bg91,
          saveBtn,
          qrcode,
          style: objectToStyle({ fontSize: '36rpx', color: '#333' }),
          textList: [
            {
              style: objectToStyle({ top: '230rpx', fontSize: '72rpx', fontWeight: 'bold' }),
              text: '哇~'
            },
            {
              style: objectToStyle({ top: '315rpx', animationDelay: '0.6s' }),
              text: '你成功帮助'
            },
            {
              style: objectToStyle({ top: '386rpx', animationDelay: '0.6s' }),
              detail: [
                {
                  text: subsidyCount,
                  style: objectToStyle({ fontSize: '60rpx', color: '#F56215' })
                },
                { text: '位客户申请国补，' }
              ]
            },
            {
              style: objectToStyle({ top: '479rpx', animationDelay: '1.2s' }),
              text: '为客户节省了',
              detail: [
                {
                  text: +this.yearlyReportData?.subsidyAmount || 0,
                  style: objectToStyle({ fontSize: '60rpx', color: '#F56215' })
                },
                { text: '元，' }
              ]
            },
            {
              style: objectToStyle({ top: '573rpx', animationDelay: '1.8s' }),
              text: '成为了客户心中的白月光！'
            }
          ]
        }
      }
      return shareInfo
    },
    // 7. 上传本地案例
    // 根据获取案例数量，返回对应信息
    caseInfo() {
      const caseNums = +this.yearlyReportData?.uplocalCaseNums || 0
      let qiankeInfo = {
        style: objectToStyle({ fontSize: '36rpx', color: '#333' }),
        bgImg: bg6,
        saveBtn,
        qrcode,
        textList: [
          {
            text: '每位家人都可以',
            style: objectToStyle({ top: '215rpx' }),
            detail: [
              {
                text: '上传本地案例',
                style: objectToStyle({ fontSize: '48rpx', color: '#F56215' })
              },
              { text: '啦，' }
            ]
          },
          {
            style: objectToStyle({ top: '305rpx', animationDelay: '0.6s', fontWeight: 'bold' }),
            text: '你也来试试吧~'
          }
        ]
      }
      if (caseNums > 0) {
        qiankeInfo = {
          style: objectToStyle({ fontSize: '36rpx', color: '#ffffff' }),
          bgImg: bg61,
          saveBtn,
          qrcode,
          textList: [
            {
              style: objectToStyle({ top: '230rpx', color: '#FFD526', fontWeight: 'bold', fontSize: '80rpx' }),
              text: '超给力！'
            },
            {
              style: objectToStyle({ top: '320rpx', fontSize: '32rpx', animationDelay: '0.6s' }),
              text: '今年累计上传了',
              detail: [
                {
                  text: caseNums,
                  style: objectToStyle({ fontSize: '54rpx', color: '#FFD526' })
                },
                { text: '套案例，' }
              ]
            },
            {
              style: objectToStyle({ top: '430rpx', animationDelay: '1.2s' }),
              text: '为本商场案例库搭建做出了'
            },
            {
              style: objectToStyle({ top: '510rpx', animationDelay: '1.8s' }),
              detail: [
                {
                  text: '伟大且卓越',
                  style: objectToStyle({ fontSize: '72rpx', fontWeight: 'bold' })
                },
                { text: '的贡献！' }
              ]
            }
          ]
        }
      }
      return qiankeInfo
    },
    // 8. 分享素材
    // 根据分享数量，返回对应信息
    shareInfo() {
      const shareCount = +this.yearlyReportData?.shareCount || 0
      let shareInfo = {
        bgImg: bg7,
        saveBtn,
        qrcode,
        style: objectToStyle({ fontSize: '36rpx', color: '#333' }),
        textList: [
          {
            style: objectToStyle({ top: '230rpx' }),
            text: '每日朋友圈，精品案例，'
          },
          {
            text: '品牌实力都可以转发哦，',
            style: objectToStyle({ top: '290rpx', animationDelay: '0.6s' })
          },
          {
            style: objectToStyle({ fontSize: '48rpx', fontWeight: 'bold', top: '374rpx', animationDelay: '1.2s' }),
            detail: [
              {
                text: '转发即获客，',
                style: objectToStyle({ color: '#F56215' })
              },
              { text: '快来试试吧~' }
            ]
          }
        ]
      }
      if (shareCount > 0) {
        shareInfo = {
          bgImg: bg71,
          saveBtn,
          qrcode,
          style: objectToStyle({ fontSize: '36rpx', color: '#333' }),
          textList: [
            {
              style: objectToStyle({ top: '210rpx' }),
              text: '今年累计分享了',
              detail: [
                {
                  text: shareCount,
                  style: objectToStyle({ fontSize: '72rpx', color: '#F56215' })
                },
                { text: '次，' }
              ]
            },
            {
              style: objectToStyle({ top: '300rpx', fontSize: '28rpx', animationDelay: '0.6s' }),
              text: '每日朋友圈、精品案例、视频证书都可以转发哦～'
            },
            {
              text: '分享达人非你莫属。',
              style: objectToStyle({ fontWeight: 'bold', top: '382rpx', animationDelay: '1.2s' })
            }
          ]
        }
      }
      return shareInfo
    },
    // 9. 参与优惠宝活动
    // 根据参与活动数量，返回对应信息
    activityInfo() {
      const activityCount = +this.yearlyReportData?.activityCount || 0
      let activityInfo = {
        bgImg: bg8,
        saveBtn,
        qrcode,
        style: objectToStyle({ fontSize: '36rpx', color: '#333' }),
        textList: [
          {
            style: objectToStyle({ top: '230rpx' }),
            text: '不但可以参加集团活动，优惠宝手机端'
          },
          {
            text: '还能',
            style: objectToStyle({ top: '290rpx', animationDelay: '0.6s' }),
            detail: [
              {
                text: '创建商场本地活动',
                style: objectToStyle({ fontSize: '48rpx', fontWeight: 'bold', color: '#F56215' })
              },
              { text: '哟，' }
            ]
          },
          {
            style: objectToStyle({ top: '377rpx', animationDelay: '1.2s' }),
            text: '简直不要太方便~'
          }
        ]
      }
      if (activityCount > 0) {
        activityInfo = {
          bgImg: bg81,
          saveBtn,
          qrcode,
          style: objectToStyle({ fontSize: '36rpx', color: '#333' }),
          textList: [
            {
              style: objectToStyle({ top: '230rpx' }),
              text: '今年累计参加了'
            },
            {
              style: objectToStyle({ top: '290rpx', animationDelay: '0.6s' }),
              detail: [
                {
                  text: activityCount,
                  style: objectToStyle({ fontSize: '72rpx', fontWeight: 'bold', color: '#F56215' })
                },
                { text: '场线上活动，' }
              ]
            },
            {
              style: objectToStyle({ top: '421rpx', animationDelay: '1.2s' }),
              text: '授予',
              detail: [
                {
                  text: '活动积极份子',
                  style: objectToStyle({ fontSize: '60rpx', fontWeight: 'bold', color: '#F56215' })
                },
                { text: '称号' }
              ]
            }
          ]
        }
      }
      return activityInfo
    },
    totalInfo() {
      const leftStyle = {
        left: '110rpx',
        color: '#100C65',
        fontSize: '32rpx'
      }
      const rightStyle = {
        left: 'unset',
        right: '110rpx',
        textAlign: 'right',
        color: '#BF0028',
        fontWeight: 'bold',
        fontSize: '36rpx'
      }
      const titleList = this.yearlyReportData.exist
        ? [
            {
              style: objectToStyle({ top: '512rpx', left: '0', textAlign: 'center', color: '#001070', fontSize: '32rpx' }),
              text: '最晚使用时间 ',
              detail: [
                {
                  text: this.yearlyReportData.memorableLoginDate
                    ? formatDate(this.yearlyReportData.memorableLoginDate, 'MM月dd日HH时mm分')
                    : '06月01日12时30分',
                  style: objectToStyle({ fontWeight: 'bold' })
                }
              ]
            },
            {
              style: objectToStyle({ top: '580rpx', left: '0', textAlign: 'center', color: '#09187C', fontSize: '30rpx' }),
              text: '超过',
              detail: [
                {
                  text: this.yearlyReportData.percentage || '10%',
                  style: objectToStyle({ fontWeight: 'bold' })
                },
                { text: '的用户' }
              ]
            }
          ]
        : [
            {
              style: objectToStyle({ top: '535rpx', left: '0', textAlign: 'center', color: '#001070', fontSize: '32rpx' }),
              text: '加油 2025，我们一起努力！'
            }
          ]
      return {
        bgImg: bg11,
        saveBtn,
        qrcode,
        textList: [
          ...titleList,
          {
            style: objectToStyle({ top: '714rpx', ...leftStyle }),
            text: '使用模块数'
          },
          {
            style: objectToStyle({ top: '714rpx', ...rightStyle }),
            text: this.yearlyReportData.moduleCount || '0'
          },
          {
            style: objectToStyle({ top: '792rpx', ...leftStyle }),
            text: '获得潜客数'
          },
          {
            style: objectToStyle({ top: '792rpx', ...rightStyle }),
            text: this.yearlyReportData?.qiankeNums || '0'
          },
          {
            style: objectToStyle({ top: '871rpx', ...leftStyle }),
            text: '国补客户数'
          },
          {
            style: objectToStyle({ top: '871rpx', ...rightStyle }),
            text: this.yearlyReportData?.subsidyCount || '0'
          },
          {
            style: objectToStyle({ top: '950rpx', ...leftStyle }),
            text: '累计补贴额'
          },
          {
            style: objectToStyle({ top: '950rpx', ...rightStyle }),
            text: '￥ ' + (this.yearlyReportData?.subsidyAmount || '0')
          },
          {
            style: objectToStyle({ top: '1028rpx', ...leftStyle }),
            text: '上传案例数'
          },
          {
            style: objectToStyle({ top: '1028rpx', ...rightStyle }),
            text: this.yearlyReportData?.uplocalCaseNums || '0'
          },
          {
            style: objectToStyle({ top: '1107rpx', ...leftStyle }),
            text: '分享索材数'
          },
          {
            style: objectToStyle({ top: '1107rpx', ...rightStyle }),
            text: this.yearlyReportData?.shareCount || '0'
          },
          {
            style: objectToStyle({ top: '1185rpx', ...leftStyle }),
            text: '参与活动数'
          },
          {
            style: objectToStyle({ top: '1185rpx', ...rightStyle }),
            text: this.yearlyReportData?.activityCount || '0'
          }
        ]
      }
    }
  },
  methods: {
    formatDate,
    scrollTouchstart: function (e) {
      const py = e.touches[0].pageY
      this.starty = py
    },
    scrollTouchmove: function (e) {
      const py = e.touches[0].pageY
      this.endy = py
      if (py - this.starty < 100 && py - this.starty > -100) {
        this.margintop = py - this.starty
      }
    },
    scrollTouchend: function (e) {
      if (this.endy - this.starty > 100 && this.scrollindex > 0) {
        this.scrollindex--
      } else if (this.endy - this.starty < -100 && this.scrollindex < this.sectionConfig.length - 1) {
        this.scrollindex++
      }
      if (this.scrollindex > this.maxScrollindex) {
        this.maxScrollindex = this.scrollindex
      }
      this.starty = 0
      this.endy = 0
      this.margintop = 0
    },

    // 获取用户年度报告数据
    async getYearEndReport() {
      if (!this.userInfo?.mobile) {
        return
      }
      const { status, data } = await this.$http('business/getYearEndReport', { mobile: this.userInfo.mobile })
      const exist = status && !!data
      const yearlyReportData = data || {}
      yearlyReportData.exist = exist
      this.yearlyReportData = yearlyReportData
    },
    getCanvasContext2d(id) {
      const that = this
      return new Promise((resolve) => {
        const query = uni.createSelectorQuery().in(that)
        const selectId = `#${id}`
        query
          .select(selectId)
          .fields({ node: true, size: true })
          .exec((res) => {
            const canvasNode = res[0].node
            const ctx = canvasNode.getContext('2d')
            resolve({
              canvasNode,
              ctx
            })
          })
      })
    },
    // 获取图片实例
    createImage(canvasNode, src) {
      return new Promise(async (resolve) => {
        const img = canvasNode.createImage()
        img.src = src
        img.onload = () => {
          resolve(img)
        }
      })
    },
    // 绘制图片
    drawImageCustom(ctx, { src, x, y, width, height, canvasNode }) {
      return new Promise(async (resolve) => {
        const imageEl = await this.createImage(canvasNode, src)
        ctx.drawImage(imageEl, x, y, width, height)
        resolve()
      })
    },
    // 保存当前页面为海报
    scavPoster() {
      // console.log('scavPoster click')
      if (this.posterLoading) {
        return
      }
      this.posterUrl = ''
      this.$showLoading('正在生成图片')
      this.posterLoading = true
      this.drawPoster()
        .then((res) => {
          const tempFilePath = res?.tempFilePath || ''
          if (!tempFilePath) {
            this.$hideLoading()
            this.posterLoading = false
            Toast('生成海报失败，请稍后再试！')
            return
          }
          this.posterUrl = tempFilePath
          this.canvasShow = false
          setTimeout(async () => {
            this.$hideLoading()
            await this.confirmSavePoster()
            // this.posterShow = true
            this.posterLoading = false
          }, 500)
        })
        .catch((e) => {
          // console.error(e)
          this.posterLoading = false
          this.$hideLoading()
          Toast('生成海报失败，请稍后再试！')
        })
    },
    // 正式画海报
    async drawPoster() {
      this.canvasShow = true

      const screenInfo = uni.getSystemInfoSync()
      const dpr = screenInfo.pixelRatio
      // 屏幕宽度
      const screenWidth = screenInfo.screenWidth

      // if (screenWidth < 750) {
      //   screenWidth = 750
      // }

      // 获取当前模块信息
      const curSection = this.sectionConfig[this.scrollindex]
      // 获取图片 计算实际高度
      const curSectionImage = await getImageInfo(curSection.bgImg)

      // 手机屏幕和实际图片的比例
      const scale = screenWidth / curSectionImage.width

      const getCaleSize = (designLength) => ((curSectionImage.width * designLength) / 750) * scale
      this.posterWidth = screenWidth
      this.posterHeight = curSectionImage.height * scale

      const { canvasNode, ctx } = await this.getCanvasContext2d('postCanvas')

      // Canvas 画布的实际绘制宽高
      canvasNode.width = this.posterWidth * dpr
      canvasNode.height = this.posterHeight * dpr
      // canvasNode.destWidth = this.posterWidth
      // canvasNode.destHeight = this.posterHeight
      ctx.scale(dpr, dpr)

      // 插入背景图
      await this.drawImageCustom(ctx, {
        src: curSectionImage.path,
        x: 0,
        y: 0,
        width: this.posterWidth,
        height: this.posterHeight,
        canvasNode
      })

      if (curSection.qrcode) {
        // 获取图片 计算实际高度
        const qrcodeImage = await getImageInfo(curSection.qrcode)
        // 插入背景图
        await this.drawImageCustom(ctx, {
          src: qrcodeImage.path,
          x: getCaleSize(522),
          y: getCaleSize(1397),
          width: getCaleSize(162),
          height: getCaleSize(162),
          canvasNode
        })
      }

      // 获取对应模块文字处理
      this.getCurSectionText(ctx, getCaleSize)

      // 画布转成图片临时地址
      return new Promise((resolve, reject) => {
        uni.canvasToTempFilePath({
          width: this.posterWidth,
          height: this.posterHeight,
          canvas: canvasNode,
          success: (res) => {
            resolve(res)
          },
          fail: function (err) {
            // console.error(err)
            btnCollector('sale-tool-yearly-report-error', { error: err, type: 'canvasToTempFilePath' })
            Toast('海报生成异常')
            reject(err)
          }
        })
      })
    },
    getCurSectionText(ctx, getCaleSize) {
      // 获取当前模块信息
      const curSection = this.sectionConfig[this.scrollindex]
      const styleToObject = (style = '') => {
        return style.split(';').reduce((prev, cur) => {
          if (!cur) {
            return prev
          }
          const [key, value] = cur.split(':')
          const props = /\-[a-z]/.test(key) ? key.replace(/(\-[a-z])/, ($0, $1) => $1.toUpperCase().replace('-', '')) : key
          prev[props] = value
          return prev
        }, {})
      }
      // 提取整页样式
      const totalStyle = styleToObject(curSection.style || '')
      const textList = curSection.textList
      for (let i = 0; i < textList.length; i++) {
        // 提取整行样式
        const lineStyle = {
          ...totalStyle,
          ...styleToObject(textList[i].style || '')
        }
        // console.log('lineStyle', i, lineStyle, textList[i])
        ctx.textAlign = lineStyle.textAlign || 'left'
        const fontWeight = lineStyle.fontWeight || 'normal'
        const fontSize = getCaleSize(Number(lineStyle.fontSize.replace('rpx', '')))
        ctx.fillStyle = lineStyle.color
        ctx.font = `${fontWeight} ${fontSize}px PingFang`

        let buoyX // 记录x轴浮标
        if (!lineStyle.textAlign || lineStyle.textAlign === 'left') {
          buoyX = getCaleSize(Number((lineStyle.left || '68rpx').replace('rpx', '')))
        } else if (lineStyle.textAlign === 'right') {
          buoyX = getCaleSize(Number(lineStyle.right.replace('rpx', '')))
        } else if (lineStyle.textAlign === 'center') {
          // 如果是居中且有更多行内文字细节，则记录文本长度，后续统一处理
          buoyX = 0
        }

        // css中的top需要加上所有本行最大字体大小才是y轴
        const y = getCaleSize(Number(lineStyle.top.replace('rpx', '')))
        let buoyY = y // 记录y轴浮标
        if (!textList[i].detail) {
          buoyY = y + fontSize
        } else {
          buoyY =
            y +
            textList[i].detail.reduce((prev, cur) => {
              const detailStyle = {
                ...lineStyle,
                ...styleToObject(cur.style || '')
              }
              const detailFontSize = getCaleSize(Number(detailStyle.fontSize.replace('rpx', '')))
              return detailFontSize > prev ? detailFontSize : prev
            }, fontSize)
        }
        // 提取整行初文字
        const lineText = textList[i].text || ''
        if (lineText) {
          // ctx.fillText(lineText, buoyX, buoyY)
          if (!lineStyle.textAlign || lineStyle.textAlign === 'left') {
            ctx.fillText(lineText, buoyX, buoyY)
          } else if (lineStyle.textAlign === 'right') {
            ctx.fillText(lineText, getCaleSize(750) - buoyX, buoyY)
          } else if (lineStyle.textAlign === 'center') {
            // 如果是居中且没有更多行内文字细节，直接打印出来，否则记录文本长度，后续统一处理
            if (!textList[i].detail) {
              // 此处细节 若不是所有居中都是整个页面中间，此处还需要再加代码
              ctx.fillText(lineText, getCaleSize(750 / 2), buoyY)
            }
          }
          const text = ctx.measureText(lineText) // TextMetrics object
          buoyX += text.width
        }
        // 若无更多行内文字，直接跳过整行逻辑
        if (!textList[i].detail) {
          continue
        }

        for (let j = 0; j < textList[i].detail.length; j++) {
          const detailStyle = {
            ...lineStyle,
            ...styleToObject(textList[i].detail[j].style || '')
          }
          const fontWeight = detailStyle.fontWeight || 'normal'
          const fontSize = getCaleSize(Number(detailStyle.fontSize.replace('rpx', '')))
          ctx.fillStyle = detailStyle.color
          ctx.font = `${fontWeight} ${fontSize}px PingFang`

          const detailText = textList[i].detail[j].text || ''
          // ctx.fillText(detailText, buoyX, buoyY)
          if (!lineStyle.textAlign || lineStyle.textAlign === 'left') {
            ctx.fillText(detailText, buoyX, buoyY)
          } else if (lineStyle.textAlign === 'right') {
            ctx.fillText(detailText, getCaleSize(750) - buoyX, buoyY)
          }
          // 如果是居中且有更多行内文字细节，则记录文本长度，后续统一处理
          const text = ctx.measureText(detailText) // TextMetrics object
          buoyX += text.width
        }

        if (lineStyle.textAlign !== 'center') {
          continue
        }
        const totalWidth = buoyX
        // 此处计算中心点-总长一半记录起点（若中心点不是屏幕正中此处需要额外代码）
        let buoyX2 = getCaleSize(750 / 2) - totalWidth / 2 // 记录x轴浮标
        ctx.textAlign = 'left'
        ctx.fillStyle = lineStyle.color
        ctx.font = `${fontWeight} ${fontSize}px PingFang`
        if (lineText) {
          ctx.fillText(lineText, buoyX2, buoyY)
          const text = ctx.measureText(lineText) // TextMetrics object
          buoyX2 += text.width
        }
        for (let j = 0; j < textList[i].detail.length; j++) {
          const detailStyle = {
            ...lineStyle,
            ...styleToObject(textList[i].detail[j].style || '')
          }
          const fontWeight = detailStyle.fontWeight || 'normal'
          const fontSize = getCaleSize(Number(detailStyle.fontSize.replace('rpx', '')))
          ctx.fillStyle = detailStyle.color
          ctx.font = `${fontWeight} ${fontSize}px PingFang`

          const detailText = textList[i].detail[j].text || ''
          ctx.fillText(detailText, buoyX2, buoyY)
          const text = ctx.measureText(detailText)
          buoyX2 += text.width
        }
      }
    },

    // 保存到相册
    async confirmSavePoster() {
      this.$showLoading('正在保存图片')
      const { status } = await this.handleDownloadFile(this.posterUrl)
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
    downloadTvApp() {
      this.$jumpTo({
        name: 'group-info-detail',
        params: { id: '1041332511664660505' }
      })
    }
  },
  async onLoad() {
    this.$showLoading('正在生成报告...')
    await waitForUserInfo()
    await this.getYearEndReport()
    this.$hideLoading()
  }
}
</script>
<style>
page {
  background: linear-gradient(-20deg, #4979e8, #4a88ce 50%, #3454db);
}
</style>
<style lang="scss" scoped>
.pages__yearly-report-2024 {
  height: 100%;
  width: 100%;
  overflow: hidden;
  letter-spacing: 2rpx;
  position: relative;
  text,
  view {
    line-height: 1;
  }
  .scroll-fullpage {
    height: 100vh;
    transition: all 0.2s;
  }
  .section {
    height: 100%;
    position: relative;
    .fadein {
      opacity: 0;
    }
    &.active {
      .fadein {
        animation: fadein ease-in 2s forwards;
      }
    }
  }
  .up-tips {
    position: absolute;
    bottom: 120rpx;
    left: 50%;
    transform: translate(-50%, 0);
    // right: 50rpx;
    margin: auto;
    .up-icon {
      margin-top: -10rpx;
      transform: rotate(-90deg);
    }
    .up-text {
      font-weight: 400;
      font-size: 24rpx;
      text-align: center;
      color: #ffffff;
      opacity: 0.85;
      text-shadow: 0 0.67rpx 1.33rpx 0 #00000059;
      padding-top: 36rpx;
    }
  }
  .text-item {
    position: absolute;
    left: 68rpx;
    width: 100%;
    top: 0;
  }

  .download-tv-app {
    position: absolute;
    bottom: 286rpx;
    left: 50%;
    transform: translate(-50%, 0);
    animation-delay: 1.8s;
    width: 400rpx;
    border-radius: 45rpx;
    border: 2rpx solid #ffffff;
    height: 90rpx;
    color: #ffffff;
    text-align: center;
    font-size: 36rpx;
    line-height: 90rpx;
    font-weight: 600;
  }
  .save-btn {
    position: absolute;
    left: 61.33rpx;
    bottom: 123rpx;
    width: 180rpx;
    z-index: 10;
  }

  .qrcode {
    position: absolute;
    bottom: 65rpx;
    right: 65rpx;
    width: 162rpx;
  }

  // 淡入
  @keyframes fadein {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }

  .animation-flash {
    animation: flash 0.5s linear infinite;
  }
  // 闪烁
  @keyframes flash {
    0% {
      opacity: 1;
    }
    100% {
      opacity: 0.4;
    }
  }
}
</style>
