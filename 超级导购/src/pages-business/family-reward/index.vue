<template>
  <view class="state-subsidy-index safe-padding-bottom">
    <view v-if="!isShowDetail" class="home-record">
      <view class="home-record-btn" @click="toList">我的记录</view>
      <view class="home-record-btn op-m-t-10" @click="toReward">我的奖励</view>
      <!-- 家访提案入口 -->
      <view class="proposal-entry-btn home-record-btn" @click="toProposal">家访提案入口</view>
    </view>
    <view>
      <view class="op-flex-1" :style="activityBgRgba">
        <view class="state-subsidy__bg" v-if="!isShowDetail">
          <sl-image-custom
            width="100%"
            mode="widthFix"
            bgColor="transparent"
            :src="handlePath(activityImage, 1300)"
            :showError="false"
            :showLoading="false"
            :lazyLoad="false"
          ></sl-image-custom>
        </view>
        <div
          class="state-subsidy__box"
          :style="{
            padding: isShowDetail ? '37rpx' : '343rpx 24rpx 37rpx'
          }"
        >
          <div class="state-subsidy__content">
            <view class="cell-group op-p-lg op-m-b-lg" v-if="isShowDetail && caseDetail">
              <view class="op-flex">
                <view class="cell-group__sub-title">审核结果：</view>
                <view class="des-status" :style="{ backgroundColor: statusMapBg[auditStatus] }">
                  {{ caseDetail.auditStatusText || '' }}
                </view>
              </view>
              <view class="op-flex op-m-t-lg" v-if="caseDetail.auditRemark">
                <view class="cell-group__sub-title">审核说明：</view>
                <view class="op-flex-1">
                  <u-textarea v-model="caseDetail.auditRemark" border="surround" disabled maxlength="200" count />
                </view>
              </view>
            </view>
            <view class="cell-group op-p-lg">
              <view class="customer-box op-flex-y-center op-flex-between" :style="customerSelectBg">
                <view class="info op-nowrap op-flex-1">
                  {{ customerInfo.customerName || '请选择客户' }} {{ customerInfo.customerTel || '' }}
                </view>
                <view class="op-color-main" :style="{ color: activityColor }" @click="chooseCustomer()" v-if="isEdit">选择客户</view>
              </view>
            </view>

            <view class="cell-group op-p-lg op-m-t-lg">
              <view class="customer-box op-flex-y-center op-flex-between" :style="customerSelectBg">
                <view class="info op-nowrap op-flex-1">{{ accompanyInfo.name || '请选择陪同人' }} {{ accompanyInfo.mobile || '' }}</view>
                <view class="op-color-main" :style="{ color: activityColor }" @click="chooseMember()" v-if="isEdit">选择陪同人</view>
              </view>
            </view>

            <!-- 无锡补贴需要补充附件 家装-->
            <view class="cell-group op-p-lg op-m-t-lg">
              <view class="cell-group__title op-m-b-lg">家访资料附件</view>
              <view>
                <view class="cell-group__sub-title op-required">小区门头照片（带水印相机定位）</view>
                <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                  <view class="op-flex-1">
                    <sl-upload v-model="params.sceneAttachmentList" :maxCount="1" :disabled="!isEdit" :deletable="isEdit"></sl-upload>
                  </view>
                </view>
              </view>
              <view class="op-p-t-base op-p-b-lg">
                <view class="cell-group__line"></view>
              </view>
              <view>
                <view class="cell-group__sub-title op-required">入户现场空间痛点图 （至少3张，最多可上传9张）</view>
                <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                  <view class="op-flex-1">
                    <sl-upload v-model="params.surveyAttachmentList" :disabled="!isEdit" :deletable="isEdit" :maxCount="9"></sl-upload>
                  </view>
                </view>
              </view>
              <view class="op-p-t-base op-p-b-lg">
                <view class="cell-group__line"></view>
              </view>
              <view>
                <view class="cell-group__sub-title op-required">入户调研表填写（至少3张，最多可上传9张）</view>
                <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                  <view class="op-flex-1">
                    <sl-upload v-model="params.signedAttachmentList" :disabled="!isEdit" :deletable="isEdit" :maxCount="9"></sl-upload>
                  </view>
                </view>
              </view>
              <view class="op-p-t-base op-p-b-lg">
                <view class="cell-group__line"></view>
              </view>
              <view>
                <view class="cell-group__sub-title op-required">
                  入户家访调研确认
                  （①《入户调研手册》客户签字页，照片一张必传；②与客户合影照片一张必传；③如有成交，请再附上订单收据照片选传。）
                </view>
                <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                  <view class="op-flex-1">
                    <sl-upload v-model="params.otherAttachmentList" :disabled="!isEdit" :deletable="isEdit" :maxCount="3"></sl-upload>
                  </view>
                </view>
              </view>
              <view class="op-p-t-base op-p-b-lg">
                <view class="cell-group__line"></view>
              </view>
              <view>
                <view class="cell-group__sub-title">备注</view>
                <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                  <view class="op-flex-1">
                    <u-textarea
                      v-model="params.remark"
                      placeholder="请输入备注"
                      border="surround"
                      :disabled="!isEdit"
                      count
                      ref="textarea"
                      :formatter="formatter"
                    />
                  </view>
                </view>
              </view>
            </view>
          </div>
        </div>
      </view>

      <!-- 底部操作区占位 -->
      <view class="safe-padding-bottom" style="width: 100%; height: 136rpx" v-if="isEdit" :style="activityBgRgba"></view>

      <!-- 底部操作区 -->
      <view class="state-subsidy-footer safe-padding-bottom op-bg-fff" v-if="isEdit">
        <view class="op-flex-y-center op-flex-between" style="padding: 28rpx 36rpx">
          <view class="submit-btn" @click="confirmCheck(detailId ? auditStatus : 'draft')" :style="{ backgroundColor: activityColor }">
            保存
          </view>
          <view class="submit-btn" @click="confirmCheck('auditing')" :style="{ backgroundColor: activityColor }">提交审核</view>
        </view>
        <view class="del-btn" v-if="auditStatus === 'draft' && detailId" @click="deleteDraft">删除当前记录</view>
      </view>
    </view>
  </view>
