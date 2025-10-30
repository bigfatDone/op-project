<template>
  <div class="fund-custody-detail op-p-lg" v-if="detail">
    <!-- 客户信息 -->
    <div class="card">
      <div class="customer-bg">
        <div class="customer-title">客户信息</div>
        <div class="customer-content op-flex-column op-flex-x-center op-p-lg">
          <div class="op-flex-y-center">
            <div class="name-panel op-m-r-lg">
              <div class="bg-line"></div>
              <text class="name">{{ detail.customerName }}</text>
            </div>
            <text class="phone-icon iconfont icon-lianxidianhua op-m-r-sm"></text>
            <text class="phone">{{ detail.customerTel }}</text>
            <!-- <text class="eye-icon iconfont icon-liulan op-m-l-sm"></text> -->
          </div>
          <view class="op-flex-y-center address-panel">
            <text class="address-icon iconfont icon-weizhi"></text>
            <text class="address">
              <template v-if="detail.customerRegionText">{{ detail.customerRegionText.split('.').join('') }}</template>
              <template v-if="detail.customerAddress">{{ detail.customerAddress }}</template>
            </text>
          </view>
          <div class="desc op-flex-y-center op-flex-between">
            <div class="label op-flex-y-center" @click="showTips = true">
              <text class="label-text">客户身份证</text>
              <u-icon name="info-circle" color="#575B66" size="28rpx"></u-icon>
            </div>
            <div class="value">
              {{ displayIdCard }}
              <text
                class="edit-icon iconfont op-m-l-lg"
                :class="isIdCardVisible ? 'icon-yincangjiage' : 'icon-xianshijiage'"
                v-if="detail.customerIdCard"
                @click="toggleIdCardVisibility()"
              ></text>
              <text class="edit-icon iconfont icon-bianji2 op-m-l-lg" v-if="!detail.customerIdCard" @click="handleEdit()"></text>
            </div>
          </div>
          <div class="desc op-m-t-lg op-flex-y-center op-flex-between">
            <div class="label">收款类型</div>
            <div class="value">{{ receiptTypeName }}</div>
          </div>
          <div class="desc op-m-t-lg op-flex-y-center op-flex-between">
            <div class="label">所属门店</div>
            <div class="value">{{ detail.shopName }}</div>
          </div>
          <div class="desc op-m-t-lg op-flex-y-center op-flex-between">
            <div class="label">所属导购</div>
            <div class="value">{{ detail.salesman }}</div>
          </div>
          <div class="desc op-m-t-lg op-flex-y-center op-flex-between">
            <div class="label">收款计划登记号</div>
            <div class="value">{{ detail.planNo }}</div>
          </div>

          <image
            v-if="detail.customerStatus === '2' || detail.customerStatus === '3'"
            class="refund-mark"
            :src="refundMarkImg"
            mode="scaleToFill"
          />
        </div>
      </div>
      <div class="op-p-x-lg">
        <div class="desc op-flex-y-center op-flex-between op-p-x-lg op-m-b-lg">
          <div>合同总金额(元)</div>
          <text class="amount">￥ {{ getAmountThousands(detail.totalContractAmount || 0) }}</text>
        </div>
        <div class="desc op-flex-y-center op-flex-between op-p-x-lg op-m-b-lg">
          <div>客户支付成功(元)</div>
          <text class="amount">￥ {{ getAmountThousands(detail.payAmount || 0) }}</text>
        </div>
      </div>

      <div class="btn op-m-lg" v-if="isEdit && detail.receiptList[0].payStatus === 'pay_todo'" @click="handleEdit()">编辑</div>
      <div
        class="btn op-m-lg"
        v-if="isEdit && detail.payAmount > 0 && (detail.customerStatus === '1' || detail.customerStatus === '3') && checkRefundPermission"
        @click="handleRefund()"
      >
        退款
      </div>
      <div class="btn op-m-lg" v-if="detail.customerStatus === '2' || detail.customerStatus === '3'" @click="refundShow = true">
        查看退款记录
      </div>
    </div>
    <div class="card op-p-lg">
      <!-- tab 切换 -->
      <div class="tab-list op-flex-y-center">
        <div
          class="tab-item"
          :class="{ active: currentTabIndex === index }"
          @click="handleClickTabs(index)"
          v-for="(item, index) in tabsList"
          :key="index"
        >
          {{ item }}
        </div>
      </div>

      <div class="tips-panel">
        <div class="op-flex-y-center">
          <u-icon name="info-circle" color="#575B66" size="24rpx"></u-icon>
          <text class="tips-text op-m-l-sm">温馨提示：</text>
        </div>
        <text class="tips-text" style="margin-top: 9rpx">转发客户支付，客户汇款成功后，提醒客户提交汇款账户信息。</text>
      </div>

      <!-- 客户支付 -->
      <div v-if="currentTabIndex === 0">
        <view v-if="detail.receiptList">
          <div class="fund-custody-item" v-for="(item, index) in detail.receiptList" :key="index">
            <div class="op-p-y-lg op-flex-y-center op-flex-between">
              <div class="panel-title">第{{ item.receiptNum }}期收款 ({{ item.receiptNode }})</div>
              <div class="status">{{ item.payStatusName }}</div>
            </div>
            <view class="op-flex-y-center">
              <div class="op-flex-1">
                <text class="panel-label">收款比例：{{ item.receiptRatio * 100 }}%</text>
              </div>
              <div class="op-flex-1">
                <text class="panel-label">收款金额：￥{{ getAmountThousands(item.receiptAmount) }}</text>
              </div>
            </view>
            <view class="remark-title">说明</view>
            <div class="op-flex-y-center">
              <text class="panel-label">{{ item.remark || '暂无' }}</text>
              <text
                v-if="isEdit && item.payStatus === 'pay_todo'"
                class="edit-icon iconfont icon-bianji2 op-m-l-lg"
                @click="handleEditRemark(index, 'receiptList')"
              ></text>
            </div>
            <template v-if="isEdit && detail.customerStatus === '1' && item.payStatus === 'pay_todo' && index === 0">
              <view class="remark-title">上传附件</view>
              <sl-upload
                v-model="item.receiptAttachments"
                @changeImg="(e) => handleAttachmentImageChange(e, item)"
                :disabled="false"
                :deletable="true"
                tipsText="注：大小不超过20M"
              ></sl-upload>
            </template>
            <template v-else-if="item.receiptAttachments && item.receiptAttachments.length > 0 && index === 0">
              <view class="remark-title">上传附件</view>
              <sl-upload v-model="item.receiptAttachments" :disabled="true" :deletable="false"></sl-upload>
            </template>
            <div
              class="op-flex op-m-t-lg"
              v-if="
                isEdit &&
                detail.customerStatus === '1' &&
                item.payStatus === 'pay_todo' &&
                (index === 0 || detail.receiptList[index - 1].payStatus !== 'pay_todo')
              "
            >
              <div class="submit-btn op-flex-1" @click="handleCreatePayCode(item, index, 'offline')">生成转账通知码</div>
              <div class="submit-btn op-flex-1 op-m-l-lg" @click="handleCreatePayCode(item, index, 'online')">生成线上付款码</div>
            </div>
          </div>
        </view>
      </div>
      <!-- 验收放款 -->
      <div v-else-if="currentTabIndex === 1">
        <view v-if="detail.checkList">
          <!-- 根据receiptId分组显示 -->
          <div v-for="(group, groupIndex) in groupedCheckList" :key="groupIndex" class="check-group">
            <div class="group-header">
              <div class="group-title">
                第{{ getReceiptNum(group.receiptId) }}期收款
                <span class="payment-info">
                  <template v-if="getReceiptInfo(group.receiptId).payStatus === 'pay_todo'">
                    <span class="status-pending">待支付</span>
                  </template>
                  <template v-else-if="getReceiptInfo(group.receiptId).payStatus === 'pay_success'">
                    <span class="status-success">支付金额￥{{ getAmountThousands(getReceiptInfo(group.receiptId).receiptAmount) }}</span>
                    <span class="fee-info">，交易手续费￥{{ getAmountThousands(getReceiptInfo(group.receiptId).fee || 0) }}</span>
                  </template>
                </span>
              </div>
            </div>
            <div class="fund-custody-item" v-for="(item, index) in group.items" :key="index">
              <div class="op-p-y-lg op-flex-y-center op-flex-between">
                <div class="panel-title">第{{ item.checkNum }}期放款 ({{ item.checkNode }})</div>
                <div class="status">{{ item.checkStatusName }}</div>
              </div>
              <view class="op-flex-y-center">
                <div class="op-flex-1">
                  <text class="panel-label">放款比例：{{ item.checkRatio * 100 }}%</text>
                </div>
                <div class="op-flex-1">
                  <text class="panel-label">
                    放款金额：￥{{
                      getReceiptInfo(group.receiptId).payStatus === 'pay_success' ? getAmountThousands(item.checkAmount) : '****'
                    }}
                  </text>
                </div>
              </view>
              <!-- 未支付时的提示信息 -->
              <template v-if="getReceiptInfo(group.receiptId).payStatus === 'pay_todo'">
                <view class="payment-tip">
                  <text class="tip-text">注：客户支付对应款项后自动显示</text>
                </view>
              </template>
              <view class="remark-title">说明</view>
              <div class="op-flex-y-center">
                <text class="panel-label">{{ item.remark || '暂无' }}</text>
                <text
                  v-if="isEdit && item.checkStatus === 'confirm_todo'"
                  class="edit-icon iconfont icon-bianji2 op-m-l-lg"
                  @click="handleEditRemark(index, 'checkList')"
                ></text>
              </div>
              <template
                v-if="
                  isEdit &&
                  detail.customerStatus === '1' &&
                  item.checkStatus === 'confirm_todo' &&
                  (index === 0 || group.items[index - 1].checkStatus !== 'confirm_todo')
                "
              >
                <view class="remark-title">上传验收资料</view>
                <sl-upload
                  v-model="item.checkAttachmentList"
                  @changeImg="(e) => handleCheckImageChange(e, item)"
                  :disabled="false"
                  :deletable="true"
                  tipsText="注：大小不超过20M"
                ></sl-upload>
              </template>
              <template v-else-if="item.checkAttachmentList && item.checkAttachmentList.length > 0">
                <view class="remark-title">上传的验收资料</view>
                <sl-upload v-model="item.checkAttachmentList" :disabled="true" :deletable="false"></sl-upload>
              </template>
              <template v-if="item.signNameAttachmentList && item.signNameAttachmentList.length > 0">
                <div class="op-flex-y-center">
                  <view class="panel-label op-m-r-lg">业主签字</view>
                  <sl-upload v-model="item.signNameAttachmentList" :disabled="true" :deletable="false"></sl-upload>
                </div>
                <div class="op-flex-y-center" v-if="item.signNameAttachmentList[0].uploadDt">
                  <view class="panel-label op-m-r-lg">签字日期</view>
                  <text class="panel-label">{{ item.signNameAttachmentList[0].uploadDt || '暂无' }}</text>
                </div>
              </template>
              <div
                class="submit-btn op-m-t-lg"
                v-if="checkBtnShowFn(item, index) && getReceiptInfo(group.receiptId).payStatus === 'pay_success'"
                @click="handleCreateCheckCode(item, index)"
              >
                生成客户验收码
              </div>
            </div>
          </div>
        </view>
      </div>
    </div>
    <!-- 底部编辑按钮 -->
    <view class="foot-placeholder" style="height: 300rpx"></view>

    <u-popup :show="editRemarkShow" mode="center" @close="editRemarkShow = false" :safeAreaInsetBottom="false" bgColor="transparent">
      <div class="op-p-lg op-bg-fff" style="width: 500rpx; border-radius: 16rpx">
        <u--textarea v-model="editRemarkParams.remark" placeholder="请输入说明内容" count maxlength="100"></u--textarea>
        <view class="submit-btn op-m-t-lg" @click="handleEditRemarkAction()">确定</view>
      </div>
      <view class="op-flex-xy-center op-m-t-lg" @click="editRemarkShow = false">
        <u-icon name="close-circle" color="#fff" size="50rpx"></u-icon>
      </view>
    </u-popup>
    <u-popup :show="qrcodeShow" mode="center" @close="qrcodeHide" :safeAreaInsetBottom="false" bgColor="transparent">
      <div class="qrcode-panel">
        <view class="op-flex-xy-center">
          <image class="qrcode-title-image" :src="qrcodeTitleImg"></image>
        </view>
        <div class="qrcode-title">{{ qrcodeTitle }}</div>
        <div v-if="qrcodeTitle === '转账支付二维码'" class="qrcode-tips op-text-center">请转发该二维码给客户使用转账支付</div>
        <div v-if="qrcodeTitle === '在线支付二维码'">
          <div class="qrcode-tips op-text-center">请转发该二维码给客户使用线上支付</div>
          <div class="qrcode-tips op-text-center">
            <span v-if="supportedPayments.length > 0">（{{ supportedPayments.join('/') }}）</span>
          </div>
        </div>
        <div style="margin: 31rpx auto">
          <div class="qrcode-content op-flex-xy-center">
            <canvas canvas-id="qrcode" class="qrcode-img"></canvas>
          </div>
          <!-- <div v-if="qrcodeTitle === '在线支付二维码'" class="qrcode-tips op-text-center">请使用微信/支付宝扫码支付</div> -->
        </div>
        <!-- 隐藏画布用于合成整张海报（标题+二维码），不包含底部按钮 -->
        <canvas
          canvas-id="qrcodePoster"
          class="poster-canvas"
          style="width: 560rpx; height: 910rpx; position: absolute; left: -9999rpx; top: -9999rpx; opacity: 0"
        ></canvas>
        <view class="submit-btn" @click="handleQrcodeDownload()">下载二维码转发</view>
        <view class="submit-btn op-m-t-lg" @click="handleQrcodeLinkCopy()">复制链接转发</view>
      </div>
      <view class="op-flex-xy-center op-m-t-lg" @click="qrcodeHide">
        <u-icon name="close-circle" color="#fff" size="50rpx"></u-icon>
      </view>
    </u-popup>
    <u-popup :show="refundShow" mode="bottom" @close="refundShow = false" :closeable="true" round="24rpx">
      <div class="refund-panel op-p-x-50 op-p-b-lg">
        <div class="refund-title">查看退款记录</div>
        <div class="refund-content op-p-lg" v-for="(item, index) in detail.refundList" :key="index">
          <view class="cell op-flex-y-center op-flex-between">
            <view class="label">线上退款金额（支付原路返回）</view>
            <view class="value">￥{{ item.refundOnlineAmount }}</view>
          </view>
          <view class="cell op-flex-y-center op-flex-between">
            <view class="label">线下退款金额</view>
            <view class="value">￥{{ item.refundOfflineAmount }}</view>
          </view>
          <view class="cell op-flex-y-center op-flex-between">
            <view class="label">退款时间</view>
            <view class="value">{{ formatDate(item.refundDt, 'yyyy/MM/dd HH:mm:ss') }}</view>
          </view>
        </div>
        <view class="submit-btn" @click="refundShow = false">确定</view>
      </div>
    </u-popup>
    <u-popup :show="showTips" mode="center" @close="showTips = false" round="12rpx" zIndex="999999" :safeAreaInsetBottom="false">
      <view class="tips_dialog">
        <view>
          <view class="explain-box-line">填写客户身份证用于创建客户资金托管账号（非必填，若未填则由客户支付时补充）</view>
        </view>
      </view>
    </u-popup>
  </div>
