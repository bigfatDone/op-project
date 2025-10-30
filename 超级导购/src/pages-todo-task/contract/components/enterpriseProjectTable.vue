<template>
  <view>
    <u-popup :show="showPopup" mode="right" @close="close">
      <!-- 滚动列表模块 -->
      <sl-scroll-page
        :list="dataList"
        :total="total"
        @reachBottom="reachBottom"
        :loading="loading"
        ref="opScrollList"
        style="width: 650rpx"
      >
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
          <view v-for="(item, index) in dataList" :key="index" class="enterprise-project-list op-flex-y-center" @click="handleSelect(item)">
            <view class="checkbox-item op-flex-xy-center" :class="{ active: item.checked }">
              <u-icon v-if="item.checked" name="checkbox-mark" color="#FFFFFF"></u-icon>
            </view>
            <view class="op-flex-1">
              <sl-cell
                title="公司名称"
                titleSize="22rpx"
                titleWidth="130rpx"
                :content="item.decorate_company_name"
                contentSize="22rpx"
              ></sl-cell>
              <sl-cell title="已填报项目类型" titleSize="22rpx" :content="handleQuoteType(item.project_type)" contentSize="22rpx"></sl-cell>
              <sl-cell
                title="合作有效期"
                titleSize="22rpx"
                titleWidth="130rpx"
                :content="`${timeFormat(item.cooperation_begin_dt)}至${timeFormat(item.cooperation_end_dt)}`"
                contentSize="22rpx"
                :border="false"
              ></sl-cell>
            </view>
          </view>
        </view>
        <view slot="foot">
          <view class="op-flex op-flex-xy-center op-p-lg">
            <view style="width: 200rpx">
              <u-button size="mini" type="error" @click="close">关闭</u-button>
            </view>
            <view style="width: 200rpx" class="op-m-l-lg" v-if="type === 'select'">
              <u-button size="mini" type="primary" @click="handleConfirm">确认</u-button>
            </view>
          </view>
        </view>
      </sl-scroll-page>
    </u-popup>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'EnterpriseProjectTable',
  props: {
    type: {
      type: String,
      default: 'search'
    }
  },
  data() {
    return {
      showPopup: false,
      loading: '',
      decorateCompanyName: '',
      params: {
        pageNo: 1,
        pageSize: 10
      },
      total: 0, // 总条数
      dataList: [],
      enabled: true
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
    close() {
      this.showPopup = false
    },
    show(data) {
      this.showPopup = true
      data?.decorateCompanyName && (this.decorateCompanyName = data.decorateCompanyName)
      this.getDataList()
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
    onSelect(item) {
      this.$emit('on-popup', item)
      this.showPopup = false
      this.params.shopSearchStr = ''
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
        this.$emit('confirm', item.decorate_company_name)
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
          extendField: next.extendField
        })
        return cur
      }, [])
      this.$emit('confirm', selectList)
      this.close()
    }
  }
}
</script>

<style lang="scss" scoped>
.enterprise-project {
  &-list {
    &:first-child {
      margin-top: 24rpx;
    }
    margin: 0 24rpx 24rpx;
    box-sizing: border-box;
    padding: 24rpx 30rpx;
    background-color: #ffffff;
    box-shadow: 0px 0px 16px 0px rgba(0, 0, 0, 0.1);
    border-radius: 12rpx;
    overflow: hidden;
    .header {
      padding-bottom: 36rpx;
      &-line {
        margin-bottom: 24rpx !important;
      }
      display: flex;
      .title {
        color: #333333;
        font-weight: 600;
        flex: 1;
      }
    }
    .info {
      display: flex;
      padding-bottom: 10px;
      &:last-child {
        padding-bottom: 0;
      }
      .label,
      .value {
        font-size: 28rpx;
      }
      .label {
        color: #666666;
        font-weight: 400;
        font-size: 28rpx;
        width: 200rpx;
      }
      .value {
        flex: 1;
        color: #333333;
        font-weight: 400;
      }
    }
    .checkbox-item {
      width: 30rpx;
      height: 30rpx;
      background-color: transparent;
      border: 1px solid #c8c9cc;
      border-radius: 3px;
      &.active {
        background-color: #4367ff;
        border-color: #4367ff;
      }
    }
  }
}
</style>
