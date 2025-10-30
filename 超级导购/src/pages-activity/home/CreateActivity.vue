<template>
  <div class="main" :style="{ paddingTop: '24rpx' }">
    <div class="notice-tips">
      <div v-if="!adminName">
        活动线上收款可由本场活动商场经管在手机优惠宝小程序员工后台进行提现至微信零钱
        <span class="guide" @click="getFullImage(2)">查看指引</span>
      </div>
      <div v-else>
        商场已注册特约商户，活动收款将直接进到商场特约商户（无需总部返款），由特约商户超管{{ adminName }}扫码提现至绑定银行卡，点击
        <span class="download" @click="downLoadGuide">下载【特约商户提现操作.pptx】</span>
      </div>
    </div>
    <div class="card">
      <sl-cell title="主办经销商" :border="true" required>
        <view @click="onShowAddOperatorOrg">
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            suffixIcon="arrow-right"
            v-model="formData.operatorOrgNo"
            disabled
            placeholder="请选择主办经销商"
          />
        </view>
      </sl-cell>
      <sl-cell title="参与经销商" :border="true" required>
        <view @click="toPermissionSetting('yes')">
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            suffixIcon="arrow-right"
            v-model="formData.joinOrgsNo"
            disabled
            placeholder="请选择参与经销商"
          />
        </view>
      </sl-cell>
      <sl-cell title="活动名称" :border="true" required>
        <u-input size="mini" border="none" inputAlign="right" v-model="formData.activityName" clearable placeholder="请输入活动名称" />
      </sl-cell>
      <sl-cell title="" :border="true" titleWidth="230rpx" required>
        <view slot="title" @click="handleModal(1, '')">
          <u-text suffixIcon="question-circle" :iconStyle="{ color: '#999999' }" text="是否正式活动"></u-text>
        </view>
        <view>
          <u-radio-group activeColor="#f19048" :value="formData.visibility" @input="visibilityChange">
            <u-radio shape="circle" :name="0" label="正式活动" :customStyle="{ marginRight: '20rpx' }"></u-radio>
            <u-radio shape="circle" :name="1" label="测试活动"></u-radio>
          </u-radio-group>
        </view>
      </sl-cell>
      <sl-cell title="开始时间" :border="true" required>
        <view @click="showPicker('time', 'startTime')">
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            suffixIcon="arrow-down"
            v-model="formData.startTime"
            disabled
            placeholder="请选择开始时间"
          />
        </view>
      </sl-cell>
      <sl-cell title="结束时间" :border="true" required>
        <view @click="showPicker('time', 'endTime')">
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            suffixIcon="arrow-down"
            v-model="formData.endTime"
            disabled
            placeholder="请选择结束时间"
          />
        </view>
      </sl-cell>
      <sl-cell title="核销截止时间" :border="true" required v-if="isSellCard || isCoupon">
        <view @click="showPicker('time', 'validEndDate')">
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            suffixIcon="arrow-down"
            v-model="formData.validEndDate"
            disabled
            placeholder="请选择核销截止时间"
          />
        </view>
      </sl-cell>
      <u-datetime-picker
        v-if="showTimePicker"
        mode="datetime"
        v-model="formData[currentTimeField]"
        :show="showTimePicker"
        @close="showTimePicker = false"
        @cancel="showTimePicker = false"
        @confirm="chooseTime"
      ></u-datetime-picker>
    </div>
    <div class="card" v-if="isSellCard">
      <sl-cell title="售卡售价" :border="true" required>
        <view>
          <u-input size="mini" border="none" inputAlign="right" v-model="formData.price" clearable placeholder="请输入售卡售价" />
        </view>
      </sl-cell>
      <sl-cell title="售卡总剩余库存" :border="true" required>
        <view>
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            v-model="formData.cardStock"
            :disabled="isPublished"
            clearable
            placeholder="请输入售卡总剩余库存"
            @input="inputData($event, 'cardStock')"
          />
        </view>
      </sl-cell>
      <sl-cell title="更新库存" :border="true" v-if="isEdit">
        <view class="tips-field">
          <u-input size="mini" border="none" inputAlign="right" v-model="formData.plusStock" clearable placeholder="请输入更新库存" />
          <view class="tips">加库存填正数，减库存填负数</view>
        </view>
      </sl-cell>
      <sl-cell title="已售虚拟值" :border="true">
        <view>
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            v-model="formData.fakeSales"
            clearable
            placeholder="请输入已售虚拟值"
            @input="inputData($event, 'fakeSales')"
          />
        </view>
      </sl-cell>
      <sl-cell :border="true" required>
        <view slot="title" @click="getFullImage(0)">
          <u-text prefixIcon="question-circle" :iconStyle="{ color: '#999999' }" text="售卡奖励"></u-text>
        </view>
        <view>
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            v-model="formData.activityCardRewardMoney"
            clearable
            placeholder="请输入售卡奖励"
          ></u-input>
        </view>
      </sl-cell>
    </div>
    <div class="card" v-if="isCoupon">
      <sl-cell title="优惠券总库存" :border="true" required>
        <view>
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            v-model="formData.couponStock"
            disabled
            placeholder="请输入优惠券总库存"
            @input="inputData($event, 'couponStock')"
          />
        </view>
      </sl-cell>
      <sl-cell title="已领取虚拟值" :border="true">
        <view>
          <u-input
            size="mini"
            border="none"
            inputAlign="right"
            v-model="formData.fakeSales"
            clearable
            placeholder="请输入已领取虚拟值"
            @input="inputData($event, 'fakeSales')"
          />
        </view>
      </sl-cell>
      <sl-cell title="更新库存" :border="true">
        <view class="tips-field">
          <u-input size="mini" border="none" inputAlign="right" v-model="formData.plusStock" clearable placeholder="请输入更新库存" />
          <view class="tips">加库存填正数，减库存填负数</view>
        </view>
      </sl-cell>
    </div>
    <div class="card" v-if="currentDownLoadInfo.activityTemplateMaterial.length">
      <sl-cell title="活动模板物料" :border="true">
        <view class="download" @click="showDownLoad = true">
          <img :src="imgList[1]" mode="widthFix" />
          <span class="orange">去下载</span>
        </view>
      </sl-cell>
      <!-- <u-input label="" label-width="200" inputAlign="right" :="true">
        <template slot="right">
          <div class="download" @click="showDownLoad = true">
            <img :src="imgList[1]" mode="widthFix" />
            <span class="orange">去下载</span>
          </div>
        </template>
      </u-input> -->
    </div>
    <div class="card">
      <div class="field-title">{{ isSellCard ? '售卡主图' : isCoupon ? '优惠券主图' : '主图' }}</div>
      <div class="upload-block">
        <sl-upload v-model="formData.activityCarouselPicture" :maxCount="5"></sl-upload>
        <div class="upload-tips">建议尺寸1:1，仅限上传5MB以内的图片（最多5张）</div>
      </div>
      <div class="field-title">宣传视频</div>
      <div class="upload-block">
        <sl-upload
          v-if="!formData.advertVideo.length"
          v-model="formData.advertVideo"
          accept="video"
          :maxCount="1"
          @click.native.stop="onPreviewImage()"
        ></sl-upload>
        <div v-else class="video-block">
          <video class="video" :src="getVideoUrl(formData.advertVideo)" :style="videoStyle" @loadedmetadata="videoLoad"></video>
          <view class="icon-delete"><u-icon name="close-circle-fill" size="30" color="#ACACAC" @click="onDeleteVideo"></u-icon></view>
          <!-- <div class="preview" @click="onPreviewImage()">预览</div> -->
        </div>
        <div class="upload-tips">仅限上传50MB以内的视频(最多1个)</div>
      </div>
      <template v-if="isSellCard || isCoupon">
        <div class="field-title">{{ isSellCard ? '售卡详情' : '使用规则' }}</div>
        <div class="textarea noBorder">
          <u-textarea
            v-model="formData.detailText"
            placeholder="请输入内容"
            v-if="isSellCard"
            height="100"
            border="surround"
            maxlength="1000"
          />
          <u-textarea
            v-model="formData.content"
            placeholder="请输入内容"
            v-else-if="isCoupon"
            height="100"
            border="surround"
            maxlength="1000"
          />
        </div>
        <div class="upload-block">
          <sl-upload v-model="formData.detailImages" :maxCount="5"></sl-upload>
          <div class="upload-tips">仅限上传5MB以内的图片（最多5张）</div>
        </div>
      </template>
      <div class="field-title">
        <span>服务承诺</span>
        <div class="switch">
          <span>是否显示</span>
          <u-switch v-model="formData.insurePromiseEnable" active-color="#F19048" size="30"></u-switch>
        </div>
      </div>
      <div class="textarea">
        <u-textarea v-model="formData.insurePromiseContent" height="100" border="surround" maxlength="500" />
      </div>
      <template v-if="!isSellCard && !isCoupon">
        <div class="field-title">广告位</div>
        <div class="upload-block">
          <sl-upload v-model="formData.advertImages" :maxCount="5"></sl-upload>
          <div class="upload-tips">仅限上传5MB以内的图片（最多5张）</div>
        </div>
      </template>
    </div>
    <template v-if="!isSellCard && !isCoupon">
      <div class="field-title-2" @click="showFakeData = !showFakeData">
        <span>虚拟值设置</span>
        <u-icon :name="showFakeData ? 'arrow-up' : 'arrow-down'" color="#BBBBBB" size="34"></u-icon>
      </div>
      <div class="card" v-if="showFakeData">
        <sl-cell title="报名虚拟基数" :border="true">
          <view>
            <u-input
              size="mini"
              border="none"
              inputAlign="right"
              v-model="formData.signUpVirtualAmount"
              clearable
              placeholder="请输入报名虚拟基数"
              @input="inputData($event, 'signUpVirtualAmount')"
            >
              <view slot="suffix">人</view>
            </u-input>
          </view>
        </sl-cell>
        <sl-cell title="分享虚拟基数" :border="true">
          <view>
            <u-input
              size="mini"
              border="none"
              inputAlign="right"
              v-model="formData.shareVirtualAmount"
              clearable
              placeholder="请输入分享虚拟基数"
              @input="inputData($event, 'shareVirtualAmount')"
            >
              <view slot="suffix">人</view>
            </u-input>
          </view>
        </sl-cell>
        <sl-cell title="浏览虚拟基数" :border="true">
          <view>
            <u-input
              size="mini"
              border="none"
              inputAlign="right"
              v-model="formData.browseVirtualAmount"
              clearable
              placeholder="请输入浏览虚拟基数"
              @input="inputData($event, 'browseVirtualAmount')"
            >
              <view slot="suffix">人</view>
            </u-input>
          </view>
        </sl-cell>
      </div>
    </template>
    <div class="field-title-2" @click="showMoreData = !showMoreData">
      <span>更多设置</span>
      <u-icon :name="showMoreData ? 'arrow-up' : 'arrow-down'" color="#BBBBBB" size="26"></u-icon>
    </div>
    <div class="card" v-if="showMoreData">
      <sl-cell title="经销商管理员" :border="true" required>
        <view class="op-p-l-30 op-p-r-30" @click="toPermissionSetting('no')">
          <u-text suffixIcon="arrow-right"></u-text>
        </view>
      </sl-cell>
      <sl-cell title="超级管理员" :border="true" required>
        <view class="op-p-l-30 op-p-r-30" @click="toSuperManage">
          <u-text suffixIcon="arrow-right"></u-text>
        </view>
      </sl-cell>
      <sl-cell title="模板布局" :border="true" required>
        <view>
          <radio-group @change="templateLayoutChange">
            <div class="color-list">
              <div>
                <radio :value="0" :checked="0 == formData.templateLayout" color="#F58E18" style="transform: scale(0.9)" />
                <span>平面版</span>
              </div>
              <div>
                <radio :value="1" :checked="1 == formData.templateLayout" color="#F58E18" style="transform: scale(0.9)" />
                <span>立体版</span>
              </div>
            </div>
          </radio-group>
        </view>
      </sl-cell>
      <sl-cell title="皮肤颜色" :border="true" required>
        <view style="overflow-x: scroll">
          <radio-group @change="colorChange">
            <div class="color-list">
              <div v-for="item in colorList" :key="item.value">
                <radio
                  :value="item.value"
                  :checked="item.value == formData.backgroundColor"
                  color="#F58E18"
                  style="transform: scale(0.9)"
                />
                <span class="color-block" :style="{ backgroundColor: item.color }"></span>
              </div>
            </div>
          </radio-group>
        </view>
      </sl-cell>
      <sl-cell title="是否需要报名备注" titleWidth="220rpx" :border="true">
        <view @click="showSignupRemarkConfig = true">
          <u-input size="mini" v-model="signupLabel" border="none" inputAlign="right" suffixIcon="arrow-right" disabled placeholder="" />
        </view>
      </sl-cell>
      <u-picker
        :show="showSignupRemarkConfig"
        :columns="[signupRemarkConfigs]"
        :defaultIndex="[signupRemarkIndex]"
        keyName="label"
        @confirm="changeRemarkType"
        @cancel="showSignupRemarkConfig = false"
      ></u-picker>
      <sl-cell title="报名备注提示" :isBlock="true" :border="true">
        <div class="textarea">
          <u-textarea
            v-model="formData.signupRemark"
            placeholder="填写小程序报名时默认的备注提示文案（100字内），如请输入您的小区名称"
            maxlength="100"
          />
        </div>
      </sl-cell>
    </div>
    <div class="footer-wrap">
      <u-button
        text="保存"
        :customStyle="{
          width: '339rpx',
          height: '98rpx',
          fontSize: '36rpx',
          margin: '0 12rpx',
          borderRadius: '8rpx',
          color: isPublished ? '#ffffff' : '#333333',
          backgroundColor: isPublished ? '#F19048' : '#ffffff'
        }"
        @click="save"
      ></u-button>
      <u-button
        text="保存并发布"
        iconColor="#F19048"
        :customStyle="{
          width: '339rpx',
          height: '98rpx',
          fontSize: '36rpx',
          margin: '0 12rpx',
          borderRadius: '8rpx',
          backgroundColor: '#F19048',
          color: '#ffffff'
        }"
        @click="save(true)"
      ></u-button>
    </div>
    <u-popup :show="showPreviewVideo" mode="bottom" closeable @close="showPreviewVideo = false">
      <PreviewVideo v-if="showPreviewVideo" :url="previewVideoUrl" @close="showPreviewVideo = false"></PreviewVideo>
    </u-popup>
    <u-popup :show="showAddOperatorOrg" mode="center" :radius="12" closeable @close="showAddOperatorOrg = false">
      <SearchOperatorOrgDialog @confirm="operatorOrgConfirm"></SearchOperatorOrgDialog>
    </u-popup>
    <u-popup :show="showRewardTips" mode="center" :radius="12" closeable @close="showRewardTips = false" :safeAreaInsetBottom="false">
      <div :class="imgIndex !== 0 ? 'rewardTips' : ''">
        <img :src="fullImage" mode="widthFix" />
      </div>
    </u-popup>
    <u-popup :show="showDownLoad" mode="center" closeable @close="showDownLoad = false">
      <DownLoadTemplateMaterial
        :downLoadInfo="currentDownLoadInfo"
        @close="showDownLoad = false"
        :imgAddr="imgNoCdn"
      ></DownLoadTemplateMaterial>
    </u-popup>
    <u-popup :show="isShowProgress" mode="center" closeable @close="isShowProgress = false">
      <div class="progress-box">
        <div class="text">文件下载中，请稍后......</div>
        <progress :percent="progress" show-info stroke-width="3" />
      </div>
    </u-popup>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import CreateActivityMixin from '../static/CreateActivityMixin'
