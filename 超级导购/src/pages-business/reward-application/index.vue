<template>
  <view class="state-subsidy-index safe-padding-bottom">
    <view v-if="!isShowDetail" class="home-record">
      <view class="home-record-btn" @click="toList">我的记录</view>
      <view class="home-record-btn op-m-t-10" @click="toReward">我的奖励</view>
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
              <view class="cell-group__title op-m-b-lg">关联套餐销售订单</view>
              <view class="customer-box op-flex-y-center op-flex-between" :style="customerSelectBg">
                <view v-if="orderInfo" class="order-info op-flex-1">
                  <view class="op-flex-y-center op-flex-between op-m-b-sm">
                    <view>
                      <view class="title op-color-333">
                        {{ orderInfo.productionOrderContractNo || '传单后生成合同自编号' }}
                      </view>
                    </view>
                  </view>
                  <view class="op-flex op-flex-y-center op-flex-between op-m-b-sm">
                    <view class="op-flex op-flex-y-center">
                      <u-icon name="account-fill" color="#999" size="36rpx"></u-icon>
                      <view class="op-color-333 op-font-28 op-m-x-sm">
                        {{ orderInfo.customerName }}
                      </view>
                      <view class="op-phone">
                        {{ orderInfo.customerTel }}
                      </view>
                    </view>
                  </view>
                  <view class="op-m-b-sm"><u-line /></view>
                  <view style="font-size: 24rpx">订单编号：{{ orderInfo.no || '暂无' }}</view>
                </view>
                <view class="info" v-else>请选择客户订单</view>
                <view class="op-color-main" :style="{ color: activityColor, whiteSpace: 'nowrap' }" @click="chooseOrder()" v-if="isEdit">
                  选择订单
                </view>
              </view>
            </view>

            <view class="cell-group op-p-lg op-m-t-lg" v-if="orderInfo && !isShowDetail">
              <view class="cell-group__title op-m-b-lg">校验结果</view>
              <view class="customer-box op-flex-y-center" :style="customerSelectBg">
                <u-icon name="checkmark-circle" color="#f56c6c" size="16" v-if="isCheckedPass"></u-icon>
                <u-icon name="close-circle" color="#ec0554" size="16" v-else></u-icon>
                <view class="info" style="font-size: 24rpx; margin-left: 4rpx">{{ checkMsg }}</view>
              </view>
            </view>

            <view class="cell-group op-p-lg op-m-t-lg">
              <view class="cell-group__title op-m-b-lg">核销资料</view>
              <view>
                <view class="cell-group__sub-title op-required">上传收据/合同资料图</view>
                <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                  <view class="op-flex-1">
                    <sl-upload v-model="params.documentAttachmentList" :disabled="!isEdit" :deletable="isEdit"></sl-upload>
                  </view>
                </view>
              </view>
              <view class="op-p-t-base op-p-b-lg">
                <view class="cell-group__line"></view>
              </view>
              <view>
                <view class="cell-group__sub-title">其他</view>
                <view class="op-flex-xy-center op-flex-between op-m-t-lg">
                  <view class="op-flex-1">
                    <sl-upload v-model="params.otherAttachmentList" :disabled="!isEdit" :deletable="isEdit"></sl-upload>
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
                      maxlength="200"
                      count
                      ref="textarea"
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
      orderInfo: null,
      params: {
        documentAttachmentList: [],
        otherAttachmentList: [],
        remark: ''
      },
      // 活动主题颜色
      activityColor: '#13B667',

      activityImage: `${env.ossUrl}/MTDS/sale-tool-frontend/images/pages-business/reward/reward-application.jpg`,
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
      loading: false,
      isCheckedPass: false,
      checkMsg: '',
      checkParams: {}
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
    uni.$off('on-selector-order')
    // 监听选择客户
    uni.$on('on-selector-order', async (rs) => {
      if (rs && rs.selectDataList && rs.selectDataList[0]) {
        this.orderInfo = rs.selectDataList[0]
        const params = {
          id: this.orderInfo.id,
          productionOrderNo: this.orderInfo.no
        }
        this.getJiapeicheckResult(params)
      }
    })
  },
  onUnload() {
    // 注销监听
    uni.$off('on-selector-order')
  },
  methods: {
    handlePath,
    async getJiapeicheckResult(params) {
      const { status, data, message } = await request(`business/jiapeicheckResult`, params)
      this.isCheckedPass = !data.errorMsg
      this.checkMsg = data.successMsg || data.errorMsg
      this.checkParams = {
        package1: data.package1,
        package2: data.package2,
        package3: data.package3,
        package4: data.package4
      }
    },
    toReward() {
      this.$jumpTo({
        name: 'family-reward-points'
      })
    },
    toList() {
      this.$jumpTo({
        name: 'reward-application-list'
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
    chooseOrder(callback = 'on-selector-order') {
      this.$jumpTo({
        name: 'order-query',
        params: {
          model: 'single',
          autoBack: 'yes',
          callback
        }
      })
    },
    async confirmCheck(auditStatus) {
      if (this.loading) {
        return
      }
      if (!this.orderInfo?.no) {
        return this.$Toast('请选择客户订单')
      }
      if (!this.params.documentAttachmentList.length) {
        return this.$Toast('请上传上传收据/合同资料图再提交')
      }

      if (!this.isCheckedPass) {
        return this.$Toast(this.checkMsg)
      }

      const params = {
        productionOrderNo: this.orderInfo.no,
        auditStatus,
        ...this.params,
        ...this.checkParams
      }
      params.documentAttachmentList = this.handleFile(params.documentAttachmentList)
      params.otherAttachmentList = this.handleFile(params.otherAttachmentList)
      this.detailId && (params.id = this.detailId)
      this.loading = true
      const { status, message } = await request(`business/${this.detailId ? 'jiapeiUpdate' : 'jiapeiCreate'}`, params)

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
      const { status, data } = await request('business/jiapeiSelectDetail', params)
      if (!status) {
        return
      }
      this.caseDetail = data
      const { documentAttachmentList, otherAttachmentList, remark, customerTel, customerName, productionContractNo, productionOrderNo } =
        this.caseDetail

      this.params = {
        documentAttachmentList,
        otherAttachmentList,
        remark: remark || ''
      }

      this.orderInfo = {
        id: data.id,
        productionOrderContractNo: productionContractNo,
        no: productionOrderNo,
        customerTel,
        customerName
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
          const { status, message } = await request('business/jiapeiDelete', params)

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
      await this.getDetails()
      const params = {
        id: this.orderInfo.id,
        productionOrderNo: this.orderInfo.no
      }
      this.getJiapeicheckResult(params)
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
  .order-info {
    background: #fff;
    padding: 20rpx;
    font-size: 26rpx;
    border-radius: 4rpx;
    .title {
      font-weight: 600;
    }
  }
}
</style>
