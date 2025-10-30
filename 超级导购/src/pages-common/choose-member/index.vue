<template>
  <view class="common__choose-member">
    <!-- 滚动列表模块 -->
    <sl-scroll-page
      :list="currentTabIndex === 1 ? indexList : dataList"
      :total="total"
      @reachBottom="reachBottom"
      :loading="loading"
      :isShowLoadmore="currentTabIndex !== 1"
    >
      <view slot="head">
        <u-tabs
          :list="tabList"
          lineColor="#4367ff"
          :current="currentTabIndex"
          @click="tabChange"
          :scrollable="true"
          itemStyle="height: 80rpx;flex:1"
        ></u-tabs>
        <sl-search
          placeholder="搜索姓名"
          v-model="params.searchUserName"
          backgroundColor="#f5f5f5"
          @onSearch="
            () => {
              getDataList()
            }
          "
          showAction
          clearabled
        ></sl-search>
      </view>
      <view slot="content">
        <template v-if="currentTabIndex !== 1">
          <view v-for="(item, index) in dataList" :key="index" @click="handleSelect(item)">
            <view class="op-flex-y-center op-p-10">
              <sl-choose-icon :value="selectedEmployeeIds.includes(item.id)"></sl-choose-icon>
              <view>
                <view class="op-p-y-10">
                  <u--text type="info" bold :text="item.name"></u--text>
                </view>
                <view class="op-p-b-10">
                  <u--text type="info" :text="getEmployeeShowLabel(item)"></u--text>
                </view>
              </view>
            </view>
            <u-line color="#EAEAEA" v-if="index !== dataList.length - 1" />
          </view>
        </template>
        <template v-else>
          <u-index-list
            v-if="indexList.length > 0"
            :key="indexList.join()"
            :index-list="indexList"
            active-color="#4367ff"
            :sticky="false"
            @select="onAnchorSelect"
          >
            <view v-for="(item, index) in employeesListMap" :key="index">
              <u-index-item>
                <u-index-anchor :index="index" :text="indexList[index]" bgColor="#c6d6ff" color="#4367ff"></u-index-anchor>
                <view v-for="(cell, cellIndex) in item" :key="cellIndex" @click="handleSelect(cell)">
                  <view class="op-flex-y-center op-p-10">
                    <sl-choose-icon :value="selectedEmployeeIds.includes(cell.id)"></sl-choose-icon>
                    <view>
                      <view class="op-p-y-10">
                        <u--text type="info" bold :text="cell.name"></u--text>
                      </view>
                      <view class="op-p-b-10">
                        <u--text type="info" :text="getEmployeeShowLabel(cell)"></u--text>
                      </view>
                    </view>
                  </view>
                  <u-line color="#EAEAEA" v-if="cellIndex !== item.length - 1" />
                </view>
              </u-index-item>
            </view>
          </u-index-list>
        </template>
      </view>
      <view slot="foot">
        <view class="op-flex op-flex-xy-center op-p-lg">
          <view class="op-flex-1">
            <u-button type="error" size="small" @click="$back()">关闭</u-button>
          </view>
          <view class="op-flex-1 op-m-l-lg">
            <u-button type="primary" size="small" @click="handleConfirm">确认</u-button>
          </view>
        </view>
      </view>
    </sl-scroll-page>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'

const defaultIndexList = [...Array.from({ length: 26 }, (_, index) => String.fromCharCode(index + 65)), '#']