import userCenterActivity from '../static/userCenterActivity'
import { formatDate, handlePath } from '@/utils/tools'
import { getDate } from '../static/tools'
import { isMoney } from '../static/validate'
import SearchOperatorOrgDialog from '../components/SearchOperatorOrgDialog.vue'
import DownLoadTemplateMaterial from '../components/DownLoadTemplateMaterial.vue'
import PreviewVideo from '../components/PreviewVideo.vue'
export default {
  name: 'CreateActivity',
  components: {
    SearchOperatorOrgDialog,
    PreviewVideo,
    DownLoadTemplateMaterial
  },
  mixins: [CreateActivityMixin, userCenterActivity],
  data() {
    return {
      showDownLoad: false,
      currentDownLoadInfo: {
        activityTemplateMaterial: [],
        activityTemplateName: ''
      },
      nulVal: '',
      disabledSave: false,
      activityId: '',
      activityDetail: null,
      showAddOperatorOrg: false,
      showPreviewVideo: false,
      // imgAddr: this.imgCdn,
      sellCardDetail: null,
      couponDetail: null,
      showMoreData: false,
      imgList: [
        handlePath('oppeinAI/32lovehome/promotionTools/brand/sell-card-reward-tips_back.png', null, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/template-material-icon.png', null, true),
        handlePath('oppeinAI/32lovehome/promotionTools/brand/unregisteredMerchant.png', null, true)
      ],
      fullImage: '',
      formData: {
        activityName: '',
        joinOrgsNo: '',
        startTime: '',
        endTime: '',
        validEndDate: '',
        activityCarouselPicture: [],
        advertVideo: [],
        advertImages: [],
        insurePromiseEnable: true,
        insurePromiseContent: '全年最低价，发现更低价全款退回\n' + '郑重承诺，所有产品均为厂家正品\n' + '拍下后，不满意，7天无理由退款',
        adverts: [],
        backgroundColor: 0,
        operatorOrgNo: '',
        operatorOrgId: '',
        operatorBrandId: null,
        operatorCategoryId: null,
        signUpVirtualAmount: 0,
        shareVirtualAmount: 0,
        browseVirtualAmount: 0,
        price: null,
        cardStock: null,
        couponStock: null,
        fakeSales: null,
        activityCardRewardMoney: null,
        detailText: '',
        content: '',
        detailImages: [],
        plusStock: 0,
        templateLayout: 0,
        signupRemarkConfig: 'NOT_REQUIRE',
        signupRemark: '',
        visibility: ''
      },
      isEdit: false,
      activityUiVO: null,
      showFakeData: false,
      previewVideoUrl: '',
      videoHeight: '',
      currentTimeField: 'startTime',
      showTimePicker: false,
      isSellCard: false,
      isCoupon: false,
      disabled: false,
      showRewardTips: false,
      fromAccountList: false,
      colorList: [
        {
          name: '红',
          label: 'red',
          value: 0,
          color: '#ff4f3c'
        },
        // {
        //   name: '新年红',
        //   label: 'newYearRed',
        //   value: 3,
        //   color: '#8B2214',
        // },
        {
          name: '紫色',
          label: 'purple',
          value: 5,
          color: '#443B5A'
        },
        {
          name: '绿色',
          label: 'green',
          value: 6,
          color: '#2A4646'
        },
        {
          name: '黑金',
          label: 'blackGold',
          value: 4,
          color: '#474847'
        }
      ],
      showSignupRemarkConfig: false,
      signupRemarkIndex: 0,
      signupLabel: '不需要客户填写报名备注',
      signupRemarkConfigs: [
        {
          label: '不需要客户填写报名备注',
          value: 'NOT_REQUIRE'
        },
        {
          label: '需要客户填写备注且必填',
          value: 'REQUIRE'
        },
        {
          label: '需要客户填写备注且非必填',
          value: 'OPTIONAL'
        }
      ],
      isShowProgress: false,
      progress: 0,
      adminName: '',
      imgIndex: null
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'activityDetailInfo']),
    videoStyle() {
      return this.videoHeight ? `height:${this.videoHeight}px` : ''
    },
    isPublished() {
      return this.activityDetailInfo && this.activityDetailInfo?.activityBaseVo?.status
    },
    noBusinessAccount() {
      return this.formData.operatorOrgId && !this.formData.operatorBrandId
    },
    isOppeinStaff() {
      return this.fromAccountList && this.userInfo ? this.userInfo.orgId === 1 : false
    }
  },
  onShow() {
    if (this.activityDetailInfo && this.activityDetailInfo?.activityAuthorityVo?.activityParticipatorAgencyItemVos) {
      this.formData.joinOrgsNo = this.activityDetailInfo?.activityAuthorityVo?.activityParticipatorAgencyItemVos.map((item) => item.orgNo)
      this.formData.joinOrgsNo = [...new Set(this.formData.joinOrgsNo)].join(',')
    }
  },
  watch: {
    'formData.templateLayout'(val) {
      if (val === 0) {
        this.colorList = [
          {
            name: '红',
            label: 'red',
            value: 0,
            color: '#ff4f3c'
          },
          {
            name: '紫色',
            label: 'purple',
            value: 5,
            color: '#443B5A'
          },
          {
            name: '绿色',
            label: 'green',
            value: 6,
            color: '#2A4646'
          },
          {
            name: '黑金',
            label: 'blackGold',
            value: 4,
            color: '#474847'
          }
        ]
      } else {
        this.colorList = [
          {
            name: '新年红',
            label: 'newYearRed',
            value: 3,
            color: '#8B2214'
          }
        ]
      }
      this.formData.backgroundColor = this.colorList[0].value
    }
  },
  onLoad(query) {
    this.fromAccountList = query.fromAccountList ? JSON.parse(query.fromAccountList) : false
    this.isEdit = query.isEdit ? JSON.parse(query.isEdit) : false
    this.isEdit ? uni.setNavigationBarTitle({ title: '编辑活动' }) : uni.setNavigationBarTitle({ title: '创建活动' })
    // this.$basic.setImgAddress(`promotionTools/brand/`, this.imgList, false) navigationBarTitleText
    this.activityId = query.activityId
    this.getActivityInfo(query.activityId)
  },
  methods: {
    getFullImage(index) {
      this.imgIndex = index
      this.fullImage = this.imgNoCdn + 'oppeinAI/32lovehome/promotionTools/brand/' + this.imgList[index]
      this.showRewardTips = true
    },
    getVideoUrl(advertVideo = []) {
      if (!advertVideo.length) {
        return ''
      }
      const url = advertVideo[0].url
      return url && url.includes('http') ? url : `${this.imgNoCdn}${url}`
    },
    downLoadGuide() {
      const downloadTask = uni.downloadFile({
        url: `${this.imgCdn}/oppeinAI/32lovehome/backend/特约商户提现操作.pptx`, //下载地址接口返回
        success: (data) => {
          if (data.statusCode === 200) {
            this.isShowProgress = false
            //文件保存到本地
            uni.saveFile({
              tempFilePath: data.tempFilePath, //临时路径
              success: (saveRes) => {
                this.isShowProgress = false
                uni.showModal({
                  title: '提示',
                  content: '文件已保存：' + saveRes.savedFilePath,
                  cancelText: '我知道了',
                  confirmText: '打开文件',
                  success: function (res) {
                    if (res.confirm) {
                      uni.openDocument({
                        filePath: saveRes.savedFilePath,
                        success: (sus) => {
                          console.log('成功打开')
                        }
                      })
                    }
                  }
                })
              }
            })
          }
        },
        fail: (err) => {
          uni.showToast({
            icon: 'none',
            mask: true,
            title: '失败请重新下载'
          })
        }
      })
      downloadTask.onProgressUpdate((res) => {
        if (res.progress > 0) {
          this.isShowProgress = true
        }
        this.progress = res.progress
      })
    },
    onPreviewImage() {
      console.log('advertVideo', this.formData.advertVideo)
      // this.previewVideoUrl = this.getVideoUrl(this.formData.advertVideo)
      // this.showPreviewVideo = true
    },
    visibilityChange(type) {
      console.log(this.formData.visibility)
      console.log(type)
      if (this.formData.visibility !== type) {
        this.formData.visibility = type
        this.handleModal(2, type)
      }
      // this.formData.visibility = type
    },
    handleModal(val, type = null) {
      wx.showModal({
        title: val === 2 ? `是否将活动切换为${type === 1 ? '测试' : '正式'}活动` : '',
        content: '正式活动：真实要开展，需展示给客户的活动\r\n测试活动：仅做测试，无需让客户看到的活动',
        showCancel: val === 2,
        confirmText: val === 1 ? '知道了' : '确定',
        success: (res) => {
          if (res.confirm) {
            return
          } else {
            this.formData.visibility = type === 1 ? 0 : 1
          }
        }
      })
    },
    setSellCardData(mobileActivityCardVO) {
      this.sellCardDetail = mobileActivityCardVO
      this.formData.validEndDate = mobileActivityCardVO.activityCard.validEndDate
      this.formData.price = mobileActivityCardVO.activityCard.price
      this.formData.cardStock = mobileActivityCardVO.activityCard.cardStock
      this.formData.fakeSales = mobileActivityCardVO.activityCard.fakeSales
      this.formData.detailText = mobileActivityCardVO.activityCard.detailText
      this.formData.detailImages = mobileActivityCardVO.activityCard.detailImages
      this.formData.activityCardRewardMoney = mobileActivityCardVO.activityCardConfigVo.activityCardRewardMoney
      const findImg = this.formData.activityCarouselPicture.find((item) => item.path === mobileActivityCardVO.activityCard.posterPhoto)
      if (!findImg) {
        this.formData.activityCarouselPicture.unshift({
          url: mobileActivityCardVO.activityCard.posterPhoto,
          path: mobileActivityCardVO.activityCard.posterPhoto,
          sort: 0
        })
      }
      const detailImages = mobileActivityCardVO.activityCard.detailImages ? JSON.parse(mobileActivityCardVO.activityCard.detailImages) : []
      this.formData.detailImages = detailImages.map((item) => {
        return {
          url: item,
          path: item,
          sort: 0
        }
      })
    },
    setCouponData(mobileActivityCouponVO) {
      this.couponDetail = mobileActivityCouponVO
      this.formData.validEndDate = mobileActivityCouponVO.activityCoupon.validEndDate
      this.formData.couponStock = mobileActivityCouponVO.activityCoupon.couponStock
      this.formData.fakeSales = mobileActivityCouponVO.activityCoupon.fakeSales
      this.formData.content = mobileActivityCouponVO.activityCoupon.content
      this.formData.detailImages = mobileActivityCouponVO.activityCoupon.detailImages
      const findImg = this.formData.activityCarouselPicture.find((item) => item.path === mobileActivityCouponVO.activityCoupon.image)
      if (!findImg) {
        this.formData.activityCarouselPicture.unshift({
          url: mobileActivityCouponVO.activityCoupon.image,
          path: mobileActivityCouponVO.activityCoupon.image,
          sort: 0
        })
      }
      const detailImages = mobileActivityCouponVO.activityCoupon.detailImages
        ? JSON.parse(mobileActivityCouponVO.activityCoupon.detailImages)
        : []
      this.formData.detailImages = detailImages.map((item) => {
        return {
          url: item,
          path: item,
          sort: 0
        }
      })
    },
    async getActivityInfo(activityId) {
      if (!activityId) {
        return
      }
      const { status, message, data } = await this.$http('activity/getMobileActivity', { activityId: activityId }, { loading: 'loading' })
      if (!status) {
        return this.$Toast(message)
      }
      this.activityDetail = data
      this.$store.commit('setActivityDetail', data)
      const activityAuthorityVo = data.activityAuthorityVo
      const activityBaseVo = data.activityBaseVo
      const activityUiVO = (this.activityUiVO = data.activityUiVO)
      const mobileActivityCardVO = data.mobileActivityCardVO
      const mobileActivityCouponVO = data.mobileActivityCouponVO
      this.currentDownLoadInfo.activityTemplateMaterial = data.activityTemplateMaterial
      this.currentDownLoadInfo.activityTemplateName = data.activityTemplateName
      this.isCoupon = activityBaseVo.playWays.includes(8) && mobileActivityCouponVO
      this.isSellCard = activityBaseVo.playWays.includes(3) && mobileActivityCardVO
      if (activityUiVO) {
        let advertisementTitles = activityUiVO.advertisementTitles ? JSON.parse(activityUiVO.advertisementTitles) : []
        advertisementTitles = advertisementTitles.filter((item) => item.fileList && item.fileList.length)
        if (advertisementTitles.length) {
          const videoAdvert = advertisementTitles[0].fileList.find((item) => item.advertType === 'video')
          if (videoAdvert) {
            videoAdvert.path = videoAdvert.url
            this.formData.advertVideo = [videoAdvert]
          }
          if (advertisementTitles.length > 1) {
            this.formData.advertImages = advertisementTitles[1].fileList
              .filter((item) => item.advertType === 'image')
              .map((item) => {
                return {
                  ...item,
                  path: item.url
                }
              })
          }
        }
        this.formData.insurePromiseEnable = !!activityUiVO.insurePromiseEnable
        this.formData.insurePromiseContent = activityUiVO.insurePromiseContent
        this.formData.backgroundColor = activityUiVO.backgroundColor
        if (this.isEdit || (!this.isSellCard && !this.isCoupon)) {
          this.formData.activityCarouselPicture = activityUiVO.activityCarouselPicture.map((item) => {
            return {
              ...item,
              path: item.url
            }
          })
        }
        this.formData.activityCarouselPicture = activityUiVO.activityCarouselPicture.map((item) => {
          return {
            ...item,
            path: item.url
          }
        })
        if (activityUiVO.signupRemarkConfig) {
          this.formData.signupRemarkConfig = activityUiVO.signupRemarkConfig
          this.signupRemarkIndex = this.signupRemarkConfigs.findIndex((item) => item.value === this.formData.signupRemarkConfig)
          this.signupLabel = this.signupRemarkConfigs.find((item) => item.value === this.formData.signupRemarkConfig).label
        }
        this.formData.signupRemark = activityUiVO.signupRemark
      }
      // 售卡
      if (mobileActivityCardVO && this.isSellCard) {
        this.setSellCardData(mobileActivityCardVO)
      }

      // 优惠券
      if (mobileActivityCouponVO && this.isCoupon) {
        this.setCouponData(mobileActivityCouponVO)
      }

      this.formData.operatorOrgNo = activityAuthorityVo.orgId !== '1' ? activityAuthorityVo.orgNo : ''
      this.formData.operatorOrgId = activityAuthorityVo.orgId !== '1' ? activityAuthorityVo.orgId : ''
      this.formData.operatorBrandId = activityAuthorityVo.operatorBrandId
      this.formData.operatorCategoryId = activityAuthorityVo.operatorCategoryId
      if (this.formData.operatorOrgId && !this.formData.operatorBrandId) {
        this.fetchOrgReceiptBrandCategoryList()
      }
      this.formData.joinOrgsNo = activityAuthorityVo.activityParticipatorAgencyItemVos
        ? activityAuthorityVo.activityParticipatorAgencyItemVos.map((item) => item.orgNo)
        : []
      this.formData.joinOrgsNo = [...new Set(this.formData.joinOrgsNo)].join(',')
      this.formData.activityName = activityBaseVo.name
      this.formData.startTime = activityBaseVo.startTime
      this.formData.endTime = activityBaseVo.endTime
      this.formData.signUpVirtualAmount = activityBaseVo.signUpVirtualAmount
      this.formData.shareVirtualAmount = activityBaseVo.shareVirtualAmount
      this.formData.browseVirtualAmount = activityBaseVo.browseVirtualAmount
      this.formData.visibility = activityBaseVo.visibility === 'TEST' ? 1 : activityBaseVo.visibility === 'OFFICIAL' ? 0 : ''

      // 模板颜色兼容旧数据
      if (activityBaseVo.templateLayout === undefined) {
        if ([0, 5, 4, 6].includes(this.formData.backgroundColor)) {
          this.formData.templateLayout = 0
        } else {
          this.formData.templateLayout = 1
        }
      }

      //  新建活动且是商场人员
      if (!this.isEdit && this.formData.operatorOrgNo) {
        this.formData.joinOrgsNo = this.formData.operatorOrgNo
        this.getInitJoinOrgs(this.formData.operatorOrgNo, this.formData.operatorOrgId)
      }
    },
    inputData(value, key) {
      value = value.replace(/[^\d]/g, '')
      this.$nextTick(() => {
        this.formData[key] = value
      })
    },
    showPicker(type, field) {
      if (field === 'startTime' && this.isPublished) {
        return
      }
      if (type === 'time') {
        this.showTimePicker = true
        this.currentTimeField = field
      }
    },
    onShowAddOperatorOrg() {
      // console.log('111111111', this.isOppeinStaff)
      // if (!this.isOppeinStaff) {
      //   return
      // }
      this.showAddOperatorOrg = true
    },
    colorChange(val) {
      this.formData.backgroundColor = parseInt(val.detail.value)
    },

    templateLayoutChange(val) {
      const number = parseInt(val.detail.value)
      this.formData.templateLayout = number
    },
    operatorOrgConfirm(org) {
      console.log('org', org)
      this.formData.operatorOrgNo = org.orgNo
      this.formData.operatorOrgId = org.orgId
      this.fetchOrgReceiptBrandCategoryList()
      if (!this.isEdit) {
        this.formData.joinOrgsNo = this.formData.operatorOrgNo
        this.getInitJoinOrgs(this.formData.operatorOrgNo, this.formData.operatorOrgId)
      }
      this.showAddOperatorOrg = false
    },
    toPermissionSetting(showBrandCategory) {
      this.$jumpTo({
        name: 'permission-setting',
        params: {
          operatorOrgNo: this.formData.operatorOrgNo,
          operatorOrgId: this.formData.operatorOrgId,
          showBrandCategory: showBrandCategory
        }
      })
    },
    toSuperManage() {
      this.$jumpTo({
        name: 'super-manager-list'
      })
    },
    videoLoad(event) {
      wx.getSystemInfo({
        success: (res) => {
          this.videoHeight = (res.windowWidth - event.currentTarget.offsetLeft * 2) / (event.detail.width / event.detail.height)
        }
      })
    },
    chooseTime({ value }) {
      this.$nextTick(() => {
        this.formData[this.currentTimeField] = formatDate(value, 'yyyy-MM-dd HH:mm:ss')
        if (this.currentTimeField === 'endTime' && this.isSellCard) {
          this.sellCardDetail.activityCard.buyEndDate = this.formData[this.currentTimeField]
          const fifteenDay = 15 * 24 * 60 * 60 * 1000
          const newDate = value + fifteenDay
          this.formData.validEndDate = formatDate(newDate, 'yyyy-MM-dd HH:mm:ss')
        }
      })
      this.showTimePicker = false
    },
    onVideoPick() {
      this.$refs.videoUpload.onImagePick()
    },
    onDeleteVideo() {
      this.formData.advertVideo = []
    },
    getAdvertNo() {
      const time = new Date().getTime()
      const no = time + Math.floor(Math.random() * 10 + 1)
      return no
    },
    getAdvertisementTitles() {
      const advertisementTitles = []
      const videoAdvertNo = this.getAdvertNo()
      const videoAdvert = {
        advertTitle: '',
        url: '',
        advertType: 'video',
        fileList: this.formData.advertVideo.map((item) => {
          return {
            advertTitle: '',
            url: item.path,
            advertType: 'video',
            no: videoAdvertNo
          }
        }),
        no: videoAdvertNo
      }
      advertisementTitles.push(videoAdvert)
      const imageAdvertNo = this.getAdvertNo()
      const imageAdvert = {
        advertTitle: '',
        url: '',
        advertType: 'image',
        fileList: this.formData.advertImages.map((item) => {
          return {
            advertTitle: '',
            url: item.path,
            advertType: 'image',
            no: imageAdvertNo
          }
        }),
        no: imageAdvertNo
      }
      advertisementTitles.push(imageAdvert)
      return advertisementTitles
    },
    getSort(advertisementTitles) {
      let sort = JSON.parse(this.activityUiVO.sort)
      sort = sort.filter((item) => item.type !== 'advert')
      const findSignUpIndex = sort.findIndex((item) => item.type === 'signUp')
      if (advertisementTitles && advertisementTitles.length) {
        // 在报名后面插入宣传视频
        if (findSignUpIndex !== -1) {
          sort.splice(findSignUpIndex + 1, 0, {
            title: '广告位',
            type: 'advert',
            no: advertisementTitles[0].no
          })
        } else {
          sort.push({
            title: '广告位',
            type: 'advert',
            no: advertisementTitles[0].no
          })
        }
      }

      const findPricePromiseIndex = sort.findIndex((item) => item.type === 'pricePromise')
      // 在服务承诺后面插入图片广告位
      if (findPricePromiseIndex !== -1) {
        sort.splice(findPricePromiseIndex + 1, 0, {
          title: '广告位',
          type: 'advert',
          no: advertisementTitles[1].no
        })
      } else {
        sort.push({
          title: '广告位',
          type: 'advert',
          no: advertisementTitles[1].no
        })
      }
      return sort
    },
    async fetchOrgReceiptBrandCategoryList() {
      if (!this.formData.operatorOrgId) {
        return
      }
      const { status, data } = await this.$http(
        'activity/fetchOrgReceiptBrandCategoryList',
        { orgId: this.formData.operatorOrgId },
        { hasToast: true, headers: { UserId: this.userInfo.id } }
      )
      if (!status) {
        return
      }
      this.adminName = data && data.length ? data[0].adminName : ''
      this.formData.operatorBrandId = data && data.length ? data[0].brandId : ''
      this.formData.operatorCategoryId = data && data.length ? data[0].categoryId : ''
    },
    changeRemarkType(item) {
      this.formData.signupRemarkConfig = item.value[0].value
      this.signupLabel = item.value[0].label
      this.showSignupRemarkConfig = false
    },
    async save(publish = false) {
      if (this.disabledSave) {
        return
      }
      const activityAuthorityVo = this.activityDetailInfo.activityAuthorityVo
      let originalActivityBaseVo = this.activityDetailInfo.activityBaseVo
      if (!this.formData.activityName) {
        return this.$Toast('请填写活动名称')
      }
      if (!activityAuthorityVo.orgId || !this.formData.operatorOrgNo) {
        return this.$Toast('请选择主办经销商')
      }
      if (
        !activityAuthorityVo.activityParticipatorAgencyItemVos ||
        !activityAuthorityVo.activityParticipatorAgencyItemVos.length ||
        !this.formData.joinOrgsNo
      ) {
        return this.$Toast('请选择参与经销商')
      }
      const emptyManage = activityAuthorityVo.activityParticipatorAgencyItemVos.some((item) => {
        const find = activityAuthorityVo.orgManagerUserList.find((f) => f.orgId === item.orgId)
        return !find
      })
      if (emptyManage) {
        return this.$Toast('参与经销商的管理员都不能为空')
      }
      if (!this.formData.startTime) {
        return this.$Toast('请选择开始时间')
      }
      if (!this.formData.endTime) {
        return this.$Toast('请选择结束时间')
      }
      if (!this.formData.activityCarouselPicture.length) {
        return this.$Toast('请上传活动主图')
      }
      if (!this.formData.signUpVirtualAmount && this.formData.signUpVirtualAmount !== 0) {
        return this.$Toast('请输入报名虚拟基数')
      }
      if (!this.formData.shareVirtualAmount && this.formData.shareVirtualAmount !== 0) {
        return this.$Toast('请输入分享虚拟基数')
      }
      if (!this.formData.browseVirtualAmount && this.formData.browseVirtualAmount !== 0) {
        return this.$Toast('请输入浏览虚拟基数')
      }
      if (getDate(this.formData.startTime).getTime() >= getDate(this.formData.endTime).getTime()) {
        return this.$Toast('结束时间必须大于开始时间')
      }
      if (this.isSellCard) {
        if (!this.isEdit && !this.formData.cardStock) {
          return this.$Toast('请输入售卡总剩余库存')
        }
        if (!this.formData.plusStock && this.formData.plusStock !== 0) {
          return this.$Toast('请输入更新库存')
        }
        if (!/^-?\d+$/.test(this.formData.plusStock)) {
          return this.$Toast('更新库存必须为整数')
        }
        if (parseInt(this.formData.cardStock) + parseInt(this.formData.plusStock) < 0) {
          return this.$Toast('更新后的总库存不能小于0')
        }
        if (getDate(this.formData.startTime).getTime() >= getDate(this.formData.validEndDate).getTime()) {
          return this.$Toast('核销截止时间必须大于活动开始时间')
        }
        if (!isMoney(this.formData.price)) {
          return this.$Toast('请输入正确的售卡售价金额')
        }
        if (parseFloat(this.formData.price) < 0.01) {
          return this.$Toast('售卡售价金额必须大于等于0.01')
        }
        if (!isMoney(this.formData.activityCardRewardMoney)) {
          return this.$Toast('请输入正确的售卡奖励金额')
        }
      }
      if (this.isCoupon) {
        if (!this.formData.plusStock && this.formData.plusStock !== 0) {
          return this.$Toast('请输入优惠券更新库存')
        }
        if (!/^-?\d+$/.test(this.formData.plusStock)) {
          return this.$Toast('更新库存必须为整数')
        }
        if (parseInt(this.formData.couponStock) + parseInt(this.formData.plusStock) < 0) {
          return this.$Toast('更新后的总库存不能小于0')
        }
        if (getDate(this.formData.startTime).getTime() >= getDate(this.formData.validEndDate).getTime()) {
          return this.$Toast('核销截止时间必须大于活动开始时间')
        }
      }
      if (this.formData.backgroundColor === 999) {
        return this.$Toast('请选择皮肤颜色')
      }

      const advertisementTitles = this.getAdvertisementTitles()
      const sort = this.getSort(advertisementTitles)
      const activityCarouselPicture = this.formData.activityCarouselPicture.map((item) => {
        return {
          ...item,
          url: item.path
        }
      })
      const activityUiSaveVO = {
        activityId: this.activityId,
        activityCarouselPicture,
        insurePromiseEnable: this.formData.insurePromiseEnable ? 1 : 0,
        insurePromiseContent: this.formData.insurePromiseContent,
        backgroundColor: this.formData.backgroundColor,
        signupRemarkConfig: this.formData.signupRemarkConfig,
        signupRemark: this.formData.signupRemark,
        templateLayout: this.formData.templateLayout,
        advertisementTitles: JSON.stringify(advertisementTitles),
        sort: JSON.stringify(sort),
        employeeInviteTemplate: activityCarouselPicture[0].url,
        posterTemplate: activityCarouselPicture
      }
      const activityBaseSaveVO = {
        id: this.activityId,
        name: this.formData.activityName,
        startTime: this.formData.startTime,
        endTime: this.formData.endTime,
        visibility: this.formData.visibility === 1 ? 'TEST' : 'OFFICIAL',
        signUpVirtualAmount: this.formData.signUpVirtualAmount,
        shareVirtualAmount: this.formData.shareVirtualAmount,
        browseVirtualAmount: this.formData.browseVirtualAmount
      }
      originalActivityBaseVo = Object.assign(originalActivityBaseVo, activityBaseSaveVO)
      const permissionSetting = {
        id: this.activityId,
        operatorOrgId: this.formData.operatorOrgId,
        operatorOrgNo: this.formData.operatorOrgNo,
        operatorBrandId: this.formData.operatorBrandId,
        operatorCategoryId: this.formData.operatorCategoryId,
        activityBrandCategories: activityAuthorityVo.activityBrandCategories,
        orgManagerUserList: activityAuthorityVo.orgManagerUserList,
        agencyItemList: activityAuthorityVo.activityParticipatorAgencyItemVos,
        superManagerUserList: activityAuthorityVo.superManagerUserList,
        dataManagerUserList: [],
        autoSignUp: activityAuthorityVo.autoSignUp
      }
      let mobileActivityCardSaveVO,
        mobileActivityCouponVO = null
      if (this.isSellCard) {
        mobileActivityCardSaveVO = this.getMobileActivityCardSaveVO()
      }
      if (this.isCoupon) {
        mobileActivityCouponVO = this.getMobileActivityCouponVO()
      }
      this.disabledSave = true
      const params = {
        ...originalActivityBaseVo,
        ucUserId: this.userInfo?.id,
        sourceType: 1,
        mobileActivitySaveVO: {
          mobileActivityCardSaveVO,
          mobileActivityCouponVO,
          activityUiSaveVO,
          activityBaseSaveVO,
          activityAuthoritySaveVO: permissionSetting
        }
      }
      const { status, message, data } = await this.$http('activity/saveActivityBase', params, {
        loading: 'loading',
        headers: { UserId: this.userInfo.id }
      })
      this.disabledSave = false
      if (!status) {
        return this.$Toast(message)
      }
      if (publish) {
        await this.publicActivity()
        // this.login();
        setTimeout(() => {
          const startTime = getDate(this.formData.startTime).getTime()
          const currentTime = new Date().getTime()
          uni.$emit('activityListTab', currentTime > startTime ? 1 : 0)
          uni.navigateBack()
        }, 1500)
        return
      }
      this.$Toast('保存成功')
      setTimeout(() => {
        uni.$emit('activityListTab', this.isPublished ? 1 : 3)
        uni.navigateBack()
      }, 1500)
    },
    getMobileActivityCardSaveVO() {
      const detailImages = this.formData.detailImages.length ? this.formData.detailImages.map((item) => item.path) : []
      const mobileActivityCardSaveVO = {
        activityCardSaveVO: {
          ...this.sellCardDetail.activityCard,
          name: this.formData.activityName,
          validStartDate: this.formData.startTime,
          validEndDate: this.formData.validEndDate,
          price: this.formData.price,
          cardStock: this.formData.cardStock,
          fakeSales: this.formData.fakeSales,
          posterPhoto: this.formData.activityCarouselPicture[0].path,
          detailText: this.formData.detailText,
          detailImages: JSON.stringify(detailImages),
          plusStock: this.formData.plusStock
        },
        activityCardConfigSaveVo: {
          ...this.sellCardDetail.activityCardConfigVo,
          activityId: this.activityId,
          activityCardRewardMoney: this.formData.activityCardRewardMoney
        }
      }
      return mobileActivityCardSaveVO
    },
    getMobileActivityCouponVO() {
      const detailImages = this.formData.detailImages.length ? this.formData.detailImages.map((item) => item.path) : []
      const mobileActivityCouponVO = {
        activityCouponVO: {
          ...this.couponDetail.activityCoupon,
          name: this.formData.activityName,
          validStartDate: this.formData.startTime,
          validEndDate: this.formData.validEndDate,
          couponStock: this.formData.couponStock,
          fakeSales: this.formData.fakeSales,
          image: this.formData.activityCarouselPicture[0].path,
          content: this.formData.content,
          detailImages: JSON.stringify(detailImages),
          plusStock: this.formData.plusStock
        },
        activityCouponConfigVO: this.couponDetail.activityCouponConfigVO
      }
      return mobileActivityCouponVO
    },
    async login() {
      this.disabled = true
      uni.showLoading({
        title: '加载中'
      })
      this.$basic.clearBasicData()
      uni.$emit('brandLogin')
      this.$basic.setPageQuery({
        aid: this.activityId
      })
      const res = await this.$basic.fetchUserBasicInfo(this.activityId)
      this.$basic.setDefaultShareData()
      if (res) {
        if (!this.$promotionTools.isBrandAccount()) {
          this.$Toast('注册B端用户失败')
          this.disabled = false
          uni.hideLoading()
          return
        }
        this.$promotionTools.toBrandIndex()
      }
      this.disabled = false
      uni.hideLoading()
    },
    async publicActivity() {
      const params = {
        activityId: this.activityId,
        adjustDate: true,
        sourceType: 1
      }
      const { status, message } = await this.$http('activity/publicActivity', params)
      if (!status) {
        return this.$Toast(message)
      }
      this.$Toast('保存并发布成功')
    }
  }
}
</script>