</template>
<script>
import { hexToRgb } from '@/pages-business/static/stateSubsidy'
import { handlePath, objectToStyle } from '@/utils/tools'
import { request } from '@/services'
import { Confirm } from '@/utils/dialog'
import env from '@/utils/env'
export default {
  components: {},
  data() {
    return {
      customerInfo: {
        customerId: '',
        customerName: '',
        customerTel: ''
      },
      accompanyInfo: {
        id: '',
        name: '',
        mobile: ''
      },
      params: {
        sceneAttachmentList: [],
        surveyAttachmentList: [],
        signedAttachmentList: [],
        otherAttachmentList: [],
        remark: ''
      },
      // 活动主题颜色
      activityColor: '#13B667',

      activityImage: `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business/reward/family-reward_1.jpg?t=1`,
      auditStatus: 'draft',
      detailId: '',
      statusMapBg: {
        draft: '#b0b0b0',
        auditing: '#ffc148',
        init_no_pass: '#ec646c',
        end_pass: 'end_pass',
        end_no_pass: '#ec646c'
      },
      caseDetail: null,
      loading: false
    }
  },
  computed: {
    // 活动背景颜色
    activityBgRgba() {
      const { r, g, b } = hexToRgb(this.activityColor)
      return objectToStyle({
        backgroundColor: `rgba(${r},${g},${b}, 0.1)`
      })
    },
    isEdit() {
      return ['draft', 'init_no_pass'].includes(this.auditStatus)
    },
    isShowDetail() {
      return ['init_pass', 'init_no_pass', 'end_no_pass'].includes(this.auditStatus) && this.detailId
    }
  },
  watch: {},
  onShow() {
    // 确保不会重复注册
    uni.$off('choose-customer')
    // 监听选择客户
    uni.$on('choose-customer', async (rs) => {
      if (rs && rs.selectDataList && rs.selectDataList[0]) {
        const { customerId, customerName, customerTel } = rs.selectDataList[0]
        this.customerInfo = {
          customerId,
          customerName,
          customerTel
        }
      }
    })
    // 确保不会重复注册
    uni.$off('CHOOSE_MEMBER_CALLBACK')
    // 监听选择陪同人
    uni.$on('CHOOSE_MEMBER_CALLBACK', (data) => {
      const info = data[0] || {
        id: '',
        name: '',
        mobile: ''
      }
      this.accompanyInfo = info
    })
  },
  onUnload() {
    // 注销监听
    uni.$off('choose-customer')
    uni.$off('CHOOSE_MEMBER_CALLBACK')
  },
  methods: {
    handlePath,
    formatter(value) {
      if (value.length >= 200) {
        return value.substr(0, 200)
      } else {
        return value
      }
    },
    toList() {
      this.$jumpTo({
        name: 'family-reward-list'
      })
    },
    toReward() {
      this.$jumpTo({
        name: 'family-reward-points'
      })
    },
    toProposal() {
      this.$jumpTo({
        name: 'family-reward-proposal'
      })
    },
    // 处理附件
    handleFile(files = []) {
      return files.reduce((cur, next) => {
        const { name, size, suffix, type, ossKey } = next
        const fileName = name ? name : ossKey.split('/').pop()
        cur.push({
          url: ossKey,
          name: fileName,
          size,
          suffix,
          type,
          ossKey
        })
        return cur
      }, [])
    },
    // 选择客户
    chooseCustomer(callback = 'choose-customer') {
      this.$jumpTo({
        name: 'choose-customer',
        params: {
          showTab: '',
          hideTabs: 'potential',
          autoBack: 'yes',
          callback
        }
      })
    },
    chooseMember() {
      const params = {
        positionType: '',
        callBack: 'CHOOSE_MEMBER_CALLBACK',
        title: '选择人员'
      }
      this.$jumpTo({ name: 'choose-member', params })
    },
    async confirmCheck(auditStatus) {
      if (this.loading) {
        return
      }
      if (!this.customerInfo?.customerId) {
        return this.$Toast('请选择客户')
      }
      if (!this.params.sceneAttachmentList.length) {
        return this.$Toast('请上传小区门头照片（带水印相机定位）')
      }
      if (!this.params.surveyAttachmentList.length) {
        return this.$Toast('请上传入户现场空间痛点图 （至少3张，最多可上传9张）')
      }
      if (this.params.surveyAttachmentList.length < 3) {
        return this.$Toast('入户现场空间痛点图至少3张!')
      }
      if (!this.params.signedAttachmentList.length) {
        return this.$Toast('请上传入户调研表填写（至少3张，最多可上传9张）')
      }
      if (this.params.signedAttachmentList.length < 3) {
        return this.$Toast('入户调研表填写至少3张!')
      }
      if (!this.params.otherAttachmentList.length) {
        return this.$Toast(
          '请上传入户家访调研确认 （①《入户调研手册》客户签字页，照片一张必传；②与客户合影照片一张必传；③如有成交，请再附上订单收据照片选传。）'
        )
      }
      if (this.params.otherAttachmentList.length < 2) {
        return this.$Toast('入户家访调研确认至少2张!')
      }
      const params = {
        customerId: this.customerInfo.customerId,
        followUserId: this.accompanyInfo.id,
        auditStatus,
        ...this.params
      }
      params.sceneAttachmentList = this.handleFile(params.sceneAttachmentList)
      params.surveyAttachmentList = this.handleFile(params.surveyAttachmentList)
      params.signedAttachmentList = this.handleFile(params.signedAttachmentList)
      params.otherAttachmentList = this.handleFile(params.otherAttachmentList)
      this.detailId && (params.id = this.detailId)
      this.loading = true
      const { status, message } = await request(`business/${this.detailId ? 'homeVisitsUpdate' : 'homeVisitsCreate'}`, params)

      if (!status) {
        this.$Toast(message)
        this.loading = false
      } else {
        this.$Toast('操作成功！')
        setTimeout(() => {
          this.toList()
          this.loading = false
        }, 1000)
      }
    },
    async getDetails() {
      const params = {
        id: this.detailId
      }
      const { status, data } = await request('business/homeVisitsSelectDetail', params)
      if (!status) {
        return
      }
      this.caseDetail = data
      const {
        customerId,
        customerName,
        customerTel,
        followUserId,
        followUserName,
        followUserTel,
        sceneAttachmentList,
        surveyAttachmentList,
        signedAttachmentList,
        otherAttachmentList,
        remark
      } = this.caseDetail
      this.customerInfo = {
        customerId,
        customerName,
        customerTel
      }
      this.accompanyInfo = {
        id: followUserId,
        name: followUserName,
        mobile: followUserTel
      }
      this.params = {
        sceneAttachmentList,
        surveyAttachmentList,
        signedAttachmentList,
        otherAttachmentList,
        remark: remark || ''
      }
    },
    deleteDraft() {
      if (this.loading) {
        return
      }
      Confirm({
        title: '提示',
        content: '您确定要删除此项吗？',
        confirm: async () => {
          const params = {
            id: this.detailId
          }
          this.loading = true
          const { status, message } = await request('business/homeVisitsDelete', params)

          if (!status) {
            this.loading = false
            this.$Toast(message)
          } else {
            this.$Toast('操作成功！')
            setTimeout(() => {
              this.toList()
              this.loading = false
            }, 1000)
          }
        }
      })
    }
  },

  onReady() {
    // 如果需要兼容微信小程序的话，需要用此写法
    this.$refs.textarea.setFormatter(this.formatter)
  },
  async onLoad(query) {
    this.auditStatus = query.auditStatus || 'draft'
    this.detailId = query.id || ''

    if (this.detailId) {
      this.getDetails()
    }
  }
}
</script>
<style lang="scss" scoped>
.state-subsidy-index {
  position: relative;
  .state-subsidy__bg {
    position: absolute;
    left: 0;
    right: 0;
    z-index: 1;
  }
  .state-subsidy__box {
    padding: 343rpx 24rpx 37rpx;
    height: 100%;
    box-sizing: border-box;
    display: flex;
    flex-flow: column;
    z-index: 2;
    position: relative;
  }
  .state-subsidy__content {
    flex: 1;
    overflow: hidden;
  }
  .home-record {
    position: absolute;
    z-index: 9999;
    top: 24rpx;
    right: 0;
  }
  .home-record-btn {
    padding: 12rpx 24rpx;
    color: #fff;
    background-color: rgba(0, 0, 0, 0.7);
    font-size: 24rpx;
    border-top-left-radius: 50rpx; /* 左上角半圆 */
    border-bottom-left-radius: 50rpx; /* 左下角半圆 */
    &.proposal-entry-btn {
      color: #333;
      background: #fff;
      margin-top: 100rpx;
    }
  }
  .cell-group {
    background-color: #fff;
    border-radius: 16rpx;
    .cell-group__title {
      line-height: 45rpx;
      font-weight: 600;
      font-size: 32rpx;
      color: #333333;
    }
    .cell-group__sub-title {
      line-height: 40rpx;
      font-weight: 600;
      font-size: 28rpx;
      color: #333333;
    }
    .cell-group__tips {
      font-weight: 400;
      font-size: 24rpx;
      color: #333333;
    }
    .cell-group__line {
      height: 1rpx;
      background: #ececec;
    }
  }
  .state-subsidy-description {
    height: 70rpx;
    background: #fff3f3;
    box-shadow: 0 -6rpx 6rpx 0 #d6d6d680;
    font-weight: 400;
    font-size: 28rpx;
    color: #f26868;
    text-align: right;
  }
  .title-line {
    .icon {
      width: 36rpx;
      height: 36rpx;
      overflow: hidden;
    }
    .title {
      line-height: 50rpx;
      font-family: PingFangSC-SNaNpxibold;
      font-weight: 600;
      font-size: 36rpx;
      color: #333333;
      position: relative;
      .bg {
        content: '';
        display: block;
        width: 161rpx;
        height: 12rpx;
        background-image: linear-gradient(270deg, #ffffff 0%, #426bd6 100%);
        position: absolute;
        bottom: 0;
        left: 0;
      }
    }
  }
  .more {
    display: flex;
    align-items: center;
    .more-text {
      line-height: 40rpx;
      font-size: 28rpx;
      color: #4378ff;
      &.desc {
        color: #d1ab64;
      }
    }
  }
  .customer-box {
    padding: 0 24rpx;
    line-height: 98rpx;
    background: #eff3ff;
    border: 1rpx solid #c9d8ff;
    border-radius: 12rpx;
    font-size: 32rpx;
    .info {
      color: #333333;
      // max-width: 450rpx;
    }
  }
  .customer-tabs {
    border-bottom: 1px solid #f0f0f0;
  }
  .state-subsidy-footer {
    position: fixed;
    width: 100%;
    bottom: 0;
    box-shadow: 0px 2px 4px 0px #333;
    z-index: 9;
    .submit-btn {
      width: 45%;
      line-height: 60rpx;
      color: #fff;
      background: #4378ff;
      border-radius: 44rpx;

      font-size: 28rpx;
      text-align: center;
    }
    .del-btn {
      font-size: 24rpx;
      color: #13b667;
      text-decoration: underline;
      text-align: center;
      padding-bottom: 28rpx;
    }
  }
  .des-status {
    font-size: 24rpx;
    color: #fff;
    padding: 4rpx 14rpx;
    background-color: #08822c;
    border-radius: 6rpx;
  }
}
</style>
