<template>
  <view>
    <view class="project-head">
      <u-alert :title="alertText" type="error" fontSize="13"></u-alert>
    </view>
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" :topHeight="50" ref="opScrollList">
      <view slot="head">
        <sl-search
          placeholder="请输入政企名称/合作中介品牌名称"
          v-model="params.name"
          @onSearch="
            () => {
              getDataList()
            }
          "
          showAction
          clearabled
          backgroundColor="#f5f5f5"
          bgColor="#fff"
          class="op-case-search"
          ref="opSearchRef"
        ></sl-search>
      </view>
      <view v-if="dataList.length" slot="content">
        <u-radio-group v-model="checkedIndex" placement="column">
          <view v-for="(item, index) in dataList" :key="index" class="customer-common-list" @click.stop="handleSelect(item)">
            <view class="op-flex-xy-center">
              <u-radio
                size="35rpx"
                activeColor="#4367ff"
                labelColor="white"
                v-model="item.checked"
                :name="index"
                @change="handleSelect(item)"
              ></u-radio>
            </view>
            <view class="op-flex-1 op-p-l-lg">
              <view class="title" v-if="customerSource === 'customer_source_zjhz'">{{ item.cooperativeBrandName }}</view>
              <view class="title" v-else-if="isSpecified">{{ item.projectName }}</view>
              <view class="title" v-else>{{ item.govEnterpriseName }}</view>
              <view class="cell">
                <text class="cell-title">{{ isSpecified ? '门店名称' : '报备号' }}</text>
                <text class="cell-content">{{ isSpecified ? item.shopName || '' : item.recordNumber }}</text>
              </view>
              <view class="cell">
                <text class="cell-title">填报时间</text>
                <text class="cell-content">
                  {{ timeFormat(isSpecified ? item.createDt : item.create_dt) }}
                </text>
              </view>
            </view>
          </view>
        </u-radio-group>
      </view>
      <view slot="foot">
        <view class="submit-box op-p-lg">
          <view class="submit-button" @click="handleCreate">确定</view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>
<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import { deepClone } from '@/utils/tools'
// dyfo_govEntInternalPurchase UAT 与 dyfo_gov_ent_internal_purchase PROD 字段名不同
const govEntInternalPurchase = env.nodeEnvType === 'PRO' ? 'dyfo_gov_ent_internal_purchase' : 'dyfo_govEntInternalPurchase'

