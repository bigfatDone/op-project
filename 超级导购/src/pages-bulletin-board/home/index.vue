<template>
  <view class="bulletin-board" :style="styleConfig">
    <div
      v-if="tabsList.length"
      class="bulletin-board-bg"
      :style="{
        background: `url(${imageConfig.headBg}) no-repeat,linear-gradient(to right bottom, #3c5efe 30%, #7da5f1)`
      }"
    ></div>
    <u-navbar
      title="数据看板"
      autoBack
      :fixed="true"
      :placeholder="true"
      bgColor="#ffffff00"
      :titleStyle="{ color: 'white' }"
      leftIconColor="white"
      @leftClick="leftClick"
    ></u-navbar>
    <!-- <u-sticky bgColor="#fff"> -->
    <u-tabs
      :list="tabsList"
      :itemStyle="{ height: '44px' }"
      :current="tabsKey"
      :scrollable="false"
      @change="tabsEmit"
      lineColor="#fff"
      :activeStyle="{
        color: '#fff',
        fontSize: '32rpx',
        fontWeight: '600'
      }"
      :inactiveStyle="{
        color: '#fff'
      }"
    ></u-tabs>
    <!-- </u-sticky> -->
    <view v-if="tabsList.length" class="bulletin-board-content op-m-t-20">
      <u-row
        justify="space-between"
        gutter="15"
        :customStyle="columnsShop.length >= 3 ? 'padding: 10px 10px 0 10px' : 'padding: 20px 10px 0 10px'"
        class="bulletin-board-content_select"
        v-if="type !== 'PersonalBoard'"
      >
        <u-col
          :span="nameList.length ? 12 / nameList.length : 12"
          v-for="(time, index) in nameList"
          :key="time.key"
          customStyle="text-align: center"
        >
          <view
            class="bulletin-board-content_select__tag"
            :class="{ 'bulletin-board-content_select__tag__selected': nameList[timeTabsKey] && nameList[timeTabsKey].key == time.key }"
            @click="timeTabsEmit(time, index)"
          >
            {{ time.name }}
          </view>
        </u-col>
      </u-row>

      <view v-if="type === 'FireBoard'" class="bulletin-board-content_view">
        <newDataView :titleObj="titleObj" :newDataObj="newDataObj" @changeTimeTabs="changeTimeTabs"></newDataView>
        <tableView :tableList="tableList" :titleObj="titleObj" :type="type"></tableView>
      </view>
      <view v-if="type === 'MarketBoard'" class="bulletin-board-content_view">
        <newDataView
          :titleObj="titleObj"
          :newDataObj="newDataObj"
          :showSelect="columnsShop.length >= 3"
          :columnsShop="columnsShop"
          @changeShop="changeShop"
          @changeTimeTabs="changeTimeTabs"
          :selectShop="selectShop"
        ></newDataView>
        <tableView :tableList="tableList" :titleObj="titleObj" :type="type" :showSelect="columnsShop.length >= 3"></tableView>
      </view>
      <view v-if="type === 'PersonalBoard'" class="bulletin-board-content_view">
        <view v-for="(time, index) in nameList" :key="time.name" :class="{ 'op-p-t-20': index === 0 }">
          <newDataView :title="time.name" :newDataObj="time.value" :titleObj="titleObj" :showTime="false"></newDataView>
        </view>
      </view>
    </view>
    <u-empty v-if="!loading && !tabsList.length" mode="permission" customStyle="padding-top: 200rpx;"></u-empty>
  </view>
</template>

