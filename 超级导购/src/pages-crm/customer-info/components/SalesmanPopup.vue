<template>
  <u-row>
    <u-col span="1"></u-col>
    <u-col span="5">
      <u-button type="primary" shape="circle" @click="handlerSalesman">修改业务员</u-button>
    </u-col>
    <u-col span="1"></u-col>
    <u-col span="5">
      <u-button type="info" shape="circle" @click="deleteSalesman">删除业务员</u-button>
    </u-col>
    <u-popup :show="showSalesmanPopup" @close="closeSalesmanPopup">
      <view style="font-size: 28rpx; padding: 24rpx">
        <view style="margin-top: 24rpx; display: flex; align-items: center; justify-content: space-between">
          <view style="font-weight: 600">修改服务号业务员：</view>
          <view style="display: flex">
            <view>{{ serviceNoReportInfo.name || '暂无业务员' }}</view>
            <view style="color: #4378ff; padding-left: 24rpx" @click="toSelectSalesman('serviceNo')">选择</view>
          </view>
        </view>
        <view style="margin-top: 24rpx; font-size: 24rpx">注：修改服务号业务员，同时替换已选服务单相同的业务员。</view>
        <view style="display: flex; align-items: center; justify-content: space-between; margin-top: 24rpx">
          <view style="font-weight: 600">服务单：</view>
          <view style="color: #4378ff; padding-left: 24rpx" @click="toSelectSalesman('serviceOrder')">批量添加</view>
        </view>
        <view style="margin-top: 24rpx">
          <checkbox-group @change="serviceOrderCheckboxChange">
            <view
              v-for="(item, index) in serviceOrderReportList"
              :key="index"
              style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 24rpx"
            >
              <label style="width: 300rpx; margin-bottom: 24rpx">
                <checkbox :value="item.orderId" :checked="serviceOrderCheck.includes(item.orderId)"></checkbox>
                {{ getDictCodeName('ROOT_brand', `ROOT_brand_${item.brand}`) || '无' }}
                {{ getDictCodeName('ROOT_category', `ROOT_category_${item.category}`) || '无' }}
              </label>
              <view style="flex: 1; display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; margin-left: 24rpx">
                <u-tag
                  bgColor="#4378ff"
                  size="mini"
                  closable
                  :text="titem.reportUserName"
                  v-for="(titem, tindex) in item.reportRelationList"
                  :key="tindex"
                  @click="deleteServiceOrderReport(index, tindex)"
                  @close="deleteServiceOrderReport(index, tindex)"
                ></u-tag>
              </view>
            </view>
          </checkbox-group>
        </view>
        <view style="display: flex; align-items: center; justify-content: space-between; margint-top: 24rpx">
          <u-col span="6">
            <u-button type="primary" shape="circle" @click="updateReportRelation">提交</u-button>
          </u-col>
          <u-col span="6">
            <u-button type="info" shape="circle" @click="showSalesmanPopup = false">取消</u-button>
          </u-col>
        </view>
      </view>
    </u-popup>
  </u-row>
</template>