export default {
  data() {
    return {
      loading: '',
      // 搜索类型tab下标
      currentTabIndex: 0,
      // 搜索类型
      tabList: [
        // { name: '门店', code: 'shop' },
        { name: '商场', code: 'org' },
        { name: '门店', code: 'other' }
      ],
      // 品牌
      brand: '',
      // 品类
      category: '',
      // 岗位
      positionType: '',
      // 回调事件
      callBack: 'CHOOSE_MEMBER_CALLBACK',
      // 是否跨商场选择人员
      isCrossMarket: false,
      // 是否多选
      multiple: false,
      params: {
        searchUserName: '', // 用户名称
        shopId: '', // 门店id
        orgId: '', // 商场id
        positionType: '', // 岗位类型
        positionTypeList: [], // 岗位类型List
        brand: '', // 品牌
        category: '', // 品类
        pageSize: 20,
        pageNo: 1
      },
      total: 0, // 总条数
      dataList: [],
      indexList: [],
      employeesListMap: [],
      selectedEmployees: []
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shopId() {
      return this.userInfo?.shopId
    },
    orgId() {
      return this.userInfo?.orgId
    },
    selectedEmployeeIds() {
      return this.selectedEmployees.map(({ id }) => id)
    }
  },
  methods: {
    onRefresh() {
      this.getDataList()
    },
    reachBottom() {
      // 用索引列表 不需要上拉
      if (this.currentTabIndex === 1) {
        return
      }
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // tab切换
    tabChange({ index }) {
      this.currentTabIndex = index
      this.resetParams()
      this.getDataList()
    },
    // 重置params
    resetParams() {
      this.params = {
        searchUserName: '', // 用户名称
        shopId: '', // 门店id
        orgId: '', // 商场id
        positionType: this.positionType, // 岗位类型
        positionTypeList: [], // 岗位类型List
        brand: this.brand, // 品牌
        category: this.category, // 品类
        pageSize: 20,
        pageNo: 1
      }
    },
    // 处理list数据
    handleList(list = []) {
      return list.reduce((ele, item) => {
        const initial = item.initial ? item.initial.toLocaleUpperCase() : ''
        item.initial = defaultIndexList.includes(initial) ? initial : '#'
        if (ele[item.initial]) {
          ele[item.initial].push({ ...item })
        } else {
          ele[item.initial] = [{ ...item }]
        }
        return ele
      }, {})
    },
    // 处理indexList
    handleIndex(indexList = []) {
      return defaultIndexList.reduce((ele, item) => {
        if (Object.keys(indexList).includes(item)) {
          ele.push(item)
        }
        return ele
      }, [])
    },
    getScrollIntoViewId(anchorIndex) {
      return `scroll-into-view-${anchorIndex === '#' ? 'no-index' : anchorIndex}`
    },
    getEmployeeShowLabel({ orgName, departmentName, positionName }) {
      return `${orgName} - ${departmentName} - ${positionName}`
    },
    // 获取人员列表
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      // 当前门店下搜索
      // if (this.currentTabIndex === 0) {
      //   this.params.shopId = this.shopId
      //   this.params.orgId = this.orgId
      //   pageNo === 1 && (this.dataList = [])
      // }
      // 当前商场下搜索
      if (this.currentTabIndex === 0) {
        this.params.orgId = this.orgId
        this.params.shopId = ''
        pageNo === 1 && (this.dataList = [])
      }
      // 其他搜索
      if (this.currentTabIndex === 1) {
        this.params.shopId = this.shopId
        this.params.orgId = this.orgId
        this.params.pageSize = 999
        if (this.params?.searchUserName) {
          this.params.shopId = undefined
        }
        if (pageNo === 1) {
          this.indexList = []
          this.employeesListMap = []
        }
      }

      this.loading = 'loading'
      this.params.pageNo = pageNo

      const { brand, category } = this.params
      const defaultBrandCategory = brand && category ? `${brand}-${category}` : ''
      let params = this.$deepClone(this.params)

      let apiPath = 'common/getUserPageListByConToPost'
      if (this.isCrossMarket) {
        if (!this.orgId) {
          setTimeout(() => {
            this.loading = ''
            this.getDataList()
          }, 100)
          return
        }
        params = {
          ...params,
          pageNum: this.params.pageNo,
          searchUserName: this.params.searchUserName,
          positionType: undefined,
          shopId: undefined
        }
        apiPath = 'common/getUserListByRegionForMiniProgram'
      } else {
        if (!this.orgId) {
          setTimeout(() => {
            this.loading = ''
            this.getDataList()
          }, 100)
          return
        }
        params = {
          ...this.params,
          userBrandCategoryStr: defaultBrandCategory,
          brand: undefined,
          category: undefined
        }
      }
      try {
        const { status, data, message } = await this.$http(apiPath, params, { loading: '获取数据中...' })
        this.loading = 'success'
        uni.stopPullDownRefresh()
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '获取人员列表')
          return
        }
        const list = (data.records || []).reduce((cur, next) => {
          if (next.status > 0 && next.status !== 5) {
            cur.push(next)
          }
          return cur
        }, [])

        if (this.currentTabIndex === 1) {
          const employeesListMap = this.handleList(list.filter((item) => item.status > 0 && item.status !== 5))
          this.indexList = this.handleIndex(employeesListMap)
          // this.employeesListMap = employeesListMap
          this.employeesListMap = []
          this.indexList.map((item) => {
            this.employeesListMap.push(employeesListMap[item])
          })
          // Object.keys(employeesListMap).map((item) => {
          //   this.employeesListMap.push(employeesListMap[item])
          // })
        } else {
          this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
        }
        this.total = data.total
      } catch (error) {
        throw new Error(error)
      }
    },
    handleSelect(employee) {
      const selected = this.selectedEmployeeIds.includes(employee.id)
      if (this.multiple) {
        this.onMultipleSelect(employee, selected)
      } else {
        this.onSingleSelect(employee, selected)
      }
    },
    // 多选
    onMultipleSelect(employee, selected) {
      if (selected) {
        const index = this.selectedEmployeeIds.findIndex((item) => item === employee.id)
        this.selectedEmployees.splice(index, 1)
      } else {
        if (this.multipleSize && this.selectedEmployees.length + 1 > this.multipleSize) {
          return uni.showToast(`最多选择${this.multipleSize}人`)
        }
        this.selectedEmployees.push(employee)
      }
    },
    // 单选
    onSingleSelect(employee, selected) {
      this.selectedEmployees = selected ? [] : [employee]
    },
    // 确认选择
    handleConfirm() {
      if (this.selectedEmployees.length === 0) {
        return this.$Toast('请选择用户')
      }
      const selectedData = this.multiple ? this.selectedEmployees : [this.selectedEmployees[0]]
      console.log('selectedData', selectedData)
      uni.$emit(this.callBack, selectedData)
      this.$back()
    }
  },
  onLoad(query) {
    this.brand = query?.brand
    this.category = query?.category
    this.positionType = query?.positionType
    this.callBack = query?.callBack
    this.isCrossMarket = !!(query?.isCrossMarket === 'yes')
    this.multiple = !!(query?.multiple === 'yes')

    this.params.shopId = this.shopId
    this.params.orgId = this.orgId
    this.getDataList()

    const pageTitle = query?.title || '选择人员'
    uni.setNavigationBarTitle({ title: decodeURIComponent(pageTitle) })
  },
  onPullDownRefresh() {
    this.getDataList()
  }
}
</script>
<style>
page {
  background-color: #fff;
}
</style>
<style lang="scss" scoped>
.common__choose-member {
  color: #333;
}
</style>
