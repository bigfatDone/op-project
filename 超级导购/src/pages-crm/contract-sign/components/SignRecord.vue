<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2025-09-18 11:50:43
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-10-12 14:56:50
 * @FilePath: \sale-tool-frontend\src\pages-crm\contract-sign\components\SignRecord.vue
-->
<template>
  <!-- 电子签约 -->
  <view class="contract-management">
    <view class="section-title op-card-title">电子签约记录</view>
    <u-loadmore v-if="loading === 'loading'" :status="loading" loading-text="努力加载中" bgColor="transparent" />
    <view v-else class="content-box">
      <u-empty
        v-if="list.length === 0 && loading === 'success'"
        mode="list"
        text="暂无数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <view v-for="(item, index) in list" :key="index" class="record-item op-p-base">
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg op-nowrap op-flex-1">{{ item.name }}({{ item.econtractNo || '' }})</view>
          <view class="content sign-status">
            <view>{{ item.signStatusName }}</view>
          </view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <!-- TODO 待确认 -->
          <view class="op-m-r-lg">电子签约印章</view>
          <view class="content op-flex-1">
            <view class="op-text-left">{{ item.econtractOfficialSeal || '' }}</view>
          </view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg">品牌品类</view>
          <view class="content op-flex-1 op-text-left">
            <view v-for="(order, oIndex) in item.orderList" :key="oIndex" class="op-flex">
              <view class="op-brand" :class="[`op-${order.brand}`]"></view>
              <view class="op-category" :class="[`op-${order.category}`]"></view>
            </view>
          </view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg">发起人：{{ item.creator }}</view>
          <view class="content op-flex-1">
            <view>{{ formatDate(item.createTime, 'yyyy-MM-dd HH:mm') }}</view>
          </view>
        </view>
        <view class="op-flex op-flex-end">
          <view v-for="(btn, bIndex) in filteredBtnList(item)" :key="bIndex" class="btn-item">
            <u-button size="mini" type="primary" @click="handleBtnClick(item, btn)">{{ btn.name }}</u-button>
          </view>
        </view>
      </view>
    </view>

    <!-- 取消弹窗 -->
    <sl-modal ref="cancelModalRef">
      <view slot="content" class="madal-content">取消后客户将不能继续签署，需重新发起。</view>
    </sl-modal>

    <!-- 作废弹窗 -->
    <sl-modal ref="invalidModalRef">
      <view slot="content" class="madal-content">
        <view>确认将当前签约作废？</view>
        <view>发起作废需已签约人做作废签署</view>
      </view>
    </sl-modal>

    <!-- 重新发起弹窗 -->
    <sl-modal ref="reissueSignModalRef">
      <view slot="content" class="madal-content">
        <view>已取消的合同表单内容将覆盖当前页面表单内容，请确认是否重新发起，避免丢失当前表单内容</view>
      </view>
    </sl-modal>

    <!-- 补充协议弹窗 -->
    <sl-modal ref="supplementalModalRef">
      <view slot="content" class="madal-content">
        <view class="supplemental-form">
          <div class="label">
            <span class="label-text op-required">补充协议</span>
            <span class="red-text">（支持pdf格式，文件大小不超过5M，文件中必须有“甲方（签章）：““乙方（签章）：”，否则将签约失败。）</span>
          </div>
          <sl-upload
            v-model="supplyParams.attachments"
            accept="file"
            :width="294 / 4"
            :height="294 / 4"
            :maxSize="5 * 1024 * 1024"
            :maxCount="1"
            isPrivate
            listType="text"
            :uploadBefore="supplyUploadBefore"
          ></sl-upload>
        </view>

        <view class="supplemental-form">
          <div class="label">
            <span class="label-text op-required">增减金额</span>
            <span class="red-text">（请务必确认增减金额与补充协议附件中金额一致。不涉及增减金额时默认为0）</span>
          </div>
          <view v-for="(order, oIndex) in supplyParams.orderAmountChangeList" :key="oIndex" class="order-info">
            <view class="op-flex-y-center">
              <view class="order-info__label">{{ `${order.brandName}-${order.categoryName}` }}</view>
              <view class="op-flex-1">{{ order.no }}</view>
            </view>
            <view class="op-flex-y-center">
              <view class="order-info__label">增补/减退金额</view>
              <view class="op-flex-1">
                <u-input v-model="order.changeAmount" type="digit" placeholder="请输入增减金额" />
              </view>
            </view>
          </view>
        </view>
      </view>
    </sl-modal>
  </view>
