<template>
  <view>
    <sl-scroll-page :list="dataList" :total="total" @reachBottom="reachBottom" :loading="loading" ref="opScrollList" style="width: 650rpx">
      <view slot="head">
        <sl-search
          :disabled="type === 'select'"
          placeholder="请输入公司名称"
          v-model="decorateCompanyName"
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
        <view v-for="(item, index) in dataList" :key="index" class="customer-common-list op-flex-y-center" @click="handleSelect(item)">
          <view class="checkbox-item op-flex-xy-center" :class="{ active: item.checked }">
            <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
          </view>
          <view class="op-flex-1">
            <view class="title">{{ item.decorate_company_name }}</view>
            <view class="cell">
              <text class="cell-title">已填报项目类型</text>
              <text class="cell-content">{{ handleQuoteType(item.project_type) }}</text>
            </view>
            <view class="cell">
              <text class="cell-title">合作有效期</text>
              <text class="cell-content">{{ `${timeFormat(item.cooperation_begin_dt)}至${timeFormat(item.cooperation_end_dt)}` }}</text>
            </view>
          </view>
        </view>
      </view>
      <view slot="foot">
        <view class="submit-box" v-if="type === 'select'">
          <view class="submit-button" @click="handleConfirm">确定</view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>

<script>
// 装企报备选择
import { mapGetters } from 'vuex'
export default {
  name: 'EnterpriseProject',
  data() {
    return {
      loading: '',
      decorateCompanyName: '',
      params: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: [],
      type: 'search'
    }
  },
  computed: {
    ...mapGetters(['userInfo'])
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
    // 处理搜索参数
    handleParams() {
      const params = {
        rolePlatformType: 'MTDS',
        processInstanceParam: {
          // 流程类型
          modelKey: {
            value: ['CGJZQSCHGZBBXMTZB', 'MMZQSCHGZBBXMTZB', 'YGJZQSCHGZBBXMTZB'],
            queryType: 'IN'
          },
          // 流程状态
          status: { value: ['END', 'APPLYING'], queryType: 'IN' }
        },
        formTableParam: [
          {
            formTableName: 'dyfo_project_market', // 报备项目_商场信息表
            selectFieldList: [{ fieldName: 'org_no', value: [this.userInfo.orgNo], queryType: 'IN' }]
          }
        ],
        pageSize: this.type === 'select' ? 999 : this.params.pageSize,
        pageNo: this.params.pageNo
      }
      params.formTableParam.push({
        formTableName: 'dyfo_project_decorate', // 报备项目_装企项目
        selectFieldList: (() => {
          const selectFieldList = []
          // 装修公司全称
          if (this.decorateCompanyName) {
            selectFieldList.push({ fieldName: 'decorate_company_name', value: [this.decorateCompanyName], queryType: 'IN' })
          }
          return selectFieldList
        })()
      })
      return params
    },
    // 获取报备项目列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      pageNo === 1 && (this.dataList = [])
      this.loading = 'loading'
      this.params.pageNo = pageNo
      try {
        const { status, data, message } = await this.$http('todoTask/pageFindActive', this.handleParams())
        this.loading = 'success'
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '报备项目列表获取失败')
          return
        }
        const checked = !!(this.type === 'select')
        const nowDate = () => {
          const year = new Date().getFullYear()
          const month = new Date().getMonth() + 1
          const day = new Date().getDate()
          const time = new Date(`${year}/${month}/${day} 00:00:00`).getTime()
          return time
        }
        const list = (data.records || []).reduce((cur, next) => {
          if (next.dyfo_project_decorate && next.dyfo_project_decorate.cooperation_end_dt >= nowDate()) {
            cur.push({
              ...next.dyfo_project,
              ...next.dyfo_project_decorate,
              ...next.dyfo_project_market,
              ...next,
              checked
            })
          }
          return cur
        }, [])

        this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        this.total = data.total
        if (this.type === 'select') {
          // this.$refs.tableRef.$refs.opTableRef.toggleAllSelection()
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    timeFormat(data, fmt = 'yyyy-mm-dd') {
      if (!data) {
        return ''
      }
      return this.$u.timeFormat(data, fmt)
    },
    handleQuoteType(type) {
      const quoteType = {
        C: '橱柜报备项目',
        M: '木门报备项目',
        Y: '衣柜报备项目'
      }
      return quoteType[type] ? quoteType[type] : ''
    },
    // 选择服务号
    async handleSelect(item) {
      if (this.type === 'search') {
        this.handleAllToggle(false)
        this.$set(item, 'checked', true)
        uni.showLoading()
        setTimeout(() => {
          uni.hideLoading()
          this.$jumpTo({
            name: 'enterprise-project',
            params: { type: 'select', decorateCompanyName: item.decorate_company_name }
          })
        }, 500)
      } else {
        this.handleAllToggle(true)
      }
    },
    // 切换全部选中状态
    handleAllToggle(check = false) {
      this.dataList.forEach((item) => {
        item.checked = !!check
      })
    },
    // 确认选择
    handleConfirm() {
      // 获取已选择装企报备的所有营销线
      const selectList = this.dataList.reduce((cur, next) => {
        cur.push({
          businessId: next.dyfo_project.id,
          businessName: next['decorate_company_name'],
          businessType: 'report_project_decreate'
        })
        return cur
      }, [])
      uni.$emit('enterpriseProject', selectList)
      uni.showLoading()
      setTimeout(() => {
        uni.navigateBack({ delta: 2 })
      }, 500)
    }
  },
  onLoad(query) {
    this.type = query?.type || 'search'
    query?.decorateCompanyName && (this.decorateCompanyName = query.decorateCompanyName)
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
@import '../common/style.scss';
</style>