</template>
<script>
import env from '@/utils/env'
import { mapGetters } from 'vuex'
import { handlePathV2, objectToQuery, formatDate, getAmountThousands } from '@/utils/tools'
import UQRCode from 'uqrcodejs'
const imagePath = '/MTDS/sale-tool-frontend/images/common'
export default {
  name: 'FundCustody',
  data() {
    return {
      refundMarkImg: handlePathV2({ path: `${imagePath}/yituikuan.png`, ossIsPro: true }),
      tabsList: ['客户支付', '验收放款'],
      receiptTypeList: [
        { value: 'custom', label: '定制类' },
        { value: 'decoration', label: '装修类' }
      ],
      currentTabIndex: 0,
      isEdit: false,
      detail: null,
      editRemarkShow: false,
      refundShow: false,
      qrcodeShow: false,
      editRemarkParams: {
        id: null,
        listType: '',
        index: 0,
        remark: ''
      },
      qrcodeTitle: '',
      qrcodeTitleImg: '',
      qrcodeUrl: '',
      query: { id: '' },
      hasInWhitelist: false,
      isIdCardVisible: false,
      showTips: false,
      merchantNoData: {}
    }
  },
  computed: {
    ...mapGetters(['workPermissionsMapList', 'userInfo']),
    checkRefundPermission() {
      return !!this.workPermissionsMapList['sale-tool-frontend/ziguanejia/tuikuan']
    },
    receiptTypeName() {
      if (!this.detail) {
        return ''
      }
      const rs = this.receiptTypeList.find((item) => item.value === this.detail.receiptType)
      return rs?.label || ''
    },
    // 计算属性：根据显示状态返回完整或屏蔽的身份证
    displayIdCard() {
      const idCard = this?.detail?.customerIdCard || ''
      // 如果身份证号为空或者不需要屏蔽显示，直接返回
      if (!idCard || this.isIdCardVisible) {
        return idCard
      }
      // 默认屏蔽中间 10 位：前 3 后 5 显示
      return idCard.replace(/^(\w{3})\w+(\w{4})$/, '$1**********$2')
    },
    // 计算属性：根据detail.checkList分组
    groupedCheckList() {
      if (!this.detail || !this.detail.checkList) {
        return []
      }
      const grouped = {}
      this.detail.checkList.forEach((item) => {
        const receiptId = item.receiptId
        if (!grouped[receiptId]) {
          grouped[receiptId] = {
            receiptId: receiptId,
            items: []
          }
        }
        grouped[receiptId].items.push(item)
      })
      return Object.values(grouped).sort((a, b) => a.receiptId - b.receiptId)
    },
    supportedPayments() {
      const payments = []
      if (this.merchantNoData.wxResult === '4') {
        payments.push('微信')
      }
      if (this.merchantNoData.zfbResult === '4') {
        payments.push('支付宝')
      }
      if (this.merchantNoData.applyResult === '4') {
        payments.push('云闪付')
      }
      return payments
    }
  },
  methods: {
    formatDate,
    getAmountThousands,
    handleClickTabs(index) {
      this.currentTabIndex = index
    },
    handleEditRemark(index, listType) {
      const item = this.detail[listType][index]
      this.editRemarkParams = {
        id: item.id,
        remark: item.remark || '',
        listType: listType,
        index: index
      }
      this.editRemarkShow = true
    },
    async handleEditRemarkAction() {
      const apiMap = {
        receiptList: 'fundCustody/fundCustomerReceiptUpdate',
        checkList: 'fundCustody/fundCustomerCheckUpdate'
      }
      const { id, remark, listType, index } = this.editRemarkParams
      const { status, message } = await this.$http(apiMap[listType], { id, remark })
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
      this.detail[listType][index].remark = remark
      this.editRemarkShow = false
    },
    async handleCheckImageChange(e, item) {
      const { status, message } = await this.$http('fundCustody/fundCustomerCheckUpdate', {
        id: item.id,
        checkAttachmentList: e
      })
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
    },
    async handleAttachmentImageChange(e, item) {
      const { status, message } = await this.$http('fundCustody/fundCustomerReceiptUploadFile', {
        id: item.id,
        receiptAttachments: e
      })
      if (!status) {
        this.$Toast(message || '操作失败')
        return
      }
    },
    handleEdit() {
      this.$jumpTo({ name: 'fund-custody-edit', params: { id: this.query.id } })
    },

    async handleCreatePayCode(item, index, payType) {
      //线上支付查询当前商场的商户信息
      if (payType === 'online') {
        const self = this
        const orgId = this.userInfo.orgId
        const isSubmit = await this.checkQueryMerchantNo(orgId, self)
        if (!isSubmit) {
          return
        }
      }
      this.qrcodeTitle = payType === 'online' ? '在线支付二维码' : '转账支付二维码'
      this.qrcodeTitleImg = handlePathV2({ path: `${imagePath}/ziguan-tongzhi.png`, ossIsPro: true })
      const urlParams = objectToQuery({
        type: 'payment',
        payType,
        phone: this.detail.customerTel,
        name: encodeURIComponent(this.detail.customerName),
        customerId: this.detail.id,
        customerReceiptId: item.id
      })
      const link = `${env.safedealUrl}/#/pages-business/customer-confirm/index?${urlParams}`
      const { status, data, message } = await this.$http('common/createShortUrl', { fullUrl: link })
      if (!status) {
        this.$Toast(message || '生成短链接失败')
        return
      }
      this.qrcodeUrl = data.url
      if (payType === 'online') {
        // 当前为线上支付时，需要记录支付链接交给云闪付，所以此处做记录并且如果报错需要卡住流程
        const { status, message } = await this.$http('fundCustody/fundCustomerReceiptUpdate', {
          id: item.id,
          payQrCode: this.qrcodeUrl
        })
        if (!status) {
          this.$Toast(message || '记录二维码短链失败')
          return
        }
      }
      this.qrcodeShow = true
      this.createQrcode()
    },
    checkQueryMerchantNo: async (orgId, self) => {
      const { status, data } = await self.$http('fundCustody/queryMerchantNo', { id: orgId })
      if (status && data) {
        self.merchantNoData = data
        const isSubmit = await new Promise((resolve) => {
          //商场中信托管商户进件成功，未开通云闪付、微信和支付宝:B端发起支付页面弹框告知导购引导客户使用转账支付。
          if (data.applyResult === '99') {
            uni.showModal({
              title: '温馨提示',
              content: `由于商场目前只开通了转账支付，请引导客户使用转账支付。若要开通云闪付/微信/支付宝支付，请通知商场系统管理员（admin）继续完成银商支付进件。`,
              confirmText: '确定',
              showCancel: false,
              success: (res) => {
                if (res.confirm) {
                  resolve(false)
                }
              }
            })
          }
          //商场开通了云闪付、微信和支付宝未开通时：B端发起支付页面弹框告知导购引导客户使用云闪付支付。
          // else if (data.applyResult === '4' && data.wxResult === '99' && data.zfbResult === '99') {
          //   uni.showModal({
          //     title: '温馨提示',
          //     content: `由于商场目前只开通了云闪付支付，请引导客户使用云闪付APP扫码支付。若要开通微信/支付宝支付，请通知商场系统管理员（admin）继续完成微信和支付宝商户进件。`,
          //     confirmText: '确定',
          //     success: (res) => {
          //       if (res.confirm) {
          //         resolve(true)
          //       } else if (res.cancel) {
          //         resolve(false)
          //       }
          //     }
          //   })
          // }
          // 如果都不满足条件，直接返回 true
          else {
            resolve(true)
          }
        })
        return isSubmit
      }
      return true
    },
    checkBtnShowFn(item, index) {
      if (
        this.isEdit &&
        item.checkStatus === 'confirm_todo' &&
        (index === 0 || this.detail.checkList[index - 1].checkStatus !== 'confirm_todo')
      ) {
        const totalReceiptRatio = this.detail.receiptList.reduce((total, receipt) => {
          return receipt.payStatus === 'pay_success' ? total + Math.round((receipt.receiptRatio || 0) * 100) : total
        }, 0)
        const totalCheckRatio = this.detail.checkList.reduce((total, check, i) => {
          return i <= index ? total + Math.round((check.checkRatio || 0) * 100) : total
        }, 0)
        return totalCheckRatio <= totalReceiptRatio
      } else {
        return false
      }
    },
    async handleCreateCheckCode(item, index) {
      if (!item.canCheck) {
        uni.showModal({
          title: '温馨提示',
          content: `资金款项处理中，预计支付后 1 个工作日内处理完毕(周末顺延)，届时再确认验收。`,
          showCancel: false
        })
        return
      }
      this.qrcodeTitle = '客户验收二维码'
      this.qrcodeTitleImg = handlePathV2({ path: `${imagePath}/ziguan-yanshou.png`, ossIsPro: true })
      this.qrcodeShow = true
      const urlParams = objectToQuery({
        type: 'acceptance',
        phone: this.detail.customerTel,
        name: encodeURIComponent(this.detail.customerName),
        customerId: this.detail.id,
        customerCheckId: item.id
      })
      const link = `${env.safedealUrl}/#/pages-business/customer-confirm/index?${urlParams}`
      const { status, data, message } = await this.$http('common/createShortUrl', { fullUrl: link })
      if (!status) {
        this.$Toast(message || '生成短链接失败')
        return
      }
      this.qrcodeUrl = data.url
      this.createQrcode()
    },
    createQrcode() {
      wx.setPageStyle({ style: { overflow: 'hidden' } })
      setTimeout(() => {
        // 获取uQRCode实例
        const qr = new UQRCode()
        // 设置二维码内容
        qr.data = this.qrcodeUrl
        // 设置二维码大小，必须与canvas设置的宽高一致
        qr.size = 143
        // 调用制作二维码方法
        qr.make()
        // 获取canvas上下文
        // 设置uQRCode实例的canvas上下文
        qr.canvasContext = uni.createCanvasContext('qrcode', this)
        // 调用绘制方法将二维码图案绘制到canvas上
        qr.drawCanvas()
      }, 50)
    },
    qrcodeHide() {
      this.qrcodeShow = false
      wx.setPageStyle({ style: { overflow: 'unset' } })
    },
    // 下载二维码
    handleQrcodeDownload() {
      // 1. 先把二维码画布转临时图
      uni.canvasToTempFilePath(
        {
          canvasId: 'qrcode',
          success: (qr) => {
            const posterWidth = 560 // rpx
            const posterHeight = 910 // rpx
            // 2. 将rpx转px（在小程序端1rpx=屏幕宽度/750px）
            const systemInfo = uni.getSystemInfoSync()
            const rpx2px = (val) => Math.round((val * systemInfo.windowWidth) / 750)

            // 先获取标题图片本地路径
            uni.getImageInfo({
              src: this.qrcodeTitleImg,
              success: (img) => {
                const ctx = uni.createCanvasContext('qrcodePoster', this)

                // 整体白底
                ctx.setFillStyle('#FFFFFF')
                ctx.fillRect(0, 0, rpx2px(posterWidth), rpx2px(posterHeight))

                // 顶部渐变，参考组件背景: linear-gradient(180deg,#a7c3ff 0%, #f5f8ff 12%, #ffffff 100%)
                const grad = ctx.createLinearGradient(0, 0, 0, rpx2px(260))
                grad.addColorStop(0, '#A7C3FF')
                grad.addColorStop(0.5, '#F5F8FF')
                grad.addColorStop(1, '#FFFFFF')
                ctx.setFillStyle(grad)
                ctx.fillRect(0, 0, rpx2px(posterWidth), rpx2px(260))

                // 标题插图（在标题文本上方）
                ctx.drawImage(img.path, rpx2px((posterWidth - 282) / 2), rpx2px(40), rpx2px(282), rpx2px(180))

                // 标题文字（加粗）
                ctx.setFillStyle('#0A215A')
                ctx.setTextAlign('center')
                ctx.font = `bold ${rpx2px(36)}px sans-serif`
                ctx.fillText(this.qrcodeTitle, rpx2px(posterWidth / 2), rpx2px(280))

                // 卡片背景（等同 .qrcode-content 样式：padding:24rpx; 背景渐变; 圆角24rpx）
                const cardW = 350
                const cardH = 350
                const cardX = (posterWidth - cardW) / 2
                const cardY = 310
                const radius = 24
                // 绘制圆角矩形
                const drawRoundRect = (x, y, w, h, r) => {
                  const px = rpx2px
                  const rr = rpx2px(r)
                  ctx.beginPath()
                  ctx.moveTo(px(x) + rr, px(y))
                  ctx.arcTo(px(x) + px(w), px(y), px(x) + px(w), px(y) + px(h), rr)
                  ctx.arcTo(px(x) + px(w), px(y) + px(h), px(x), px(y) + px(h), rr)
                  ctx.arcTo(px(x), px(y) + px(h), px(x), px(y), rr)
                  ctx.arcTo(px(x), px(y), px(x) + px(w), px(y), rr)
                  ctx.closePath()
                }
                drawRoundRect(cardX, cardY, cardW, cardH, radius)
                const cardGrad = ctx.createLinearGradient(0, rpx2px(cardY + cardH), 0, rpx2px(cardY))
                cardGrad.addColorStop(0, '#FFFFFF')
                cardGrad.addColorStop(1, '#EBF1FF')
                ctx.setFillStyle(cardGrad)
                ctx.fill()

                // 二维码图
                const qrSize = 286 // 143px ~= 286rpx
                const qrX = (posterWidth - qrSize) / 2
                const qrY = cardY + (cardH - qrSize) / 2
                ctx.drawImage(qr.tempFilePath, rpx2px(qrX), rpx2px(qrY), rpx2px(qrSize), rpx2px(qrSize))

                // tips（仅在线支付二维码显示）
                // if (this.qrcodeTitle === '在线支付二维码') {
                //   ctx.setFillStyle('#666666')
                //   ctx.setFontSize(rpx2px(24))
                //   ctx.setTextAlign('center')
                //   ctx.fillText('请使用微信/支付宝扫码支付', rpx2px(posterWidth / 2), rpx2px(720))
                // }

                ctx.draw(false, () => {
                  // 3. 输出整张海报
                  uni.canvasToTempFilePath(
                    {
                      canvasId: 'qrcodePoster',
                      success: (res) => {
                        uni.saveImageToPhotosAlbum({
                          filePath: res.tempFilePath,
                          success: () => {
                            this.$Toast('保存成功！')
                          },
                          fail: (err) => {
                            if (err.errMsg === 'saveImageToPhotosAlbum:fail auth deny') {
                              uni.showModal({
                                title: '提示',
                                content: '若点击不授权，将无法使用保存图片功能',
                                cancelText: '不授权',
                                cancelColor: '#999',
                                confirmText: '去授权',
                                confirmColor: '#f94218',
                                success: (res) => {
                                  if (res.confirm) {
                                    uni.openSetting({ success() {} })
                                  }
                                }
                              })
                            } else {
                              this.$Toast('保存失败！')
                            }
                          }
                        })
                      }
                    },
                    this
                  )
                })
              }
            })
          }
        },
        this
      )
    },
    // 复制链接转发
    handleQrcodeLinkCopy() {
      const tips = {
        转账支付二维码: '【装修资金托管支付确认 请点击链接登录确认信息后再进行支付】',
        在线支付二维码: '【装修资金托管支付确认 请使用微信/支付宝打开后登录确认信息后再进行支付】',
        客户验收二维码: '【装修验收确认 请点击链接登录确认信息后再进行验收】'
      }
      this.$copyText(this.qrcodeUrl + tips[this.qrcodeTitle])
    },

    handleRefund() {
      if (!this.detail?.canRefund) {
        uni.showModal({
          title: '温馨提示',
          content: `资金款项处理中，预计支付后 1 个工作日内处理完毕(周末顺延)，届时再退款。`,
          showCancel: false
        })
        return
      }
      this.$jumpTo({
        name: 'fund-custody-refund',
        params: {
          id: this.query.id
        }
      })
    },

    async getDetail() {
      const { status, data, message } = await this.$http('fundCustody/fundCustomerDetail', { id: this.query.id })
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      this.detail = data
    },
    async checkWhitelist() {
      // 根据白名单提供入口，添加【生成线上付款码】按钮
      this.hasInWhitelist = await this.$http('customer/checkWhitelist', {
        businessType: 'mtds_fund_escrow_pay_market',
        businessId: this.userInfo.orgNo
      })
        .then((res) => res.status && res.data)
        .catch((_) => false)
      return this.hasInWhitelist
    },
    toggleIdCardVisibility() {
      this.isIdCardVisible = !this.isIdCardVisible
      return this.hasInWhitelist
    },
    // 获取收款计划登记号
    getReceiptNum(receiptId) {
      const receipt = this.detail.receiptList.find((r) => r.id === receiptId)
      return receipt ? receipt.receiptNum : 'N/A'
    },
    // 获取收款信息
    getReceiptInfo(receiptId) {
      const receipt = this.detail.receiptList.find((r) => r.id === receiptId)
      return receipt || {}
    }
  },
  onLoad(query) {
    this.query = query
    this.isEdit = query.isEdit === 'true'
    this.getDetail()
    uni.$on('fundCustodyDetailUpdate', () => {
      this.getDetail()
    })

    // 获取线上白名单权限
    this.checkWhitelist()
  },
  onUnload() {
    uni.$off('fundCustodyDetailUpdate')
  }
}
</script>
<style lang="scss" scoped>
.fund-custody-detail {
  .customer-bg {
    background-image: linear-gradient(180deg, #215dff 0%, #ffffff 100%);
    border-radius: 24rpx;
    padding: 40rpx 24rpx 35rpx;
  }
  .card {
    background: #ffffff;
    border-radius: 16rpx;
    position: relative;
    overflow: hidden;
    margin-bottom: 24rpx;
  }
  .customer-title {
    position: relative;
    color: #fff;
    line-height: 50rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 36rpx;
    padding: 0 24rpx 24rpx;
  }
  .customer-content {
    position: relative;
    background-image: linear-gradient(180deg, #ffffffa3 0%, #ffffff 87%);
    border: 1rpx solid #ffffff;
    border-radius: 24rpx;

    .refund-mark {
      position: absolute;
      right: 0;
      top: 0;
      width: 120rpx;
      height: 120rpx;
    }
  }
  .desc {
    line-height: 40rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
  }
  .name-panel {
    position: relative;
    .bg-line {
      position: absolute;
      height: 22rpx;
      background-image: linear-gradient(90deg, #d0ddff 0%, #b6d4ff 100%);
      border-radius: 32rpx;
      left: 0;
      right: 0;
      bottom: 0;
    }
  }
  .name {
    position: relative;
    z-index: 1;
    line-height: 50rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 36rpx;
    color: #333333;
  }
  .phone-icon {
    font-size: 36rpx;
    color: #06c285;
  }
  .eye-icon {
    font-size: 28rpx;
    color: #666;
  }
  .phone {
    line-height: 40rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 28rpx;
    color: #333333;
  }
  .status {
    line-height: 40rpx;
    font-family: PingFangSC-Regular;
    font-size: 28rpx;
    color: #4367ff;
    text-align: right;
  }
  .address-panel {
    margin: 30rpx 0;
  }
  .address-icon {
    color: #cccccc;
    margin-right: 12rpx;
    font-size: 24rpx;
  }
  .address {
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    font-size: 24rpx;
    color: #666666;
  }
  .amount {
    color: #333;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
  }

  .btn {
    background: #eef6ff;
    border: 1rpx solid #e5f0fd;
    border-radius: 45rpx;
    line-height: 88rpx;

    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 32rpx;
    color: #4378ff;
    text-align: center;
  }
  .tab-list {
    height: 84rpx;
  }
  .tab-item {
    margin-right: 48rpx;
    position: relative;
    line-height: 45rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 32rpx;
    color: #333333;
    &.active {
      font-weight: 600;
      font-family: PingFangSC-Semibold;
      color: #4378ff;
      &::after {
        content: '';
        position: absolute;
        bottom: -17rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 40rpx;
        height: 5rpx;
        background: #4378ff;
        border-radius: 3rpx 3rpx 0 0;
      }
    }
  }
  .tips-panel {
    margin: 24rpx 0 5rpx;
    .tips-text {
      line-height: 32rpx;
      font-family: PingFangSC-Regular;
      font-weight: 400;
      font-size: 23rpx;
      color: #474b4e;
    }
  }

  .fund-custody-item {
    & + .fund-custody-item {
      margin-top: 24rpx;
      border-top: 1px solid #f5f5f5;
    }
    .panel-title {
      line-height: 45rpx;
      font-family: PingFangSC-Semibold;
      font-weight: 600;
      font-size: 32rpx;
    }
    .panel-label {
      line-height: 40rpx;
      font-size: 28rpx;
      // color: #333333;
    }
    .remark-title {
      line-height: 45rpx;
      font-family: PingFangSC-Regular;
      font-weight: 400;
      font-size: 32rpx;
      color: #333333;
      margin-top: 28rpx;
      margin-bottom: 10rpx;
    }
    .edit-icon {
      color: #4367ff;
      font-size: 36rpx;
    }

    .payment-tip {
      margin: 16rpx 0;
      padding: 16rpx 20rpx;
      background: #fff7e6;
      border-radius: 8rpx;
      border: 1px solid #ffd591;

      .tip-text {
        font-size: 24rpx;
        color: #d46b08;
        line-height: 32rpx;
      }
    }
  }
  .check-group {
    background-image: linear-gradient(-89deg, #f2f8ff 7%, #e4ecff 94%);
    margin-top: 24rpx;
    border-radius: 20rpx;
    padding: 0 20rpx 20rpx;
    .group-header {
      padding: 20rpx 0;
      .group-title {
        line-height: 45rpx;
        font-family: PingFangSC-Regular;
        font-size: 30rpx;
        font-weight: 400;

        .payment-info {
          margin-left: 20rpx;
          font-size: 28rpx;
          font-weight: 400;
          .status-pending {
            color: #ff6b35;
          }

          .fee-info {
            font-size: 28rpx;
            font-weight: 400;
          }
        }
      }
    }
  }
}
// 底部操作区
.fund-custody-footer {
  position: fixed;
  width: 100%;
  left: 0;
  bottom: 0;
  box-shadow: 0px 2px 4px 0px #333;
  z-index: 9;
  box-sizing: border-box;
  background: #fff;
}
.qrcode-panel {
  box-sizing: border-box;
  width: 560rpx;
  height: 940rpx;
  padding: 0 54rpx;
  background-image: linear-gradient(180deg, #a7c3ff 0%, #f5f8ff 12%, #ffffff 100%);
  border-radius: 40rpx;
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: center;
  .qrcode-title-image {
    width: 282rpx;
    height: 180rpx;
  }
  .qrcode-title {
    line-height: 50rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 36rpx;
    color: #0a215a;
    text-align: center;
  }
  .qrcode-content {
    box-sizing: border-box;
    width: 350rpx;
    height: 350rpx;
    padding: 24rpx;
    background-image: linear-gradient(0deg, #ffffff 0%, #ebf1ff 100%);
    border-radius: 24rpx;
  }
  .qrcode-img {
    width: 143px;
    height: 143px;
  }
  .qrcode-tips {
    font-size: 24rpx;
    line-height: 40rpx;
    color: #666;
    span {
      color: red;
      font-weight: 600;
    }
  }
}
.submit-btn {
  line-height: 88rpx;
  color: #fff;
  background: #4378ff;
  border-radius: 44rpx;
  font-size: 32rpx;
  text-align: center;
}
.refund-title {
  line-height: 50rpx;
  font-family: PingFangSC-Medium;
  font-weight: 500;
  font-size: 36rpx;
  color: #333333;
  text-align: center;
  margin: 50rpx 0 20rpx;
}
.tips_dialog {
  width: 600rpx;
  padding: 40rpx;
  font-size: 28rpx;
  color: #666666;
  .explain-box-line {
    margin-bottom: 10rpx;
  }
}
</style>