export default {
  data() {
    return {
      loading: '',
      decorateCompanyName: '',
      tabsCurrent: '1',
      params: {
        orgId: '1',
        name: '', // 营销活动名称
        status: '', // 营销活动状态
        startDtS: '', // 营销活动开始时间的起始时间
        startDtE: '', // 营销活动开始时间的结束时间
        endDtS: '', // 营销活动截至时间的起始时间
        endDtE: '', // 营销活动截至时间的结束时间
        pageSize: 20,
        pageNo: 1,
        sord: 'asc'
      },
      params_2: {
        pageSize: 20,
        pageNo: 1
      },
      total: 0, // 总条数
      dataList: [],
      enabled: true,
      checkedIndex: null,
      checkedProject: {},
      customerSource: '',
      address: '',
      isSpecified: false,
      pageQuery: null,
      relationStatus: null
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    alertText() {
      return ['customer_source_zjhz', 'customer_source_xqtg', 'customer_source_qtxm'].includes(this.customerSource)
        ? '报备状态为审核通过，且未过期的报备项目，显示在本页以供选择，其他不显示'
        : '报备状态为审核通过时，显示在本页以供选择，其他不显示'
    }
  },
  methods: {
    onRefresh() {
      this.getDataList()
    },
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    changeTabs(val) {
      this.tabsCurrent = val
      this.params.orgId = val
      this.getDataList(1)
    },
    // 处理搜索参数
    handleParams() {
      let modelKeys = []
      let formTableName = ''
      let searchName = ''
      if (this.customerSource === 'customer_source_zjhz') {
        modelKeys = ['ZJBB']
        formTableName = 'dyfo_agency_reporting_ba'
        searchName = 'cooperativeBrandName'
      } else if (this.customerSource === 'customer_source_zqng') {
        modelKeys = ['ZQNGBB']
        formTableName = govEntInternalPurchase
        searchName = 'govEnterpriseName'
      }
      const formTableParamList = [
        {
          formTableName: 'dyfo_fill_base', // 报备项目_商场信息表
          selectFieldList: [{ fieldName: 'org_no', value: [this.userInfo.orgNo], queryType: 'IN' }]
        },
        {
          formTableName: formTableName,
          selectFieldList: (() => {
            const selectFieldList = []
            // 项目名称
            if (this.params.name) {
              selectFieldList.push({
                fieldName: searchName,
                value: [this.params.name],
                queryType: 'LIKE'
              })
            }
            // 中介报备-报备状态为审核通过，且未过期的报备项目
            if (this.customerSource === 'customer_source_zjhz') {
              // 未过期判断依据：合作结束时间小于当前时间
              selectFieldList.push({
                fieldName: 'cooperationEndDate',
                value: [Date.now()],
                queryType: 'GT'
              })
            }
            return selectFieldList
          })()
        }
      ]
      const params = {
        rolePlatformType: 'ASSP',
        processInstanceParam: {
          modelKey: {
            // 流程模型
            value: modelKeys,
            queryType: 'IN'
          },
          status: {
            // APPLYING :审批中 REJECT :驳回 ERROR :异常 END :完结 STOP :终止 DELETED :删除
            // （报备状态）审核通过判断依据： = 流程结束
            value: ['END'],
            queryType: 'IN'
          }
        },
        formTableParam: formTableParamList,
        pageSize: this.params.pageSize,
        pageNo: this.params.pageNo
      }
      return params
    },
    // 获取报备项目列表数据
    async getDataList(pageNo = 1) {
      if (this.isSpecified) {
        this.getDataList_2(pageNo)
      } else {
        this.getDataList_1(pageNo)
      }
    },
    // 原有政企内购、中介合作
    async getDataList_1(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('todoTask/pageFindActive', this.handleParams())
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '报备项目列表获取失败')
          return
        }
        let list = []
        if (this.customerSource === 'customer_source_zjhz') {
          list = (data.records || []).reduce((cur, next) => {
            cur.push({
              ...next.dyfo_fill_base,
              ...next.dyfo_agency_reporting_ba,
              ...next,
              create_dt: next.dyfo_agency_reporting_ba.create_dt,
              checked: false
            })
            return cur
          }, [])
        } else {
          list = (data.records || []).reduce((cur, next) => {
            cur.push({
              ...next.dyfo_fill_base,
              ...next?.[govEntInternalPurchase],
              ...next,
              create_dt: next?.[govEntInternalPurchase].create_dt,
              checked: false
            })
            return cur
          }, [])
        }
        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
        this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
      } catch (error) {
        throw new Error(error)
      }
    },
    // 获取小区团购、其他项目数据
    async getDataList_2(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params_2.pageNo = pageNo
      const params = deepClone(this.params_2)
      const reportTypeMap = {
        customer_source_zqng: '政企内购',
        customer_source_xqtg: '小区团购',
        customer_source_qtxm: '其他项目'
      }
      params.projectName = this.params.name
      params.reportType = reportTypeMap[this.customerSource]

      // 当客户来源是其他项目时，只能关联【其他项目】且报备状态为审核通过且未到期的项目
      if ('customer_source_qtxm' === this.customerSource) {
        params.currFlowStatus = 'END'
      }
      // 已成交的客户：仅可关联成交时间在立项有效期内的项目
      if (this.relationStatus?.type === 2 && this.relationStatus?.contractSignDt) {
        params.projectEffectiveTime = this.relationStatus.contractSignDt
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('todoTask/pageFindByCriteria', params)
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '报备项目列表获取失败')
        return
      }
      const list = data.records
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 选择服务号
    async handleSelect(item) {
      this.$set(item, 'checked', !item.checked)
      this.checkedProject = item
    },

    timeFormat(data, fmt = 'yyyy-mm-dd hh:MM:ss') {
      if (!data) {
        return ''
      }
      return this.$u.timeFormat(data, fmt)
    },
    handleCreate() {
      if (!this.checkedProject) {
        this.$Toast('请选择报备项目')
        return
      }
      // 小区团购项目关联，需匹配详细地址，地址里面需包含立项小区名字方可关联
      if ('customer_source_xqtg' === this.customerSource && !this.address.includes(this.checkedProject.projectName)) {
        this.$Toast('当前小区团购项目与客户地址不符！')
        return
      }
      if (this.relationStatus && this.relationStatus.type === 3) {
        this.$Toast('已下单的客户，不可关联项目！')
        return
      }
      uni.$emit('selectReportProject', this.checkedProject)
      uni.showLoading()
      setTimeout(() => {
        uni.hideLoading()
        uni.navigateBack()
      }, 500)
    },
    // 获取客户成交状态
    async getCustomerStatus() {
      if (!this.pageQuery?.customerId && !this.pageQuery?.reportId) {
        return
      }
      const params = {}
      if (this.pageQuery?.customerId) {
        params.customerId = this.pageQuery.customerId
      }
      if (this.pageQuery?.reportId) {
        params.reportId = this.pageQuery.reportId
      }

      const { status, data, message } = await this.$http('todoTask/getRelationStatus', params)
      if (!status) {
        this.$Toast(message)
        return
      }
      this.relationStatus = data
    }
  },
  async onLoad(query) {
    this.pageQuery = query
    this.customerSource = query?.customerSource
    this.address = query?.address
    this.isSpecified = query?.isSpecified === true || query?.isSpecified === 'true'
    if (this.isSpecified) {
      await this.getCustomerStatus()
    }
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
</style>
