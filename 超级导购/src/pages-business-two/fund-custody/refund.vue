<template>
  <div class="fund-custody-refund">
    <div class="bg"></div>
    <div class="panel">
      <div class="panel-title">填写退款金额</div>
      <div class="op-flex-y-center op-flex-between">
        <div class="desc1 op-flex-y-center">
          <text class="op-m-r-lg">客户已确定支付金额</text>
          <text class="amount">￥ {{ getAmountThousands(params.totalReceiptAmount) }}</text>
        </div>
        <div class="op-flex-y-center op-color-main" @click="initData()">
          <text class="iconfont icon-shuaxin op-font-sm"></text>
          <text class="op-m-l-sm op-font-sm">刷新</text>
        </div>
      </div>
      <div class="desc2">-- 本次收款计划客户账户余额：￥{{ getAmountThousands(params.refundOnlineAmount) }}</div>
      <div class="desc2">-- 当前商场账户余额：{{ orgBalance === -1 ? '查询失败' : '￥' + getAmountThousands(orgBalance) }}</div>
      <div class="line"></div>
      <div class="desc1 op-flex-y-center" @click="editTotalRefundAmount">
        <text class="op-m-r-lg">本次退款金额</text>
        <text class="amount">￥ {{ getAmountThousands(totalRefundAmount) }}</text>
        <text class="iconfont icon-bianji2 op-m-l-lg op-color-main"></text>
      </div>
    </div>
    <div class="panel" v-if="checkList.length > 0">
      <div class="panel-title">选择划回金额</div>
      <div class="tips-panel">
        <div class="op-flex-y-center">
          <u-icon name="info-circle" color="#575B66" size="24rpx"></u-icon>
          <view class="tips-desc op-m-l-sm">温馨提示：</view>
        </div>
        <view class="tips-desc red op-m-t-sm">1、划回资金是指已完成客户验收放款到经销商账户的资金，需确认划回客户账户才能退款给客户。</view>
        <view class="tips-desc red op-m-t-sm">2、请先选择已放款期数并确认划回金额（若只部分退款，可跟客户协商后，修改划回金额）。</view>
      </div>
      <div class="table">
        <div class="header op-flex-y-center">
          <div class="checkbox-panel"></div>
          <div class="name-panel">已放款期数</div>
          <div class="amount-panel">放款金额</div>
          <div class="amount-panel">划回金额</div>
        </div>
        <div
          class="row op-flex-y-center"
          :class="{ disabled: item.disabled }"
          @click="handleItemClick(item)"
          v-for="(item, index) in checkList"
          :key="index"
        >
          <div class="checkbox-panel op-flex-xy-center">
            <u-icon v-if="item.checked" name="checkmark-circle-fill" color="#4378ff" size="36rpx"></u-icon>
          </div>
          <div class="name-panel">第{{ item.checkNum }}期({{ item.checkNode }})</div>
          <!-- <div class="radio-panel">{{ item.checkRatio * 100 }}%</div> -->
          <div class="amount-panel">￥{{ getAmountThousands(item.checkAmount) }}</div>
          <div class="amount-panel underline" @click.stop="editItemRefundAmount(index)">
            ￥{{ getAmountThousands(item.refundAmount) }}
            <text class="iconfont icon-bianji2 op-m-l-lg op-color-main"></text>
          </div>
        </div>
      </div>
      <view class="submit-btn" :class="{ disabled: step1Disabled }" @click="handleSubmitStep1()">确认划回金额</view>
    </div>

    <div class="panel">
      <div class="panel-title">计算退款组成</div>
      <div class="desc1 op-flex-y-center">
        <text class="op-m-r-lg">线上退款共计</text>
        <text class="amount">￥ {{ getAmountThousands(params.refundOnlineAmount) }}</text>
      </div>
      <div class="desc1 op-flex-y-center op-m-t-base">
        <text class="op-m-r-lg">线下退款共计</text>
        <text class="amount">￥ {{ getAmountThousands(refundOfflineAmount) }}</text>
      </div>
      <div class="tips-panel op-m-t-lg">
        <div class="op-flex-y-center">
          <u-icon name="info-circle" color="#575B66" size="24rpx"></u-icon>
          <view class="tips-desc op-m-l-sm">温馨提示：</view>
        </div>
        <view class="tips-desc red op-m-t-sm">
          1、线上退款金额在客户确认后，系统会自动退还给客户；线下退款金额是需要经销商在线下退给客户，这部分金额系统不会自动退还。
        </view>
        <view class="tips-desc red op-m-t-sm">
          2、转发给客户确认退款后，请引导客户在确认退款页面点击“去提现”完成提现操作才能到账（提现手续费默认客户承担，手续费按银行实际产生为准。）
        </view>
      </div>
      <view class="submit-btn op-m-t-lg" @click="handleSubmit()">确认退款并生成二维码</view>
    </div>
    <u-popup :show="qrcodeShow" mode="center" @close="qrcodeHide" :safeAreaInsetBottom="false" bgColor="transparent">
      <div class="qrcode-panel">
        <view class="op-flex-xy-center">
          <image class="qrcode-title-image" :src="qrcodeTitleImg"></image>
        </view>
        <div class="qrcode-title">{{ qrcodeTitle }}</div>
        <div class="qrcode-content op-flex-xy-center">
          <canvas canvas-id="qrcode" class="qrcode-img"></canvas>
        </div>
        <!-- 隐藏画布用于导出整张海报，不包含底部按钮 -->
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
  </div>
