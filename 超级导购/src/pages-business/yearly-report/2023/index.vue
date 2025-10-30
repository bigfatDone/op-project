<template>
  <view class="pages__yearly-report-2023">
    <sl-navbar :showSearchBtn="false" :transparentBg="true" :placeholder="false" :customPageBar="false"></sl-navbar>
    <view
      class="scroll-fullpage"
      @touchstart="scrollTouchstart"
      @touchmove="scrollTouchmove"
      @touchend="scrollTouchend"
      :style="{ transform: 'translateY(-' + scrollindex * 100 + '%)', 'margin-top': margintop + 'px' }"
    >
      <view class="section" :class="{ active: scrollindex === 0 || maxScrollindex >= 0 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="getCurSection(0).bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
      </view>
      <view class="section" :class="{ active: scrollindex === 1 || maxScrollindex >= 1 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="getCurSection(1).bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content1">
          <view class="fadein">
            <text class="emphasis1-1">Hi~</text>
            <text class="emphasis1-2">{{ userInfo.name ? userInfo.name : '游客' }}</text>
          </view>
          <view class="emphasis1 fadein" style="margin-top: 18.67rpx">2023年3月1日，超级导购正式上线</view>
          <view v-if="yearlyReportData.exist">
            <view class="fadein" style="margin-top: 64.67rpx; animation-delay: 0.6s">
              <text class="emphasis1">{{ yearlyReportData.sdate ? formatDate(yearlyReportData.sdate, 'MM') : '03' }}</text>
              月
              <text class="emphasis1">{{ yearlyReportData.sdate ? formatDate(yearlyReportData.sdate, 'dd') : '01' }}</text>
              日，你第一次登录了超级导购，
            </view>
            <view class="op-m-t-10 fadein" style="animation-delay: 0.6s">
              我们相互陪伴了
              <text class="emphasis1">{{ yearlyReportData.usedDate ? yearlyReportData.usedDate : '0' }}</text>
              天。
            </view>
          </view>
          <view v-else class="fadein" style="margin-top: 64.67rpx; animation-delay: 0.6s">
            <view>
              <text class="emphasis1 op-m-r-10">2023年</text>
              我们虽擦肩而过。
            </view>
            <view class="op-m-t-10">
              <text class="emphasis1 op-m-r-10">2024年</text>
              我们将并肩而行。
            </view>
          </view>
          <view class="emphasis1 fadein" style="margin-top: 58.67rpx; animation-delay: 1.2s">风里雨里，我们一直都在。</view>
          <view class="op-m-t-10 fadein" style="animation-delay: 1.2s">第一次打开超级导购是在哪里你还记得吗？</view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 2 || maxScrollindex >= 2 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="getCurSection(2).bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content2">
          <view class="fadein">
            这一年你使用了
            <text class="emphasis2">{{ yearlyReportData.moduleCount ? yearlyReportData.moduleCount : '0' }}</text>
            个功能模块，
          </view>
          <view class="fadein" style="margin-top: 18.67rpx; animation-delay: 0.6s">
            使用最多的功能是
            <text class="emphasis2">{{ yearlyReportData.usedMostModuleName ? yearlyReportData.usedMostModuleName : '超级导购' }}</text>
          </view>
          <view class="emphasis2-1 fadein" style="margin-top: 60.67rpx; animation-delay: 1.2s">这些功能因你而变得更有价值~</view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 3 || maxScrollindex >= 3 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="getCurSection(3).bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content2">
          <view class="fadein">
            <text class="emphasis2 text-format-1">
              {{ yearlyReportData.memorableLoginDate ? formatDate(yearlyReportData.memorableLoginDate, 'MM') : '06' }}
            </text>
            月
            <text class="emphasis2 text-format-1">
              {{ yearlyReportData.memorableLoginDate ? formatDate(yearlyReportData.memorableLoginDate, 'dd') : '01' }}
            </text>
            日是个难忘的日子，
          </view>
          <view class="fadein" style="margin-top: 6rpx; animation-delay: 0.6s">
            <text class="emphasis2 text-format-1">
              {{ yearlyReportData.memorableLoginDate ? formatDate(yearlyReportData.memorableLoginDate, 'HH') : '12' }}
            </text>
            点
            <text class="emphasis2 text-format-1">
              {{ yearlyReportData.memorableLoginDate ? formatDate(yearlyReportData.memorableLoginDate, 'mm') : '30' }}
            </text>
            分还在使用超级导购，
          </view>
          <view class="emphasis2-1 fadein" style="margin-top: 60.67rpx; animation-delay: 1.2s">你努力工作的样子，真的很酷！</view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 4 || maxScrollindex >= 4 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="qiankeInfo.bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content4">
          <view v-if="qiankeInfo.level === 0">
            <view class="emphasis4 fadein">转发即可获客，已经有</view>
            <view class="emphasis4-1 op-m-t-10 fadein">
              <text class="emphasis4-2">10000+</text>
              家人
            </view>
            <view class="emphasis4-2-1 fadein" style="animation-delay: 0.6s">获得了更多潜在客户，你也来试试吧~</view>
          </view>
          <view v-else>
            <view class="emphasis4-3 fadein">泰酷辣！</view>
            <view class="emphasis4-4 fadein" style="animation-delay: 0.6s">
              累计获得了
              <text class="emphasis4-5" :style="qiankeInfo.style">
                {{ yearlyReportData.qiankeNums ? yearlyReportData.qiankeNums : '0' }}
              </text>
              名潜客。
            </view>
          </view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 5 || maxScrollindex >= 5 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="caseInfo.bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content5" :style="caseInfo.style">
          <view v-if="caseInfo.level === 0">
            <view class="emphasis5 fadein">
              每位家人都可以
              <text class="emphasis5-1">上传本地案例</text>
              啦，
            </view>
            <view class="emphasis5-2 fadein" style="animation-delay: 0.6s">你也来试试吧~</view>
          </view>
          <view v-else>
            <view class="emphasis5-3 fadein">超给力！</view>
            <view class="emphasis5-4 fadein" style="animation-delay: 0.6s">
              今年累计上传了
              <text class="emphasis5-5">{{ caseInfo.caseNums ? caseInfo.caseNums : '0' }}</text>
              套案例，
            </view>
            <view class="emphasis5-6 fadein" style="animation-delay: 1.2s">为本商场案例库搭建做出了</view>
            <view class="emphasis5-7 fadein" style="animation-delay: 1.8s">
              <text class="emphasis5-8">伟大且卓越</text>
              的贡献！
            </view>
          </view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 6 || maxScrollindex >= 6 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="shareInfo.bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content6" :style="shareInfo.style">
          <view v-if="shareInfo.level === 0">
            <view class="emphasis6 fadein">每日朋友圈，精品案例，</view>
            <view class="emphasis6 op-m-t-10 fadein" style="animation-delay: 0.6s">品牌实力都可以转发哦，</view>
            <view class="emphasis6-1 fadein" style="animation-delay: 1.2s">
              <text class="emphasis6-2">转发即获客，</text>
              快来试试吧~
            </view>
          </view>
          <view v-else>
            <view class="emphasis6-3 fadein">今年累计分享了</view>
            <view class="emphasis6-3 op-m-t-lg fadein" style="animation-delay: 0.6s">
              <text class="emphasis6-4">{{ shareInfo.shareCount ? shareInfo.shareCount : '0' }}</text>
              次
            </view>
            <view class="emphasis6-5 fadein" style="animation-delay: 1.2s">每日朋友圈，精品案例，视频证书都可以转发哦～</view>
            <view class="emphasis6-3 op-m-t-50 fadein" style="animation-delay: 1.8s">分享达人非你莫属，</view>
          </view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 7 || maxScrollindex >= 7 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="activityInfo.bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content7 animation-fade-in" :style="activityInfo.style">
          <view v-if="activityInfo.level === 0">
            <view class="emphasis7 fadein">不但可以参加集团活动，优惠宝手机端</view>
            <view class="emphasis7 op-m-t-lg fadein" style="animation-delay: 0.6s">
              还能
              <text class="emphasis7-1">创建商场本地活动哟，</text>
            </view>
            <view class="emphasis7 fadein" style="margin-top: 46rpx; animation-delay: 1.2s">简直不要太方便~</view>
          </view>
          <view v-else>
            <view class="emphasis7-2 fadein">今年累计参加了</view>
            <view class="emphasis7-2 op-m-t-lg fadein" style="animation-delay: 0.6s">
              <text class="emphasis7-3">{{ activityInfo.activityCount ? activityInfo.activityCount : '0' }}</text>
              场线上活动，
            </view>
            <view class="emphasis7-4 fadein" style="margin-top: 61.33rpx; animation-delay: 1.2s">
              授予
              <text class="emphasis7-5">活动积极份子</text>
              称号
            </view>
          </view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 8 || maxScrollindex >= 8 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="getCurSection(8).bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="section-content section-content8" @click="startTheDraw">
          <view class="animation-breathe">
            <sl-image-custom
              :lazyLoad="true"
              :showError="false"
              :showLoading="false"
              :src="qiuqian1"
              bgColor="transparent"
              width="100%"
              mode="widthFix"
            ></sl-image-custom>
          </view>
        </view>
      </view>
      <view class="section" :class="{ active: scrollindex === 9 || maxScrollindex >= 9 }">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="getCurSection(9).bgImg"
          bgColor="transparent"
          width="100%"
          height="100%"
          mode="scaleToFill"
        ></sl-image-custom>
        <view class="shangshangqian" :class="{ active: drawAnimation }">
          <view class="text-rotator" style="animation-delay: 0.2s">{{ luckySignList[0] }}</view>
          <view class="text-rotator" style="animation-delay: 0.6s">{{ luckySignList[1] }}</view>
          <view class="text-rotator" style="animation-delay: 0.4s">{{ luckySignList[2] }}</view>
          <view class="text-rotator" style="animation-delay: 0.8s">{{ luckySignList[3] }}</view>
        </view>
        <view class="section-content section-content9 op-flex">
          <view class="save-btn" @click="scavPoster()">
            <sl-image-custom
              :lazyLoad="true"
              :showError="false"
              :showLoading="false"
              :src="save1"
              bgColor="transparent"
              width="100%"
              mode="widthFix"
            ></sl-image-custom>
          </view>
          <view class="again-draw op-m-l-lg" @click="startTheDraw">
            <sl-image-custom
              :lazyLoad="true"
              :showError="false"
              :showLoading="false"
              :src="qiuqian2"
              bgColor="transparent"
              width="100%"
              mode="widthFix"
            ></sl-image-custom>
          </view>
        </view>
      </view>
    </view>

    <view class="up-tips op-flex-xy-center op-flex-column" v-if="scrollindex < 8">
      <view class="up-icon animation-flash" style="animation-delay: 0.33s">
        <sl-icon name="icon-xiangyoujiantou1" color="#fff" size="14"></sl-icon>
      </view>
      <view class="up-icon animation-flash" style="animation-delay: 0.16s">
        <sl-icon name="icon-xiangyoujiantou1" color="#fff" size="14"></sl-icon>
      </view>
      <view class="up-icon animation-flash">
        <sl-icon name="icon-xiangyoujiantou1" color="#fff" size="14"></sl-icon>
      </view>
      <view class="up-text">滑动翻页</view>
    </view>

    <view class="foote-save" v-if="saveBtnLogo">
      <view class="save-btn" @click="scavPoster()">
        <sl-image-custom
          :lazyLoad="true"
          :showError="false"
          :showLoading="false"
          :src="saveBtnLogo"
          bgColor="transparent"
          width="100%"
          mode="widthFix"
        ></sl-image-custom>
      </view>
    </view>

    <!-- <view class="yearly-report-popup-panel">
      <u-popup :show="posterShow" ref="poster" mode="center" :safeAreaInsetBottom="false" bgColor="transparent">
        <view class="yearly-report-poster" :style="{ height: '75vh' }">
          <view :style="{ height: 'calc(100% - 120rpx)' }">
            <image :src="posterUrl" :style="{ height: '100%', borderRadius: '12rpx' }" mode="heightFix"></image>
          </view>
          <div class="btn-group">
            <div class="post-cancel-btn" @click="cancelPoster">取消</div>
            <div class="post-save-btn" @click="confirmSavePoster">保存到相册</div>
          </div>
        </view>
      </u-popup>

      <canvas type="2d" style="z-index: 688; position: absolute; left: -1000px" id="postCanvas"></canvas>
    </view> -->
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
import { waitForUserInfo, formatDate, btnCollector } from '@/utils/tools'
import { getImageInfo, getSetting } from '@/utils/uniapi'
import { Toast } from '@/utils/dialog'
import env from '@/utils/env'
const prefix = `${env.ossCdnProUrl}/MTDS/sale-tool-frontend/images/yearly-report/2023`
const suffix = '?t=4'
const bga = `${prefix}/a.jpg${suffix}`
const bgb = `${prefix}/b.jpg${suffix}`
const bgc = `${prefix}/c.jpg${suffix}`
const bgd = `${prefix}/d.jpg${suffix}`
const bge = `${prefix}/e.jpg${suffix}`
const bge1 = `${prefix}/e1.jpg${suffix}`
const bge2 = `${prefix}/e2.jpg${suffix}`
const bge3 = `${prefix}/e3.jpg${suffix}`
const bgf = `${prefix}/f.jpg${suffix}`
const bgf1 = `${prefix}/f1.jpg${suffix}`
const bgg = `${prefix}/g.jpg${suffix}`
const bgg1 = `${prefix}/g1.jpg${suffix}`
const bgh = `${prefix}/h.jpg${suffix}`
const bgh1 = `${prefix}/h1.jpg${suffix}`
const bgi = `${prefix}/i.jpg${suffix}`
const bgj = `${prefix}/j.jpg${suffix}`
const save1 = `${prefix}/save1.png${suffix}`
const save3 = `${prefix}/save3.png${suffix}`
const save4 = `${prefix}/save4.png${suffix}`
const qiuqian1 = `${prefix}/qiuqian1.png${suffix}`
const qiuqian2 = `${prefix}/qiuqian2.png${suffix}`
export default {
  data() {
    return {
      // 每一页的背景图和保存按钮等信息
      sectionConfig: {
        0: { bgImg: bga, saveImg: save4 },
        1: { bgImg: bgb, saveImg: save3 },
        2: { bgImg: bgc, saveImg: save4 },
        3: { bgImg: bgd, saveImg: save1 },
        4: { bgImg: bge, saveImg: save1 },
        5: { bgImg: bgf, saveImg: save1 },
        6: { bgImg: bgg, saveImg: save1 },
        7: { bgImg: bgh, saveImg: save1 },
        8: { bgImg: bgi, saveImg: '' },
        9: { bgImg: bgj, saveImg: '' }
      },
      qiuqian1,
      qiuqian2,
      save1,
      yearlyReportData: {},
      // 当前页面的索引值
      scrollindex: 0,
      maxScrollindex: 0,
      // 总共页面数
      totalnum: 10,
      // 开始的位置x
      starty: 0,
      // 结束的位置y
      endy: 0,
      // 触发翻页的临界值
      critical: 100,
      // 滑动下拉距离
      margintop: 0,
      // 抽奖动画
      drawAnimation: false,
      // 幸运签
      luckySign: '锦鲤护体',
      // 抽签interval实例
      intervalTime: null,
      // posterShow: false,
      canvasShow: false,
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
    // 幸运签切割 方便处理动画
    luckySignList() {
      return this.luckySign.split('')
    },
    // 保存按钮图片
    saveBtnLogo() {
      let saveBtnLogo = this.getCurSection(this.scrollindex)?.saveImg || ''
      if (this.scrollindex === 4 && this.qiankeInfo?.level === 3) {
        saveBtnLogo = save4
      }
      return saveBtnLogo
    },
    // 根据获取潜客数量，返回对应信息
    qiankeInfo() {
      let qiankeInfo = { bgImg: bge, level: 0 }
      const qiankeNums = +this.yearlyReportData?.qiankeNums || 0
      if (qiankeNums === 0) {
        qiankeInfo = { bgImg: bge, level: 0, style: '' }
      } else if (qiankeNums > 0 && qiankeNums <= 10) {
        qiankeInfo = { bgImg: bge1, level: 1, style: 'color: #cf995c;' }
      } else if (qiankeNums > 10 && qiankeNums <= 20) {
        qiankeInfo = { bgImg: bge2, level: 2, style: 'color: #9a5b0e;' }
      } else if (qiankeNums > 20) {
        qiankeInfo = { bgImg: bge3, level: 3, style: 'color: #365680;' }
      }
      return qiankeInfo
    },
    // 根据获取案例数量，返回对应信息
    caseInfo() {
      const caseNums = +this.yearlyReportData?.uplocalCaseNums || 0
      let qiankeInfo = { bgImg: bgf, level: 0, style: 'top: 165rpx', caseNums }
      if (caseNums > 0) {
        qiankeInfo = { bgImg: bgf1, level: 1, style: 'top: 175rpx', caseNums }
      }
      return qiankeInfo
    },
    // 根据分享数量，返回对应信息
    shareInfo() {
      const shareCount = +this.yearlyReportData?.shareCount || 0
      let shareInfo = { bgImg: bgg, level: 0, style: 'top: 165rpx', shareCount }
      if (shareCount > 0) {
        shareInfo = { bgImg: bgg1, level: 1, style: 'top: 175rpx', shareCount }
      }
      return shareInfo
    },
    // 根据参与活动数量，返回对应信息
    activityInfo() {
      const activityCount = +this.yearlyReportData?.activityCount || 0
      let activityInfo = { bgImg: bgh, level: 0, style: 'top: 165rpx', activityCount }
      if (activityCount > 0) {
        activityInfo = { bgImg: bgh1, level: 1, style: 'top: 175rpx', activityCount }
      }
      return activityInfo
    }
  },
  methods: {
    formatDate,
    scrollTouchstart: function (e) {
      if (this.intervalTime) {
        return
      }
      const py = e.touches[0].pageY
      this.starty = py
    },
    scrollTouchmove: function (e) {
      if (this.intervalTime) {
        return
      }
      const py = e.touches[0].pageY
      this.endy = py
      if (py - this.starty < 100 && py - this.starty > -100) {
        this.margintop = py - this.starty
      }
    },
    scrollTouchend: function (e) {
      if (this.intervalTime) {
        return
      }
      if (this.endy - this.starty > 100 && this.scrollindex > 0) {
        if (!this.yearlyReportData.exist && this.scrollindex === 4) {
          this.scrollindex -= 3
        } else if (this.scrollindex === 4 && !this.yearlyReportData?.memorableLoginDate) {
          this.scrollindex -= !this.yearlyReportData?.moduleCount ? 3 : 2
        } else if (this.scrollindex === 3 && !this.yearlyReportData?.moduleCount) {
          this.scrollindex -= 2
        } else {
          this.scrollindex--
        }
      } else if (this.endy - this.starty < -100 && this.scrollindex < this.totalnum - 1) {
        if (!this.yearlyReportData.exist && this.scrollindex === 1) {
          this.scrollindex += 3
        } else if (this.scrollindex === 1 && !this.yearlyReportData?.moduleCount) {
          this.scrollindex += !this.yearlyReportData?.memorableLoginDate ? 3 : 2
        } else if (this.scrollindex === 2 && !this.yearlyReportData?.memorableLoginDate) {
          this.scrollindex += 2
        } else {
          this.scrollindex++
        }
      }
      if (this.scrollindex > this.maxScrollindex) {
        this.maxScrollindex = this.scrollindex
      }
      this.starty = 0
      this.endy = 0
      this.margintop = 0
    },
    // 获取section相关信息
    getCurSection(index) {
      const sectionConfig = this.$deepClone(this.sectionConfig)
      if (index === 4) {
        sectionConfig[index].bgImg = this.qiankeInfo.bgImg
      } else if (index === 5) {
        sectionConfig[index].bgImg = this.caseInfo.bgImg
      } else if (index === 6) {
        sectionConfig[index].bgImg = this.shareInfo.bgImg
      } else if (index === 7) {
        sectionConfig[index].bgImg = this.activityInfo.bgImg
      }
      return sectionConfig[index] || {}
    },
    // 获取用户年度报告数据
    async getYearEndReport() {
      if (!this.userInfo?.mobile) {
        return
      }
      const { data } = await this.$http('business/getYearEndReport', { mobile: this.userInfo.mobile })
      const exist = !(data === null)
      const yearlyReportData = data || {}
      yearlyReportData.exist = exist
      this.yearlyReportData = yearlyReportData
    },
    // 抽取幸运签
    async getLuckySign() {
      if (!this.userInfo?.mobile) {
        return
      }
      const { data } = await this.$http('business/getLuckySign', {})
      this.luckySign = data || this.luckySign
    },
    // 开始求签
    startTheDraw() {
      if (this.intervalTime) {
        return
      }
      this.scrollindex !== 9 && (this.scrollindex = 9)
      this.drawAnimationStart()
      this.intervalTime = setInterval(async () => {
        await this.getLuckySign()
      }, 200)
      setTimeout(async () => {
        clearInterval(this.intervalTime)
        this.intervalTime = null
        this.drawAnimationStop()
      }, 1500)
    },
    // 文字转动动画开始
    drawAnimationStart() {
      this.drawAnimation = true
    },
    // 文字转动动画结束
    drawAnimationStop() {
      this.drawAnimation = false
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
      if (this.intervalTime || this.posterLoading) {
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
          console.error(e)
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
      const curSection = this.getCurSection(this.scrollindex)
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
            console.error(err)
            btnCollector('sale-tool-yearly-report-error', { error: err, type: 'canvasToTempFilePath' })
            Toast('海报生成异常')
            reject(err)
          }
        })
      })
    },
    getCurSectionText(ctx, getCaleSize) {
      // ctx.font = `bold 10px #ffffff`
      // ctx.fillText('text', left, top)
      ctx.textAlign = 'left'
      if (this.scrollindex === 1) {
        ctx.fillStyle = '#ffffff'
        ctx.font = `${Math.round(getCaleSize(53.33))}px PingFang`
        ctx.fillText('Hi~', getCaleSize(70.67), getCaleSize(967.33))
        ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
        ctx.fillText(`${this.userInfo.name ? this.userInfo.name : '游客'}`, getCaleSize(170), getCaleSize(967.33))

        ctx.font = `${Math.round(getCaleSize(36.33))}px PingFang`
        ctx.fillText('2023年3月1日，超级导购正式上线', getCaleSize(70.67), getCaleSize(1039.33))

        if (this.yearlyReportData.exist) {
          ctx.font = `bold ${Math.round(getCaleSize(25.62))}px PingFang`
          const sdate = this.yearlyReportData?.sdate ? formatDate(this.yearlyReportData.sdate, 'MM月dd日') : '12月01日'
          ctx.fillText(`${sdate}，你第一次登录了超级导购，`, getCaleSize(70.67), getCaleSize(1139.33))

          ctx.font = `${Math.round(getCaleSize(25.62))}px PingFang`
          const usedDate = this.yearlyReportData?.usedDate || '0'
          ctx.fillText(`我们相互陪伴了${usedDate}天。`, getCaleSize(70.67), getCaleSize(1180.33))
        } else {
          ctx.font = `bold ${Math.round(getCaleSize(25.62))}px PingFang`
          ctx.fillText('2023年', getCaleSize(70.67), getCaleSize(1139.33))
          ctx.font = `${Math.round(getCaleSize(25.62))}px PingFang`
          ctx.fillText('我们虽擦肩而过。', getCaleSize(170.67), getCaleSize(1139.33))
          ctx.font = `bold ${Math.round(getCaleSize(25.62))}px PingFang`
          ctx.fillText('2024年', getCaleSize(70.67), getCaleSize(1180.33))
          ctx.font = `${Math.round(getCaleSize(25.62))}px PingFang`
          ctx.fillText('我们将并肩而行。', getCaleSize(170.67), getCaleSize(1180.33))
        }

        ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
        ctx.fillText(`风里雨里，我们一直都在。`, getCaleSize(70.67), getCaleSize(1275.33))

        ctx.font = `${Math.round(getCaleSize(25.62))}px PingFang`
        ctx.fillText(`第一次打开超级导购是在哪里你还记得吗？`, getCaleSize(70.67), getCaleSize(1323.33))
      } else if (this.scrollindex === 2) {
        ctx.fillStyle = '#ffffff'
        ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
        ctx.fillText('这一年你使用了', getCaleSize(68.67), getCaleSize(226))

        ctx.fillStyle = '#F56215'
        ctx.font = `bold ${Math.round(getCaleSize(53.33))}px PingFang`
        const moduleCount = this.yearlyReportData?.moduleCount || '0'
        ctx.fillText(moduleCount, getCaleSize(300.67), getCaleSize(226))

        ctx.fillStyle = '#ffffff'
        ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
        const moduleCountSize = 300.67 + +`${moduleCount}`.length * (53.33 / 1.6)
        ctx.fillText('个功能模块', getCaleSize(moduleCountSize), getCaleSize(226))

        ctx.fillText('使用最多的功能是', getCaleSize(68.67), getCaleSize(288))

        ctx.fillStyle = '#F56215'
        ctx.font = `bold ${Math.round(getCaleSize(53.33))}px PingFang`
        const usedMostModuleName = this.yearlyReportData?.usedMostModuleName || '超级导购'
        ctx.fillText(usedMostModuleName, getCaleSize(339.67), getCaleSize(288))

        ctx.fillStyle = '#ffffff'
        ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
        ctx.fillText('这些功能因你而变得更有价值', getCaleSize(68.67), getCaleSize(368.67))
      } else if (this.scrollindex === 3) {
        const month = this.yearlyReportData?.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'MM') : '06'
        const day = this.yearlyReportData?.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'dd') : '01'
        ctx.fillStyle = '#F56215'
        ctx.font = `bold ${Math.round(getCaleSize(60.5))}px PingFang`
        ctx.fillText(month, getCaleSize(72), getCaleSize(225.33))
        ctx.fillText(day, getCaleSize(200), getCaleSize(225.33))

        ctx.fillStyle = '#ffffff'
        ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
        ctx.fillText('月', getCaleSize(150), getCaleSize(225.33))
        ctx.fillText('日是个难忘的日子，', getCaleSize(280), getCaleSize(225.33))

        const hour = this.yearlyReportData?.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'HH') : '12'
        const minute = this.yearlyReportData?.memorableLoginDate ? formatDate(this.yearlyReportData.memorableLoginDate, 'mm') : '30'
        ctx.fillStyle = '#F56215'
        ctx.font = `bold ${Math.round(getCaleSize(60.5))}px PingFang`
        ctx.fillText(hour, getCaleSize(72), getCaleSize(305.33))
        ctx.fillText(minute, getCaleSize(200), getCaleSize(305.33))

        ctx.fillStyle = '#ffffff'
        ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
        ctx.fillText('点', getCaleSize(150), getCaleSize(305.33))
        ctx.fillText('分还在使用超级导购，', getCaleSize(280), getCaleSize(305.33))

        ctx.fillStyle = '#ffffff'
        ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
        ctx.fillText('你努力工作的样子，真的很酷！', getCaleSize(66.67), getCaleSize(388.67))
      } else if (this.scrollindex === 4) {
        if (this.qiankeInfo.level === 0) {
          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(25.63))}px PingFang`
          ctx.fillText('转发即可获客，已经有', getCaleSize(67.33), getCaleSize(233.33))

          ctx.fillStyle = '#F56215'
          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText('10000+', getCaleSize(67.33), getCaleSize(315))

          ctx.fillStyle = '#333333'
          ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('家人', getCaleSize(353.33), getCaleSize(315))
          ctx.fillText('获得了更多潜在客户，你也来试试吧~', getCaleSize(67.33), getCaleSize(372))
        } else {
          ctx.fillStyle = '#333333'
          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText('泰酷辣！', getCaleSize(67.33), getCaleSize(233.33))

          ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
          ctx.fillText('累计获得了', getCaleSize(67.33), getCaleSize(323.33))

          const qiankeNums = +this.yearlyReportData?.qiankeNums || '0'
          let color = '#cf995c'
          if (qiankeNums > 0 && qiankeNums <= 10) {
            color = '#cf995c'
          } else if (qiankeNums > 10 && qiankeNums <= 20) {
            color = '#9a5b0e'
          } else if (qiankeNums > 20) {
            color = '#365680'
          }
          ctx.fillStyle = color
          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText(qiankeNums, getCaleSize(230.33), getCaleSize(323.33))

          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
          const qiankeNumsSize = 230.33 + +`${qiankeNums}`.length * (80 / 1.6)
          ctx.fillText('名潜客。', getCaleSize(qiankeNumsSize), getCaleSize(323.33))
        }
      } else if (this.scrollindex === 5) {
        if (this.caseInfo.level === 0) {
          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('每位家人都可以', getCaleSize(67.33), getCaleSize(224.67))
          ctx.fillText('啦，', getCaleSize(549), getCaleSize(224.67))

          ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('上传本地案例', getCaleSize(326.27), getCaleSize(224.67))

          ctx.font = `bold ${Math.round(getCaleSize(53.33))}px PingFang`
          ctx.fillText('你也来试试吧~', getCaleSize(67.33), getCaleSize(304.67))
        } else {
          ctx.fillStyle = '#ffffff'
          ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
          ctx.fillText('今年累计上传了', getCaleSize(66.67), getCaleSize(314.67))

          const caseNums = +this.caseInfo?.caseNums || '0'
          ctx.fillStyle = '#FFD526'
          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText('超给力！', getCaleSize(66.67), getCaleSize(234.67))

          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText(caseNums, getCaleSize(304.21), getCaleSize(314.67))

          ctx.fillStyle = '#ffffff'
          ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
          const caseNumsSize = 309.21 + +`${caseNums}`.length * (80 / 1.6)
          ctx.fillText('套案例，', getCaleSize(caseNumsSize), getCaleSize(314.67))

          ctx.font = `${Math.round(getCaleSize(32.03))}px PingFang`
          ctx.fillText('为本商场案例库搭建做出了', getCaleSize(66.67), getCaleSize(430))
          ctx.fillText('的贡献！', getCaleSize(484.36), getCaleSize(531.33))

          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText('伟大且卓越', getCaleSize(66.67), getCaleSize(531.33))
        }
      } else if (this.scrollindex === 6) {
        if (this.shareInfo?.level === 0) {
          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('每日朋友圈，精品案例，', getCaleSize(68), getCaleSize(224.67))
          ctx.fillText('品牌实力都可以转发哦，', getCaleSize(68), getCaleSize(284.67))

          ctx.fillStyle = '#F56215'
          ctx.font = `bold ${Math.round(getCaleSize(53.33))}px PingFang`
          ctx.fillText('转发即获客，', getCaleSize(68), getCaleSize(390))

          ctx.fillStyle = '#333333'
          ctx.font = `bold ${Math.round(getCaleSize(53.33))}px PingFang`
          ctx.fillText('快来试试吧~', getCaleSize(380), getCaleSize(390))
        } else {
          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('今年累计分享了', getCaleSize(70), getCaleSize(234.67))

          const shareCount = this.shareInfo?.shareCount || '0'
          ctx.fillStyle = '#F56215'
          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText(shareCount, getCaleSize(70), getCaleSize(334))

          ctx.fillStyle = '#333333'
          ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
          const shareCountSize = 70 + +`${shareCount}`.length * (80 / 1.6)
          ctx.fillText('次', getCaleSize(shareCountSize), getCaleSize(334))

          ctx.font = `${Math.round(getCaleSize(28))}px PingFang`
          ctx.fillText('每日朋友圈，精品案例，视频证书都可以转发哦～', getCaleSize(70), getCaleSize(431))

          ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('分享达人非你莫属，', getCaleSize(70), getCaleSize(510))
        }
      } else if (this.scrollindex === 7) {
        if (this.activityInfo.level === 0) {
          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('不但可以参加集团活动，优惠宝手机端', getCaleSize(68), getCaleSize(224.67))
          ctx.fillText('还能', getCaleSize(68), getCaleSize(294.67))

          ctx.fillStyle = '#F56215'
          ctx.font = `bold ${Math.round(getCaleSize(53.33))}px PingFang`
          ctx.fillText('创建商场本地活动哟，', getCaleSize(145), getCaleSize(294.67))

          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('简直不要太方便~', getCaleSize(68), getCaleSize(377.33))
        } else {
          ctx.fillStyle = '#333333'
          ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('今年累计参加了', getCaleSize(70), getCaleSize(234.67))

          const activityCount = this.activityInfo?.activityCount || '0'
          ctx.fillStyle = '#F56215'
          ctx.font = `bold ${Math.round(getCaleSize(80))}px PingFang`
          ctx.fillText(activityCount, getCaleSize(70), getCaleSize(320))

          ctx.fillStyle = '#333333'
          ctx.font = `bold ${Math.round(getCaleSize(36.61))}px PingFang`
          const shareCountSize = 70 + +`${activityCount}`.length * (80 / 1.6)
          ctx.fillText('场线上活动，', getCaleSize(shareCountSize), getCaleSize(320))

          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('授予', getCaleSize(68), getCaleSize(436))

          ctx.fillStyle = '#F56215'
          ctx.font = `bold ${Math.round(getCaleSize(66.67))}px PingFang`
          ctx.fillText('活动积极份子', getCaleSize(148), getCaleSize(436))

          ctx.fillStyle = '#333333'
          ctx.font = `${Math.round(getCaleSize(36.61))}px PingFang`
          ctx.fillText('称号', getCaleSize(553), getCaleSize(436))
        }
      } else if (this.scrollindex === 9) {
        // const top = this.posterHeight / 2 - 130.99 * 0.9
        const top = 700
        ctx.fillStyle = '#C83A29'
        ctx.font = `${Math.round(getCaleSize(130.99))}px ysbth`
        for (let i = 0; i < this.luckySignList.length; i++) {
          ctx.fillText(this.luckySignList[i], getCaleSize(313), getCaleSize(top + 130.99 * i))
        }
      }
    },
    // 取消保存
    // cancelPoster() {
    //   this.posterShow = false
    // },
    // 保存到相册
    async confirmSavePoster() {
      this.$showLoading('正在保存图片')
      const { status } = await this.handleDownloadFile(this.posterUrl)
      this.$hideLoading()
      if (!status) {
        return
      }
      // this.cancelPoster()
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
    loadFontFace() {
      return new Promise((resolve, reject) => {
        wx.loadFontFace({
          family: 'ysbth',
          source: 'url("https://mtdsosscdn.oppein.com/MTDS/sale-tool-frontend/custom-font/ysbth.ttf")',
          scopes: ['webview', 'native'],
          success: (rs) => {
            resolve(rs)
          },
          fail: (err) => {
            reject(err)
          }
        })
      })
    }
  },
  async onLoad() {
    this.$showLoading('正在生成报告...')
    await this.loadFontFace()
    await waitForUserInfo()
    this.getLuckySign()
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
.pages__yearly-report-2023 {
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
    left: 0;
    right: 0;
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
  .section-content {
    position: absolute;
    right: 0;
  }
  .text-format-1 {
    width: 80rpx;
    text-align: center;
    display: inline-block;
  }
  .section-content1 {
    bottom: 276rpx;
    left: 67.33rpx;
    color: #ffffff;
    font-weight: 400;
    font-size: 25.62rpx;
    .emphasis1 {
      font-weight: 500;
      font-size: 36.61rpx;
    }
    .emphasis1-1 {
      font-weight: 400;
      font-size: 53.33rpx;
    }
    .emphasis1-2 {
      font-weight: bold;
      font-size: 80rpx;
    }
  }
  .section-content2 {
    top: 226rpx;
    left: 68.67rpx;
    color: #ffffff;
    letter-spacing: 2rpx;
    font-weight: 400;
    font-size: 32.03rpx;
    .emphasis2 {
      color: #f56215;
      font-weight: 500;
      font-size: 53.33rpx;
    }
    .emphasis2-1 {
      color: #ffffff;
      font-weight: 400;
      font-size: 36.61rpx;
    }
  }
  .section-content4 {
    top: 213.33rpx;
    left: 67.33rpx;
    .emphasis4 {
      color: #333333;
      font-weight: 400;
      font-size: 25.63rpx;
    }
    .emphasis4-1 {
      color: #333333;
      font-weight: 500;
      font-size: 36.61rpx;
    }
    .emphasis4-2 {
      color: #f56215;
      font-weight: bole;
      font-size: 80rpx;
      text-align: left;
    }
    .emphasis4-2-1 {
      color: #333333;
      font-weight: bold;
      font-size: 36.61rpx;
      margin-top: 28rpx;
    }
    .emphasis4-3 {
      font-family: 'ysbth';
      color: #333333;
      font-size: 80rpx;
    }
    .emphasis4-4 {
      color: #333333;
      font-weight: 400;
      font-size: 32.03rpx;
    }
    .emphasis4-5 {
      color: #cf995c;
      font-weight: 500;
      font-size: 53.33rpx;
    }
  }
  .section-content5 {
    left: 64rpx;
    top: 166rpx;
    .emphasis5 {
      color: #333333;
      font-weight: 400;
      font-size: 36.61rpx;
    }
    .emphasis5-1 {
      color: #333333;
      font-weight: 500;
      font-size: 36.61rpx;
    }
    .emphasis5-2 {
      color: #333333;
      font-weight: bold;
      font-size: 53.33rpx;
      margin-top: 24rpx;
    }
    .emphasis5-3 {
      color: #ffd526;
      font-weight: bold;
      font-size: 80rpx;
    }
    .emphasis5-4 {
      color: #ffffff;
      font-weight: 400;
      font-size: 32.03rpx;
    }
    .emphasis5-5 {
      color: #ffd526;
      font-weight: 500;
      font-size: 53.33rpx;
    }
    .emphasis5-6,
    .emphasis5-7 {
      color: #ffffff;
      font-weight: 400;
      font-size: 36.61rpx;
    }
    .emphasis5-6 {
      margin-top: 61.33rpx;
    }
    .emphasis5-7 {
      margin-top: 17.33rpx;
    }
    .emphasis5-8 {
      color: #ffffff;
      font-weight: bold;
      font-size: 80rpx;
    }
  }
  .section-content6 {
    left: 68rpx;
    top: 224.67rpx;
    .emphasis6 {
      color: #333333;
      font-weight: 400;
      font-size: 36.61rpx;
    }
    .emphasis6-1 {
      color: #333333;
      font-weight: bold;
      font-size: 53.33rpx;
      margin-top: 36rpx;
    }
    .emphasis6-2 {
      color: #f56215;
    }
    .emphasis6-3 {
      color: #333333;
      font-weight: 500;
      font-size: 36.61rpx;
    }
    .emphasis6-4 {
      color: #f56215;
      font-weight: bold;
      font-size: 80rpx;
    }
    .emphasis6-5 {
      color: #333333;
      font-weight: 400;
      font-size: 28rpx;
      margin-top: 77.33rpx;
    }
  }
  .section-content7 {
    left: 67.33rpx;
    top: 224.67rpx;
    .emphasis7 {
      color: #333333;
      font-weight: 400;
      font-size: 36.61rpx;
    }
    .emphasis7-1 {
      color: #f56215;
      font-weight: bold;
      font-size: 53.33rpx;
    }
    .emphasis7-2 {
      color: #333333;
      font-weight: 500;
      font-size: 36.61rpx;
    }
    .emphasis7-3 {
      color: #f56215;
      font-weight: bold;
      font-size: 80rpx;
    }
    .emphasis7-4 {
      color: #333333;
      font-weight: 400;
      font-size: 36.61rpx;
    }
    .emphasis7-5 {
      color: #f56215;
      font-weight: bold;
      font-size: 66.67rpx;
    }
  }
  .section-content8 {
    left: 0;
    bottom: 134rpx;
    width: 398.67rpx;
    margin: auto;
  }
  .section-content9 {
    left: 50rpx;
    bottom: 113rpx;
    .save-btn {
      width: 200rpx;
    }
    .again-draw {
      width: 274rpx;
    }
  }
  .foote-save {
    position: absolute;
    left: 61.33rpx;
    bottom: 123rpx;
    .save-btn {
      width: 180rpx;
    }
  }
  .shangshangqian {
    position: absolute;
    top: 50%;
    left: 0;
    right: 0;
    margin: auto;
    transform: translateY(-44%);
    color: #c83a29;
    font-family: 'ysbth';
    line-height: 110rpx;
    width: 100rpx;
    font-size: 100rpx;
    .text-rotator {
      display: inline-block;
      perspective: 1000px; /* 添加透视效果，使3D旋转生效 */
    }
    &.active {
      .text-rotator {
        animation: rotateYText 0.15s infinite; /* 调整动画时长和速度，"infinite"表示无限循环 */
      }
    }
  }

  // .yearly-report-popup-panel {
  //   position: relative;
  //   overflow: hidden;
  //   .yearly-report-poster {
  //     overflow: auto;
  //     max-height: 100vh;

  //     .btn-group {
  //       margin-top: 35rpx;
  //       display: flex;
  //       box-sizing: border-box;
  //       justify-content: center;
  //       color: #ffffff;
  //       text-align: center;
  //     }
  //     .post-cancel-btn {
  //       line-height: 80rpx;
  //       width: 150rpx;
  //       border-radius: 40rpx;
  //       border: solid 1rpx #fff;
  //       background: none;
  //       margin-right: 24rpx;
  //     }
  //     .post-save-btn {
  //       line-height: 80rpx;
  //       width: 350rpx;
  //       border-radius: 40rpx;
  //       background: linear-gradient(45deg, #4979e8, #3454db);
  //       font-weight: 500;
  //       font-size: 30rpx;
  //     }
  //   }
  // }
  // 淡入
  @keyframes fadein {
    0% {
      opacity: 0;
    }
    100% {
      opacity: 1;
    }
  }

  // 文字旋转效果
  @keyframes rotateYText {
    0% {
      transform: rotateY(0deg);
    }
    100% {
      transform: rotateY(360deg); /* 根据需要调整旋转角度 */
    }
  }
  .animation-breathe {
    transform: translateZ(0);
    backface-visibility: hidden;
    perspective: 1000;
    animation: breathe 1s linear infinite;
  }
  // 呼吸效果
  @keyframes breathe {
    from {
      transform: scale(1);
    }
    50% {
      transform: scale(0.93);
    }
    to {
      transform: scale(1);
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
