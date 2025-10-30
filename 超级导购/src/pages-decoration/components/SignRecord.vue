<template>
  <!-- 电子签约 -->
  <scroll-view scroll-y class="op-height-100">
    <u-loadmore v-if="loading === 'loading'" :status="loading" loading-text="努力加载中" bgColor="transparent" />
    <view v-else class="op-p-x-lg op-p-y-base">
      <u-empty
        v-if="list.length === 0 && loading === 'success'"
        mode="list"
        text="暂无数据"
        icon="https://mtdsosscdn.oppein.com/empty/list.png"
      ></u-empty>
      <view v-for="(item, index) in list" :key="index" class="record-item op-p-base">
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg op-nowrap op-flex-1">{{ item.econtractTypeName }}({{ item.econtractNo }})</view>
          <view class="content sign-status">
            <view>{{ item.signStatusName }}</view>
          </view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg">电子签约印章</view>
          <view class="content op-flex-1">
            <view class="op-text-left">{{ item.econtractOfficialSeal || '' }}</view>
          </view>
        </view>
        <view class="cell op-flex-between op-flex-y-center">
          <view class="op-m-r-lg">发起人：{{ item.creator }}</view>
          <view class="content op-flex-1">
            <view>{{ formatDate(item.createDt, 'yyyy-MM-dd HH:mm') }}</view>
          </view>
        </view>
        <view class="op-flex op-flex-end">
          <view v-for="(btn, bIndex) in btnList" :key="bIndex" class="btn-item">
            <u-button v-if="getBtnView(item, btn)" size="mini" type="primary" @click="handleBtnClick(item, btn)">{{ btn.name }}</u-button>
          </view>
        </view>
      </view>
    </view>
  </scroll-view>
</template>
<script>
import { mapActions } from 'vuex'
import { formatDate, getFileviewPath } from '@/utils/tools'
import { Confirm, Alert } from '@/utils/dialog'

export default {
  data() {
    return {
      loading: 'loading',
      btnList: [
        {
          name: '查看',
          permission: '/decoration-management/eSignManagement/view',
          type: 'view'
        },
        {
          name: '下载',
          permission: '/decoration-management/eSignManagement/download',
          type: 'download'
        },
        {
          name: '取消',
          permission: '/decoration-management/eSignManagement/cancel',
          type: 'cancel'
        },
        {
          name: '重新发起',
          permission: '/decoration-management/eSignManagement/reissue',
          type: 'reissue'
        },
        {
          name: '作废',
          permission: '/decoration-management/eSignManagement/invalid',
          type: 'invalid'
        }
      ],
      list: [],
      query: {}
    }
  },
  mounted() {
    uni.$on('invalid-done', () => {
      this.getList()
    })
  },
  onUnmounted() {
    uni.$off('invalid-done')
  },
  methods: {
    ...mapActions(['selectDictMapByCon']),
    formatDate,
    async init(query) {
      this.query = query
      this.getList()
      this.getPermission()
    },
    // 获取列表
    async getList() {
      this.loading = 'loading'
      const { status, data } = await this.$http('decoration/selectEContractList', {
        serviceId: this.query.serviceId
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
    // 根据状态获取按钮显示状态
    getBtnView(item, btn) {
      if (['view', 'download'].includes(btn.type)) {
        return true
      }
      if (btn.type === 'cancel') {
        return (
          item.signStatus === 'sign_todo' &&
          (item.econtractType === 'econtract_decoration_jugai' || item.econtractType.includes('econtract_decoration_quangai'))
        )
      }
      if (btn.type === 'reissue') {
        return (
          (item.signStatus === 'sign_cancel' || item.signStatus === 'sign_rejected') &&
          (item.econtractType === 'econtract_decoration_jugai' || item.econtractType.includes('econtract_decoration_quangai'))
        )
      }
      if (btn.type === 'invalid') {
        return (
          item.signStatus === 'sign_success' &&
          (item.econtractType === 'econtract_decoration_jugai' || item.econtractType.includes('econtract_decoration_quangai'))
        )
      }
      return false
    },
    handleBtnClick(item, btn) {
      switch (btn.type) {
        case 'view':
          this.viewContract(item)
          break
        case 'download':
          this.downloadPdf(item)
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
        default:
          break
      }
    },
    // 查看
    viewContract(item) {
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
    // 下载
    downloadPdf(item) {
      const domain = `${process.env.VUE_APP_AIURL}/superSales/#`
      const fileName = '电子合同' + item.econtractNo
      const fileLink = domain + `/pages-common/download-file/index?fileName=${fileName}&filePath=${item?.econtractPdfUrl}`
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
      Confirm({
        content: '取消后客户将不能继续签署，需重新发起。',
        confirm: async () => {
          const { status, message } = await this.$http('decoration/cancelEContract', {
            econtractId: item.id
          })
          this.$Toast(message)
          if (status) {
            this.getList()
          }
        }
      })
    },
    // 重新发起
    reissueSign(item) {
      if (!item.submitAgainEnable) {
        return this.$Toast(item.submitAgainMessage)
      }
      Confirm({
        content: '已取消的合同表单内容将覆盖当前页面表单内容，请确认是否重新发起，避免丢失当前表单内容',
        confirm: async () => {
          this.$jumpTo({
            name: 'contract-sign',
            params: {
              type: 'reissue',
              econtractId: item.id,
              serviceId: item.serviceId,
              projectId: this.query.projectId
            }
          })
        }
      })
    },
    // 作废
    handleInvalid(item) {
      uni.$emit('invalid-contract', item)
    }
  }
}
</script>
<style lang="scss" scoped>
.record-item {
  margin-bottom: 20rpx;
  border: 2rpx solid #ebeef5;
  border-radius: 4rpx;
  .cell {
    padding: 10rpx 0;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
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
</style>