<script>
import { deepClone } from '@/utils/tools'
import { mapGetters } from 'vuex'
export default {
  props: {
    serviceNoIds: {
      type: Array,
      default: () => []
    },
    serviceOrderIds: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      showSalesmanPopup: false,
      serviceOrderReportList: [],
      serviceNoReportInfo: null,
      serviceOrderCheck: []
    }
  },
  computed: {
    ...mapGetters(['getDictCodeName'])
  },
  methods: {
    // 删除业务员
    deleteSalesman() {
      uni.showModal({
        title: '批量删除业务员',
        content: '确认删除',
        cancelText: '取消',
        confirmText: '确认',
        success: async (res) => {
          if (res.confirm) {
            const { status, message } = await this.$http('customer/batchDeleteReportUser', {
              serviceIds: this.serviceNoIds
            })
            if (status) {
              this.$Toast('删除成功')
            } else {
              uni.showModal({
                title: '温馨提示',
                content: message,
                showCancel: false
              })
            }
          }
        }
      })
    },
    // 获取服务号内的业务员信息基本信息
    async getCustomerService() {
      const { status, data } = await this.$http('customer/selectCustomerService', { serviceId: this.serviceNoIds[0] })
      if (status) {
        this.serviceNoReportInfo = data?.reportInfo || {}
      }
    },
    // 查询服务单关联业务员信息
    async getOrderReportRelationList() {
      const { status, data } = await this.$http('customer/selectOrderReportRelationList', { serviceId: this.serviceNoIds[0] })
      if (status) {
        this.serviceOrderReportList = (data || []).reduce((ele, item) => {
          ele.push({
            ...item,
            checked: true
          })
          this.serviceOrderCheck.push(item.orderId)
          return ele
        }, [])
        console.log('this.serviceOrderReportList', this.serviceOrderReportList)
      }
    },
    // 去选择业务员
    toSelectSalesman(type) {
      const fun = type === 'serviceNo' ? this.setSalesman : this.setServiceOrderSalesman
      uni.$on('CHOOSE_MEMBER_CALLBACK', fun)
      const params = {
        positionType: '',
        callBack: 'CHOOSE_MEMBER_CALLBACK',
        title: '选择业务员/报备员'
      }
      this.$jumpTo({ name: 'choose-member', params })
    },
    // 回调定入服务号和服务单业务员数据
    async setSalesman(e) {
      const data = e.length ? e[0] : {}
      const verify = await this.reportRelationVerify(data.id)
      if (!verify) {
        return
      }
      const oldReporInfo = {
        name: deepClone(this.serviceNoReportInfo).name,
        id: deepClone(this.serviceNoReportInfo).id
      }
      this.serviceNoReportInfo.name = data.name
      this.serviceNoReportInfo.id = data.id
      const existReportHandler = (list, reportInfo) => {
        const reportList = deepClone(list)
        const index = reportList.findIndex((item) => {
          return item.reportUserId === reportInfo.id
        })
        if (index > -1) {
          reportList.splice(index, 1)
        }
        reportList.push({
          reportUserId: this.serviceNoReportInfo.id,
          reportUserName: this.serviceNoReportInfo.name
        })
        return this.reportListUnique(reportList)
      }
      this.serviceOrderReportList.forEach((serviceOrderItem) => {
        if (serviceOrderItem.checked) {
          serviceOrderItem.reportRelationList = existReportHandler(serviceOrderItem.reportRelationList, oldReporInfo)
        }
      })
      console.log('this.serviceNoReportInfo', this.serviceNoReportInfo)
      console.log('this.serviceOrderReportList', this.serviceOrderReportList)
    },
    // 回调服务单批量添加业务员
    setServiceOrderSalesman(e) {
      const data = e.length ? e[0] : []
      const existReportHandler = (list) => {
        const reportList = deepClone(list)
        reportList.push({
          reportUserId: data.id,
          reportUserName: data.name
        })
        return this.reportListUnique(reportList)
      }
      this.serviceOrderReportList.forEach((serviceOrderItem) => {
        if (serviceOrderItem.checked) {
          serviceOrderItem.reportRelationList = existReportHandler(serviceOrderItem.reportRelationList)
        }
      })
      console.log('this.serviceOrderReportList', this.serviceOrderReportList)
    },
    // 业务员去重
    reportListUnique(reportList) {
      const uniqueObj = {}
      return reportList.reduce((ele, item) => {
        if (!uniqueObj[item.reportUserId]) {
          ele.push(item)
          uniqueObj[item.reportUserId] = 1
        }
        return ele
      }, [])
    },
    // 保存业务员相关数据
    async updateReportRelation() {
      const handlerServiceOrder = (serviceOrderList) => {
        return (serviceOrderList || []).reduce((ele, item) => {
          item.checked &&
            ele.push({
              serviceId: this.serviceNoIds[0],
              orderId: item.orderId,
              reportUserIds: handlerReport(item.reportRelationList)
            })
          return ele
        }, [])
      }
      const handlerReport = (reportList) => {
        return (reportList || []).reduce((ele, item) => {
          ele.push(item.reportUserId)
          return ele
        }, [])
      }
      const params = {
        serviceId: this.serviceNoIds[0],
        reportUserId: this.serviceNoReportInfo.id,
        orderReportCmdList: handlerServiceOrder(this.serviceOrderReportList)
      }
      const { status, message } = await this.$http('customer/updateReportRelation', params)
      if (status) {
        this.$Toast('修改成功')
        setTimeout(() => {
          this.$back()
        }, 2000)
      } else {
        uni.showModal({
          title: '温馨提示',
          content: message,
          showCancel: false
        })
      }
    },
    // 服务单筛选框事件
    serviceOrderCheckboxChange(e) {
      this.serviceOrderCheck = e.detail.value
    },
    deleteServiceOrderReport(i, j) {
      this.serviceOrderReportList[i]['reportRelationList'].splice(j, 1)
      console.log('i', i)
      console.log('j', j)
    },
    closeSalesmanPopup() {
      this.showSalesmanPopup = false
    },
    // 修改业务员
    async handlerSalesman() {
      // 如果选择了多个服务号，直接跳转选择业务员
      if (this.serviceNoIds.length > 1) {
        uni.$on('CHOOSE_MEMBER_CALLBACK', this.modifySalesman)
        const params = {
          positionType: '',
          callBack: 'CHOOSE_MEMBER_CALLBACK',
          title: '选择业务员/报备员'
        }
        this.$jumpTo({ name: 'choose-member', params })
      } else if (this.serviceNoIds.length === 1) {
        await this.getCustomerService()
        await this.getOrderReportRelationList()
        this.showSalesmanPopup = true
      }
      console.log('serviceNoIds', this.serviceNoIds)
    },
    // 校验业务员和客户号码是否匹配
    reportRelationVerify(reportUserId) {
      const params = {
        serviceId: this.serviceNoIds[0],
        reportUserId: reportUserId
      }
      return new Promise(async (resolve, reject) => {
        const { status, data, message } = await this.$http('customer/reportRelationVerify', params)
        if (status && data) {
          resolve(true)
        } else {
          reject(false)
          uni.showModal({
            title: '温馨提示',
            content: message,
            showCancel: false
          })
        }
      })
    },
    // 校验电话后批量修改业务员
    async modifySalesman(e) {
      const id = e.length ? e[0]['id'] : ''
      if (!id) {
        return
      }
      const verify = await this.reportRelationVerify(id)
      if (verify) {
        const params = {
          reportUserId: id,
          serviceIds: this.serviceNoIds // 服务号ID
        }
        const { status, message } = await this.$http('customer/batchUpdateReportRelation', params)
        if (status) {
          this.$Toast('批量修改业务员成功')
          setTimeout(() => {
            this.$back()
          }, 2000)
        } else {
          uni.showModal({
            title: '温馨提示',
            content: message,
            showCancel: false
          })
        }
      }
      uni.$off('CHOOSE_MEMBER_CALLBACK')
    }
  }
}
</script>

<style lang="scss" scoped></style>
