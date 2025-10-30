<template>
  <view class="state-subsidy-index safe-padding-bottom">
    <view v-if="!isShowDetail" class="home-record">
      <view class="home-record-btn" @click="toList">我的记录</view>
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
              <view class="cell-group__title op-m-b-lg">关联家访信息</view>
              <view class="customer-box op-flex-y-center op-flex-between" :style="customerSelectBg">
                <view class="info op-nowrap op-flex-1">
                  {{ familyInfo.customerName || '请选择家访记录' }} {{ familyInfo.customerTel || '' }}
                </view>
                <view class="op-color-main" :style="{ color: activityColor }" @click="chooseFamilyReward" v-if="isEdit">选择家访记录</view>
              </view>
            </view>
            <view class="cell-group op-p-lg op-m-t-lg">
              <view class="cell-group__title op-m-b-lg">提案资料</view>
              <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                <view class="op-flex-1">
                  <sl-upload v-model="params.proposalAttachmentList" :disabled="!isEdit" :deletable="isEdit"></sl-upload>
                </view>
              </view>
              <view class="cell-group__sub-title">备注</view>
              <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                <view class="op-flex-1">
                  <u-textarea
                    v-model="params.remark"
                    placeholder="请输入备注"
                    border="surround"
                    :disabled="!isEdit"
                    maxlength="200"
                    count
                    ref="textarea"
                  />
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
      familyInfo: { id: '', customerName: '', customerTel: '' },
      params: {
        proposalAttachmentList: [],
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
        no_pass: '#ec646c',
        pass: '#08822c'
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
      return ['draft', 'no_pass'].includes(this.auditStatus)
    },
    isShowDetail() {
      return ['pass', 'no_pass'].includes(this.auditStatus) && this.detailId
    }
  },
  watch: {
    'params.remark': {
      handler(val) {
        if (val && val.length >= 200) {
          this.params.remark = val.substr(0, 200)
        }
      },
      immediate: true,
      deep: true
    }
  },
  onShow() {
    // 确保不会重复注册
    uni.$off('on-selector-family-reward')
    // 监听选择
    uni.$on('on-selector-family-reward', async (rs) => {
      if (rs && rs.selectDataList && rs.selectDataList[0]) {
        this.familyInfo = rs.selectDataList[0] || {
          id: '',
          customerName: '',
          customerTel: ''
        }
      }
    })
  },
  onUnload() {
    // 注销监听
    uni.$off('on-selector-family-reward')
  },
  methods: {
    handlePath,
    chooseFamilyReward() {
      this.$jumpTo({
        name: 'family-reward-list',
        params: {
          isSelect: 'yes'
        }
      })
    },
    toList() {
      this.$jumpTo({
        name: 'family-reward-list',
        params: {
          type: 'proposal'
        }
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
    async confirmCheck(auditStatus) {
      if (this.loading) {
        return
      }
      if (!this.familyInfo?.id) {
        return this.$Toast('请选择家访记录')
      }
      if (!this.params.proposalAttachmentList.length) {
        return this.$Toast('请上传提案资料再提交')
      }

      const params = {
        auditStatus,
        ...this.params,
        homeVisitsId: this.familyInfo.id
      }
      params.proposalAttachmentList = this.handleFile(params.proposalAttachmentList)
      this.detailId && (params.id = this.detailId)
      this.loading = true
      const { status, message } = await request(`business/${this.detailId ? 'proposalUpdate' : 'proposalCreate'}`, params)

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
      const { status, data } = await request('business/proposalSelectDetail', params)
      if (!status) {
        return
      }
      this.caseDetail = data
      const { proposalAttachmentList, remark, homeVisitsId, customerName, customerTel } = this.caseDetail

      this.params = {
        proposalAttachmentList,
        remark: remark || ''
      }
      this.familyInfo = {
        id: homeVisitsId,
        customerName,
        customerTel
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
          const { status, message } = await request('business/proposalDelete', params)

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
        }
      })
    },
    formatter(value) {
      if (value.length >= 200) {
        return value.substr(0, 200)
      } else {
        return value
      }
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
  .customer-box {
    padding: 24rpx;
    background: #eff3ff;
    border: 1rpx solid #c9d8ff;
    border-radius: 12rpx;
    font-size: 32rpx;
    .info {
      color: #333333;
    }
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