</template>
<script>
import env from '@/utils/env'
import { handlePathV2, objectToQuery, getAmountThousands, isNumber } from '@/utils/tools'
import UQRCode from 'uqrcodejs'
import { Alert, Toast, Modal } from '@/utils/dialog'
const imagePath = '/MTDS/sale-tool-frontend/images/common'
// 判断是否存在小数点
const isDecimal = (a) => /\./.test(a.toString())
// 创建一个安全加法，如果有小数，则先都先乘以10
const arrayTotal = (arr) =>
  arr.reduce((total, item) => {
    let n = 1
    let ia = item
    while (isDecimal(total) || isDecimal(ia)) {
      n *= 10
      total *= 10
      ia *= 10
    }
    return (total + ia) / n
  }, 0)
export default {
  name: 'FundCustody',
  data() {
    return {
      query: { id: '' },
      detail: null,
      orgBalance: 0,
      checkList: [],
      totalRefundAmount: 0,
      params: {
        totalReceiptAmount: 0,
        refundOnlineAmount: 0,
        refundOfflineAmount: 0
      },
      qrcodeShow: false,
      qrcodeTitle: '',
      qrcodeTitleImg: '',
      qrcodeUrl: ''
    }
  },
  computed: {
    refundOfflineAmount() {
      let n = 1
      let ia = this.totalRefundAmount
      let ib = this.params.refundOnlineAmount
      while (isDecimal(ia) || isDecimal(ib)) {
        n *= 10
        ia *= 10
        ib *= 10
      }
      return Number(((ia - ib) / n).toFixed(2))
    },
    totalAmount() {
      return arrayTotal(this.checkList.filter((x) => x.checked).map((x) => x.refundAmount))
    },
    step1Disabled() {
      return this.checkList.every((item) => !item.checked) || this.orgBalance < this.totalAmount
    }
  },
  methods: {
    getAmountThousands,
    async getOrgBalance() {
      const { status, data, message } = await this.$http('fundCustody/fundQueryUserBalance')
      if (!status) {
        this.$Toast(message || '获取商场余额失败')
        this.orgBalance = -1
        return
      }
      this.orgBalance = data.data.amount
    },
    handleItemClick(item) {
      if (!item.disabled) {
        item.checked = !item.checked
      }
    },
    async queryRefundAmount() {
      const { status, data, message } = await this.$http('fundCustody/queryRefundOnlineAmount', {
        customerId: this.query.id
      })
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      this.params = data
      // 初始化一次退款金额后续可编辑，重新查询不改变
      if (!this.totalRefundAmount) {
        this.totalRefundAmount = data.totalReceiptAmount
      }
    },
    editTotalRefundAmount() {
      Modal({
        title: '请输入退款金额',
        // content: `请输入退款金额（最多可退款${this.params.totalReceiptAmount}元）`,
        placeholderText: `最多可退款${this.params.totalReceiptAmount}元`,
        editable: true,
        confirm: (content) => {
          console.log('editTotalRefundAmount', content)
          if (!content) {
            this.$Toast('请输入退款金额')
          } else if (!isNumber(Number(content))) {
            this.$Toast('请输入数字')
          } else if (Number(content) <= 0) {
            this.$Toast('金额需要大于0元')
          } else if (Number(content) > this.params.totalReceiptAmount) {
            this.$Toast(`最多可退款${this.params.totalReceiptAmount}元`)
          } else {
            this.totalRefundAmount = Number(content)
          }
        }
      })
    },
    editItemRefundAmount(index) {
      Modal({
        title: '请输入退款金额',
        // content: `请输入退款金额（最多可退款${this.params.totalReceiptAmount}元）`,
        placeholderText: `最多可退款${this.checkList[index].checkAmount}元`,
        editable: true,
        confirm: (content) => {
          console.log('editTotalRefundAmount', content)
          if (!content) {
            this.$Toast('请输入退款金额')
          } else if (!isNumber(Number(content))) {
            this.$Toast('请输入数字')
          } else if (Number(content) <= 0) {
            this.$Toast('金额需要大于0元')
          } else if (Number(content) > this.checkList[index].checkAmount) {
            this.$Toast(`最多可退款${this.checkList[index].checkAmount}元`)
          } else {
            this.checkList[index].refundAmount = Number(content)
          }
        }
      })
    },

    async handleSubmitStep1() {
      if (this.checkList.every((item) => !item.checked)) {
        return Toast('请选择需要退款的记录')
      }
      if (this.orgBalance < this.totalAmount) {
        return Toast('商场账户余额不足')
      }
      const { status, message } = await this.$http('fundCustody/refundTransfer', {
        customerId: this.query.id,
        // checkIds: this.checkList.filter((x) => x.checked).map((x) => x.id)
        refundCmds: this.checkList
          .filter((x) => x.checked)
          .map((x) => ({
            id: x.id,
            refundAmount: x.refundAmount
          }))
      })
      if (!status) {
        Alert(message || '操作失败')
        return
      }
      this.initData()
    },
    async handleSubmit() {
      this.$showLoading()
      const { status, data, message } = await this.$http('fundCustody/createRefund', {
        customerId: this.query.id,
        refundOnlineAmount: this.params.refundOnlineAmount,
        refundOfflineAmount: this.refundOfflineAmount
      })
      this.$hideLoading()
      if (!status) {
        this.$Toast(message || '创建退款失败')
        return
      }
      this.handleCreatePayCode(data.id)
    },
    async handleCreatePayCode(id) {
      this.qrcodeTitle = '客户退款二维码'
      this.qrcodeTitleImg = handlePathV2({ path: `${imagePath}/ziguan-tuikuan.png`, ossIsPro: true })
      this.qrcodeShow = true
      const urlParams = objectToQuery({
        type: 'refund',
        phone: this.detail.customerTel,
        name: encodeURIComponent(this.detail.customerName),
        customerId: this.detail.id,
        customerRefundId: id
      })
      const link = `${env.safedealUrl}/#/pages-business/customer-refund/index?${urlParams}`
      const { status, data, message } = await this.$http('common/createShortUrl', { fullUrl: link })
      if (!status) {
        this.$Toast(message || '获取失败')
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
    // 下载二维码（导出整张退款二维码海报）
    handleQrcodeDownload() {
      uni.canvasToTempFilePath(
        {
          canvasId: 'qrcode',
          success: (qr) => {
            const posterWidth = 560 // rpx
            const posterHeight = 910 // rpx
            const systemInfo = uni.getSystemInfoSync()
            const rpx2px = (val) => Math.round((val * systemInfo.windowWidth) / 750)

            uni.getImageInfo({
              src: this.qrcodeTitleImg,
              success: (img) => {
                const ctx = uni.createCanvasContext('qrcodePoster', this)
                // 白底
                ctx.setFillStyle('#FFFFFF')
                ctx.fillRect(0, 0, rpx2px(posterWidth), rpx2px(posterHeight))
                // 顶部渐变（与支付二维码一致）
                const grad = ctx.createLinearGradient(0, 0, 0, rpx2px(260))
                grad.addColorStop(0, '#A7C3FF')
                grad.addColorStop(0.5, '#F5F8FF')
                grad.addColorStop(1, '#FFFFFF')
                ctx.setFillStyle(grad)
                ctx.fillRect(0, 0, rpx2px(posterWidth), rpx2px(260))

                // 标题插图
                ctx.drawImage(img.path, rpx2px((posterWidth - 282) / 2), rpx2px(40), rpx2px(282), rpx2px(180))
                // 标题文字（加粗）
                ctx.setFillStyle('#0A215A')
                ctx.setTextAlign('center')
                ctx.font = `bold ${rpx2px(36)}px sans-serif`
                ctx.fillText(this.qrcodeTitle, rpx2px(posterWidth / 2), rpx2px(280))

                // 卡片背景（等同 .qrcode-content 样式）
                const cardW = 350
                const cardH = 350
                const cardX = (posterWidth - cardW) / 2
                const cardY = 310
                const radius = 24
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

                // 二维码
                const qrSize = 286
                const qrX = (posterWidth - qrSize) / 2
                const qrY = cardY + (cardH - qrSize) / 2
                ctx.drawImage(qr.tempFilePath, rpx2px(qrX), rpx2px(qrY), rpx2px(qrSize), rpx2px(qrSize))

                ctx.draw(false, () => {
                  uni.canvasToTempFilePath(
                    {
                      canvasId: 'qrcodePoster',
                      success: (res) => {
                        uni.saveImageToPhotosAlbum({
                          filePath: res.tempFilePath,
                          success: () => this.$Toast('保存成功！'),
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
      this.$copyText(this.qrcodeUrl + '【退款确认 请点击链接登录核对退款信息后再进行确认】')
    },
    async getDetail() {
      const { status, data, message } = await this.$http('fundCustody/fundCustomerDetail', { id: this.query.id })
      if (!status) {
        this.$Toast(message || '获取失败')
        return
      }
      this.detail = data
      // 格式化计划
      this.checkList = data.checkList
        .map((x) => {
          const checked = x.bankFundStatus === 'trans_success' && x.isRefund === false
          return {
            ...x,
            checked,
            refundAmount: x.checkAmount,
            disabled: !checked
          }
        })
        .filter((x) => !x.disabled)
    },
    initData() {
      this.getDetail()
      this.getOrgBalance()
      this.queryRefundAmount()
    }
  },
  async onLoad(query) {
    this.query = query
    this.initData()
  }
}
</script>
<style lang="scss" scoped>
.fund-custody-refund {
  padding: 36rpx 24rpx;
  position: relative;
  .bg {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: -1;
    height: 338rpx;
    background-image: linear-gradient(180deg, #215dff 0%, #f1f3f5 100%);
  }
  .panel {
    background: #ffffff;
    border-radius: 16rpx;
    position: relative;
    overflow: hidden;
    margin-bottom: 24rpx;
    padding: 36rpx 24rpx;
    color: #333333;
  }
  .panel-title {
    margin-bottom: 24rpx;
    line-height: 45rpx;
    font-family: PingFangSC-Semibold;
    font-weight: 600;
    font-size: 32rpx;
  }
  .desc1 {
    line-height: 40rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    .amount {
      line-height: 42rpx;
      font-family: PingFangSC-Semibold;
      font-weight: 600;
      font-size: 30rpx;
    }
  }
  .desc2 {
    margin-top: 16rpx;
    line-height: 33rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 24rpx;
  }
  .line {
    margin: 24rpx 0;
    border-bottom: 1rpx solid #e0e0e0;
  }
  .table {
    background-color: #fff;
    margin: 24rpx 0;
    line-height: 40rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 28rpx;
    color: #333333;
    .header {
      color: #666;
    }
    .row {
      height: 80rpx;
      &.disabled {
        color: #ccc;
      }
    }
    .checkbox-panel {
      width: 48rpx;
    }
    .name-panel {
      flex: 1;
    }
    .amount-panel {
      min-width: 178rpx;
      white-space: nowrap;
      &.underline {
        line-height: 79rpx;
        border-bottom: 1rpx solid #f5f5f5;
      }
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
  &.disabled {
    opacity: 0.5;
  }
}
.tips-panel {
  .tips-desc {
    line-height: 32rpx;
    font-family: PingFangSC-Regular;
    font-weight: 400;
    font-size: 23rpx;
    color: #474b4e;
  }
  .red {
    color: red;
  }
}
.qrcode-panel {
  box-sizing: border-box;
  width: 560rpx;
  height: 910rpx;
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
    margin: 31rpx auto;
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
}
</style>