<script>
import tableView from '@/pages-bulletin-board/components/tableView'
import newDataView from '@/pages-bulletin-board/components/newDataView'
import { mapGetters, mapActions } from 'vuex'
import { asyncRequest } from '@/services'
import env from '@/utils/env'
const imageOssPath = `${env.ossUrl}/MTDS/sale-tool-frontend/images/board`
export default {
  components: { tableView, newDataView },
  data() {
    return {
      tabsKey: 0,
      tabsList: [],
      nameList: [
        { name: '今日', key: 'today', value: {} },
        { name: '昨日', key: 'yesterday', value: {} },
        { name: '本月', key: 'currentMonth', value: {} }
      ],
      titleObj: {
        customers: '客户数',
        potentialCnt: '潜客数',
        vistors: '访问数',
        signup: '报名数'
      },
      newDataObj: {},
      tableList: [],
      columnsShop: [],
      selectShop: { shop_id: 'all', shop_name: '全部门店' },
      type: 'FireBoard',
      selectTime: { name: '今日', key: 'today' },
      imageConfig: {
        headBg: `${imageOssPath}/head.png` // head背景图
      },
      loading: true,
      timeTabsKey: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'systemInfo']),
    styleConfig() {
      if (!this.tabsList.length) {
        return `height: 100vh`
      } else {
        return ''
      }
    }
  },
  mounted() {
    Promise.all([this.judgePost(), this.getShopListFun()]).then(() => {
      this.getTableListFun()
    })
    setInterval(() => {
      this.getTableListFun()
    }, 1000 * 60 * 15)
  },
  methods: {
    ...mapActions(['getListMenuByAccount']),
    leftClick() {
      this.$back()
    },
    getShopListFun() {
      return new Promise((resolve, reject) => {
        asyncRequest('bulletinBoard/getShopList', {}, {}).then((res) => {
          if (res?.data?.status) {
            resolve(res)
            const list = [{ shop_id: 'all', shop_name: '全部门店' }]
            if (res?.data?.data?.length) {
              this.columnsShop = list.concat(res?.data?.data)
              if (res?.data?.data?.length === 1) {
                this.columnsShop = res?.data?.data[0]
              }
            } else {
              this.columnsShop = list
            }
          }
        })
      })
    },
    judgePost() {
      return new Promise((resolve, reject) => {
        this.loading = true
        uni.showLoading({ title: '正在加载数据！' })
        asyncRequest(
          'bulletinBoard/checkBulletinBoardPermissions',
          {
            userId: this.userInfo.id,
            menuPlatformType: 'MTDS',
            menuPermissionList: [
              'sale-tool-frontend/bulletin-board/store',
              'sale-tool-frontend/bulletin-board/shop',
              'sale-tool-frontend/bulletin-board/personal'
            ]
          },
          {}
        )
          .then((r) => {
            uni.hideLoading()
            resolve(r)
            this.loading = false
            if (r && r.data && r.data.status) {
              const data = r.data.data
              const tabsList = [
                {
                  name: '商场',
                  value: 'FireBoard',
                  permissions: 'sale-tool-frontend/bulletin-board/store'
                },
                {
                  name: '门店',
                  value: 'MarketBoard',
                  permissions: 'sale-tool-frontend/bulletin-board/shop'
                },
                {
                  name: '个人',
                  value: 'PersonalBoard',
                  permissions: 'sale-tool-frontend/bulletin-board/personal'
                }
              ]
              this.tabsList = tabsList.filter((item) => data[item.permissions])
              const curPage = getCurrentPages()[getCurrentPages().length - 1]
              const curParam = curPage.options || curPage.$route.query
              this.type = curParam.type ? curParam.type : this.tabsList && this.tabsList.length && this.tabsList[0].value
              this.tabsKey = curParam.type ? this.tabsList.findIndex((item) => item.value == curParam.type) : 0
            }
          })
          .finally(() => uni.hideLoading())
        // this.getPermission()
      })
    },
    async getPermission() {
      const res = await this.getListMenuByAccount({
        menuPermission: 'sale-tool-frontend/bulletin-board',
        treeFlag: true,
        filterRangeFlag: false
      }).then((res) => {
        console.log(11, res)
      })
    },
    // tab切换
    tabsEmit(item) {
      this.tabsKey = item.index
      this.type = item.value
      this.getTableListFun()
    },
    changeShop(obj) {
      this.selectShop = obj
      this.getTableListFun()
    },
    changeTimeTabs(tabs) {
      this.selectTime = tabs
      this.getTableListFun()
    },
    timeTabsEmit(item, index) {
      this.timeTabsKey = index
      this.selectTime = item
      this.getTableListFun()
    },
    dealDataFun(data) {
      switch (this.type) {
        case 'PersonalBoard':
          Object.keys(data).map((item, index) => {
            this.nameList.forEach((it) => {
              if (it.key == item) {
                it.value = data[item].metric || {}
              }
            })
          })
          break
        default:
          this.newDataObj = data[this.selectTime.key] && data[this.selectTime.key].metric
          this.tableList = (data[this.selectTime.key] && data[this.selectTime.key].rankList) || []
          break
      }
    },
    async getTableListFun() {
      if (this.tabsList.length) {
        uni.showLoading({ title: '正在加载数据！' })
        let obj = {}
        if (this.type == 'MarketBoard') {
          obj = {
            tabType: this.type,
            dateType: this.selectTime.key,
            fictShopId: this.selectShop?.shop_id == 'all' ? '' : this.selectShop?.shop_id
          }
        } else if (this.type == 'PersonalBoard') {
          obj = {
            tabType: this.type
          }
        } else {
          obj = {
            tabType: this.type,
            dateType: this.selectTime.key
          }
        }
        await asyncRequest('bulletinBoard/getCustomerInfo', obj, {}).then((res) => {
          if (res?.data?.status) {
            this.dealDataFun(res?.data?.data)
          }
        })
        uni.hideLoading()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.bulletin-board {
  height: 100vh;
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  &-content {
    background: whitesmoke;
    border-radius: 40rpx 40rpx 0 0;
    position: relative;
    z-index: 9999;
    width: 100%;
    overflow-x: hidden;
    margin-bottom: constant(safe-area-inset-bottom);
    /* 兼容 iOS < 11.2 */
    margin-bottom: env(safe-area-inset-bottom);
    /* 兼容 iOS >= 11.2 */
    &_select {
      &__tag {
        display: block;
        background: white;
        line-height: 70rpx;
        border-radius: 50rpx;
        font-size: 28rpx;
      }
      &__tag__selected {
        background: #3c5efe;
        color: white;
      }
    }
    &_view {
      position: relative;
    }
  }
  &-bg {
    background-size: 100% 100% !important;
    background-position-x: right !important;
    height: 372rpx;
    border-bottom-left-radius: 30rpx;
    border-bottom-right-radius: 30rpx;
    position: absolute;
    top: 0;
    width: 100%;
  }
}
</style>