</template>
<script>
import { mapActions } from 'vuex'
import { formatDate, getFileviewPath, objectToQuery, isUndefined } from '@/utils/tools'
import { Alert } from '@/utils/dialog'
import { limitSuffix } from '@/pages-decoration/decorationTool.js'

export default {
  data() {
    return {
      loading: 'loading',
      btnList: [
        {
          name: '查看',
          permission: 'mtds_eContract_view',
          type: 'view'
        },
        {
          name: '下载',
          permission: 'mtds_eContract_download',
          type: 'download'
        },
        {
          name: '取消',
          permission: 'mtds_eContract_cancel',
          type: 'cancel'
        },
        {
          name: '重新发起',
          permission: 'mtds_eContract_reissue',
          type: 'reissue'
        },
        {
          name: '作废',
          permission: 'mtds_eContract_invalid',
          type: 'invalid'
        },
        {
          name: '补充协议',
          permission: 'mtds_eContract_agreement',
          type: 'agreement'
        }
      ],
      list: [],
      query: {},
      supplyParams: {
        attachments: [],
        orderAmountChangeList: []
      }
    }
  },
  mounted() {
    this.loading = 'success'
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    supplyUploadBefore(event) {
      return limitSuffix(event, ['pdf'])
    },
    async init(query) {
      this.query = query
      this.getList()
      this.getPermission()
    },
    // 获取列表
    async getList() {
      this.loading = 'loading'
      const { status, data } = await this.$http('econtract/mtdsSelectEContractList', {
        serviceId: this.query?.serviceId
      })
      this.loading = 'success'
      if (!status) {
        return
      }
      this.list = data
    },
    // 获取按钮权限
    async getPermission() {
      const menuList = this.btnList.map((item) => item.permission)
      const { status, data, message } = await this.$http('common/ucMenuListPost', {
        menuPermissionList: menuList,
        userId: this.userInfo?.userId
      })
      if (!status) {
        this.$Toast(message)
        return
      }
      this.btnList = this.btnList.filter((item) => {
        return data.find((menu) => {
          return menu.permission === item.permission
        })
      })
    },
    filteredBtnList(item) {
      return this.btnList.filter((btn) => this.getBtnView(item, btn))
    },
    // 根据状态获取按钮显示状态
    getBtnView(item, btn) {
      // 查看和下载按钮通常对所有记录都可见
      if (['view', 'download'].includes(btn.type)) {
        return true
      }

      // 其他按钮需要根据具体业务状态判断
      switch (btn.type) {
        // 取消
        case 'cancel':
          return item.signStatus === 'sign_todo'
        // 重新发起
        case 'reissue':
          return ['sign_invalid', 'sign_cancel', 'sign_rejected'].includes(item.signStatus)
        // 作废
        case 'invalid':
          return item.signStatus === 'sign_success'
        // 补充协议
        case 'agreement':
          // 补充协议按钮的显示条件（根据实际业务规则调整）
          return item.signStatus === 'sign_success'
        default:
          return false
      }
    },
    handleBtnClick(item, btn) {
      switch (btn.type) {
        case 'view':
          this.handleView(item)
          break
        case 'download':
          this.handleDownload(item)
          break
        case 'cancel':
          this.handleCancel(item)
          break
        case 'reissue':
          this.reissueSign(item)
          break
        case 'invalid':
          this.handleInvalid(item)
          break
        case 'agreement':
          this.handleSupplemental(item)
          break
        default:
          break
      }
    },
    // 查看
    handleView(item) {
      const previewUrl = getFileviewPath({ url: item?.econtractPdfUrl || '' })
      if (previewUrl) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(previewUrl)
          }
        })
      }
    },
    queryToObject(query) {
      if (!query) {
        return {}
      }
      const search = {},
        avgs = query.split('&')
      avgs.forEach((item) => {
        const data = item.split('=')
        search[data[0]] = data[1]
      })

      return search
    },
    // 下载
    handleDownload(item) {
      const domain = `${process.env.VUE_APP_AIURL}/superSales/#`
      const fileName = '电子合同' + item.econtractNo

      // 文件链接整个直接传，签名参数会解析异常，将文件签名参数拆出单独参数，下载页面再重新拼接
      const [host, query] = item.econtractPdfUrl.split('?')
      const urlQuery = this.queryToObject(query)
      const Signature = urlQuery.Signature
      const securityToken = urlQuery['security-token']
      delete urlQuery['security-token']
      delete urlQuery['Signature']
      const newUrl = `${host}?${objectToQuery(urlQuery)}`
      const fileLink =
        domain +
        `/pages-common/download-file/index?fileName=${fileName}&filePath=${encodeURIComponent(
          newUrl
        )}&security-token=${securityToken}&Signature=${Signature}`
      Alert(
        `请复制链接到浏览器下载 ${fileLink}`,
        () => {
          this.$copyText(fileLink)
        },
        '复制链接'
      )
    },
    // 取消
    handleCancel(item) {
      this.$refs.cancelModalRef.init({
        show: true,
        confirm: async () => {
          const { status, message } = await this.$http('econtract/mtdsCancelEContract', {
            econtractId: item.id
          })
          this.$Toast(message)
          if (status) {
            // 后端状态更新有延迟
            setTimeout(() => {
              this.getList()
            }, 500)
          }
        }
      })
    },
    // 重新发起
    reissueSign(item) {
      if (!item.submitAgainEnable) {
        return this.$Toast(item.submitAgainMessage)
      }
      this.$refs.reissueSignModalRef.init({
        show: true,
        confirm: async () => {
          this.$jumpTo({
            name: 'edit-contract',
            params: {
              type: 'reissue',
              businessId: item.businessId,
              serviceId: this.query?.serviceId
            }
          })
        }
      })
    },
    // 作废
    handleInvalid(item) {
      if (!item.submitInvalidEnable) {
        return this.$Toast(item.submitInvalidMessage)
      }
      this.$refs.invalidModalRef.init({
        show: true,
        confirm: async () => {
          const { status, message } = await this.$http('econtract/mtdsStartEContractInvalidFlow', {
            econtractId: item.id
          })
          this.$Toast(message)
          if (status) {
            this.getList()
          }
        }
      })
    },
    // 补充协议
    handleSupplemental(item) {
      if (!item.submitSupplementEnable) {
        return this.$Toast(item.submitSupplementMessage)
      }
      this.supplyParams.orderAmountChangeList = item.orderList.map((order) => {
        return {
          brandName: order.brandName,
          categoryName: order.categoryName,
          no: order.no,
          orderId: order.id,
          changeAmount: 0
        }
      })
      this.$refs.supplementalModalRef.init({
        show: true,
        beforeConfirm: async () => {
          if (!this.supplyParams?.attachments?.length) {
            this.$Toast('请上传补充协议')
            return false
          }
          if (this.supplyParams.orderAmountChangeList.some((item) => isUndefined(item.changeAmount) || item.changeAmount === '')) {
            this.$Toast('增补/减退金额')
            return false
          }
          const params = {
            econtractId: item.id,
            orderAmountChangeList: this.supplyParams.orderAmountChangeList.map((item) => ({
              orderId: item.orderId,
              changeAmount: Number(item.changeAmount) || 0
            })),
            ossKey: this.supplyParams.attachments[0].path
          }
          const { status, message } = await this.$http('econtract/mtdsStartEContractSupplementFlow', params)
          this.$Toast(message)
          return status
        },
        confirm: async () => {
          this.getList()
        }
      })
    }
  }
}
</script>
<style lang="scss" scoped>
.section-title {
  padding: 20rpx;
  // margin-bottom: 20rpx;
  background: #fff;
}
.content-box {
  padding-bottom: 20rpx;
  background-color: #f9f9f9;
  .record-item {
    background: #fff;
    &:not(:last-child) {
      margin-bottom: 20rpx;
    }
    .cell {
      padding: 10rpx 0;
      font-size: 26rpx;
      color: #333;
      line-height: 44rpx;
      .content {
        word-break: break-all;
        text-align: right;
      }
      .sign-status {
        color: #f19048;
      }
    }
    .btn-item:not(:last-child) {
      margin-right: 10rpx;
    }
  }
}
.madal-content {
  text-align: center;
  display: grid;
  gap: 10rpx;
}
.supplemental-form {
  .label {
    margin-bottom: 20rpx;
    font-size: 24rpx;
    .label-text {
      margin: 0 4rpx;
    }
    .red-text {
      color: red;
    }
  }
  .order-info {
    padding: 10rpx 24rpx;
    display: grid;
    gap: 20rpx;
    border: 1px solid #eee;
    font-size: 24rpx;
    text-align: left;

    &__label {
      width: 200rpx;
    }
  }
}
</style>