<style scoped lang="scss">
.main {
  background: #f5f5f5;
  min-height: 100vh;
  box-sizing: border-box;
  padding: 24rpx 24rpx 146rpx 24rpx;
}
.card {
  border-radius: 12rpx;
  background: #ffffff;
  margin-bottom: 16rpx;
}
.field-title {
  padding: 24rpx 28rpx 28rpx 28rpx;
  font-size: 30rpx;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.tips-field {
  padding-bottom: 20rpx;
  /* border-bottom: 2rpx solid #e4e7ed; */
  .tips {
    padding: 0 28rpx;
    text-align: right;
    font-size: 24rpx;
    color: #cccccc;
  }
}
.guide {
  margin-left: 10rpx;
  padding: 0 10rpx;
  display: inline-block;
  font-size: 24rpx;
  color: #fff;
  background: #333;
  border-radius: 8rpx;
  cursor: pointer;
  font-weight: 400;
}
.upload-block {
  padding-left: 20rpx;
  padding-bottom: 28rpx;
  border-bottom: 1px solid #f5f5f5;
}
.upload-tips {
  font-size: 24rpx;
  color: #cccccc;
  margin-top: 15rpx;
  padding-left: 10rpx;
}
.pick-btn {
  margin-left: 5px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 121rpx;
  height: 121rpx;
  border-radius: 16rpx;
  background: #ededed;
}
.switch {
  display: flex;
  align-items: center;
  span {
    margin-right: 12rpx;
    font-size: 30rpx;
    color: #333333;
  }
}
.video {
  width: 650rpx;
  margin-left: 10rpx;
  border-radius: 10rpx;
}
.video-block {
  position: relative;
  .icon-delete {
    position: absolute;
    z-index: 9;
    top: -14rpx;
    right: 10rpx;
  }
  .preview {
    position: absolute;
    right: 28rpx;
    bottom: 28rpx;
    width: 121rpx;
    height: 36rpx;
    background: #f19048;
    border-radius: 18rpx;
    color: #ffffff;
    font-size: 24rpx;
    text-align: center;
    line-height: 36rpx;
  }
}
.textarea {
  padding: 0 28rpx 23rpx 28rpx;
  border-bottom: 1px solid #eeeeee;
}
.color-list {
  display: flex;
  align-items: center;
  > div {
    display: flex;
    align-items: center;
    margin-right: 36rpx;
  }
  .color-block {
    width: 36rpx;
    height: 36rpx;
    border-radius: 4rpx;
    display: inline-block;
  }
}
.field-title-2 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  > span {
    color: #999999;
    font-size: 30rpx;
  }
}
.unit {
  font-size: 30rpx;
  color: #333333;
}
.footer-wrap {
  background-color: #ffffff;
  width: 100%;
  position: fixed;
  bottom: 0;
  left: 0;
  display: flex;
  height: 146rpx;
  align-items: center;
  justify-content: center;
  z-index: 20;
  &-button {
  }
}
.noBorder {
  border: 0 !important;
}
.notice-tips {
  background: #fef0f0;
  /* width: 100%; */
  padding: 10rpx 24rpx;
  font-size: 24rpx;
  margin-bottom: 20rpx;
  .download {
    margin-left: 10rpx;
    color: #f5aa5d;
    font-size: 26rpx;
    text-decoration: underline;
  }
}
.download {
  display: flex;
  align-items: center;
  span {
    color: #f19048;
  }
  > img {
    width: 30rpx;
    margin-right: 6rpx;
  }
}
/deep/.u-label-text {
  font-size: 30rpx;
}
/deep/.u-field__input-wrap {
  font-size: 30rpx !important;
  color: #666666;
}
.progress-box {
  background: #ffffff;
  border-radius: 20rpx;
  margin-top: 40rpx;
  padding: 30rpx;
  .text {
    margin-bottom: 20rpx;
  }
}

.rewardTips {
  height: 80vh;
  overflow: auto;
}
</style>
