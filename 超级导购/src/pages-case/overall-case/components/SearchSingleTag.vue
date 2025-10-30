<template>
  <view class="op-search-single">
    <view class="op-flex op-flex-1 op-flex-xy-center search-box" id="search" :style="style">
      <u-input
        class="op-flex-1 search-input"
        type="text"
        :shape="shape"
        :bg-color="bgColor"
        border="none"
        :placeholder="placeholder"
        :customStyle="{ padding: '14rpx 14rpx 14rpx 24rpx' }"
        fontSize="24rpx"
        v-model="searchText"
        @search="handlerSearch"
        @confirm="handlerSearch"
        @input="handlerInput"
        @clear="handlerClear"
        @blur="handleBlur"
        @focus="handleFocus"
        :focus="focus"
        :animation="false"
        :show-action="false"
        clearable
        confirm-type="search"
      ></u-input>
      <view style="padding-right: 9rpx">
        <view class="search-btn" @click="handlerSearch">搜索</view>
      </view>
    </view>

    <u-transition :customStyle="transitionCustomStyle" :show="associateShow" mode="fade-down">
      <view class="op-search-drop-down op-flex-y-center" :style="{ backgroundColor: suggestionBgColor, zIndex: 9 }">
        <scroll-view class="op-flex-y-center" scroll-y>
          <view class="op-flex-xy-center" style="height: 100rpx" v-if="loading">
            <u-loading-icon color="#4367ff" v-if="loading"></u-loading-icon>
          </view>
          <view v-if="!loading && !suggestions.length" class="op-flex-xy-center no-data-tips">暂无匹配数据~</view>
          <template v-for="(item, index) in suggestions">
            <view class="op-p-20 search-list-item" v-if="index < 10" :key="index" @click="handlerSelect(item)">
              <view class="op-flex op-flex-y-center op-flex-between">
                <view>
                  <u-icon name="search" size="26" color="#666"></u-icon>
                </view>
                <view class="op-flex-1 op-p-l-20 op-font-28 op-flex op-flex-y-center op-flex-wrap">
                  <!--eslint-disable vue/no-v-text-v-html-on-component-->
                  <view class="search-name op-flex-1" v-html="getTextHilightToKeywords(item.name, [searchText])"></view>
                  <view v-if="item.type === 'application'" class="search-tag-types op-flex op-flex-y-center op-flex-wrap">
                    <view class="search-type-name">功能模块</view>
                  </view>
                  <view v-if="item.type === 'productType'" class="search-tag-types op-flex op-flex-y-center op-flex-wrap">
                    <view class="search-type-name">{{ item.brand }}</view>
                    <view class="search-type-name">产品分类</view>
                  </view>
                </view>
                <view>
                  <u-icon name="arrow-right" size="20" color="#999"></u-icon>
                </view>
              </view>
              <div class="search-desc" v-if="item.type === 'productType'">{{ item.path }}</div>
            </view>
          </template>
        </scroll-view>
      </view>
    </u-transition>

    <!-- 价格手册校验 -->
    <PriceGuidance ref="guidancePopupRef"></PriceGuidance>
  </view>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import { objectToStyle, queryToObject, isObject, btnCollector, getTextHilightToKeywords } from '@/utils/tools.js'
import { ACCESS_TOKEN } from '@/utils/_var.js'
import { switchTabUrl, toLoginPage } from '@/utils/uniapi'
import { Confirm } from '@/utils/dialog'
import weixin from '@/libs/weixin'
import env from '@/utils/env'

import PriceGuidance from '@/pages/components/price-guidance'
export default {
  components: { PriceGuidance },
  props: {
    value: {
      type: String,
      default: ''
    },
    placeholder: {
      type: String,
      default: '案例/装修话题/产品/楼盘/小区'
    },
    // 搜索框形状
    shape: {
      type: String,
      default: 'round' //可选值square
    },
    // 搜索框容器样式
    padding: {
      type: String,
      default: '16rpx 24rpx'
    },
    // 搜索框容外层样式
    backgroundColor: {
      type: String,
      default: ''
    },
    // 搜索框背景颜色
    bgColor: {
      type: String,
      default: '#fff'
    },
    // 搜索建议选项背景色
    suggestionBg: {
      type: [Boolean, String],
      default: false
    },
    offsetTop: {
      type: Number,
      default: 0
    },
    // 自动聚焦
    focus: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      searchText: '',
      searchBtnShow: false,
      associateShow: false,
      // 进入此页面时有keyWord参数的话会弹出关联列表，需要用此参数控制
      noAssociateShow: true,
      loading: false,
      associateTop: 0,
      suggestions: []
    }
  },
  computed: {
    ...mapGetters(['userInfo', 'workNameMapList']),
    // 登录用户为集团人员 并且不在营销线下
    isGroupNotMarketingLine() {
      return this?.userInfo?.isGroupNotMarketingLine
    },
    style() {
      return objectToStyle({
        padding: this.padding,
        position: 'relative',
        zIndex: 10,
        'background-color': this.backgroundColor
      })
    },
    suggestionBgColor() {
      return this.suggestionBg || this.bgColor
    },
    transitionCustomStyle() {
      return objectToStyle({
        position: 'fixed',
        width: '100%',
        top: (this.offsetTop || this.associateTop || 0) + 'px',
        left: 0,
        right: 0,
        zIndex: 9
      })
    }
  },
  watch: {
    value(data) {
      this.searchText = data
    }
  },
  async mounted() {
    this.searchText = this.value
    if (!this.value) {
      // 搜索页面进入搜索结果页面keyWord可能为空，会出现输入关键字不出现关联标签的情况，需要设置一下noAssociateShow，用于显示关联标签
      this.noAssociateShow = false
    }
    this.associateTop = await this.$u.getRect('#searchSingleTag').height
    uni.$on('singleTagsetTagList', (list) => {})
  },
  methods: {
    ...mapActions(['getWorkUcPermissions']),
    getTextHilightToKeywords,
    // 开始搜索
    handlerSearch() {
      this.associateShow = false
      this.searchBtnShow = false
      this.$emit('onSearch', this.searchText)
    },
    handlerSelect(item) {
      // 点击关键字会重新触发handlerInput 这里延时关闭搜索结果
      setTimeout(() => {
        this.associateShow = false
      }, 100)
      if (item?.type === 'productType') {
        // eslint-disable-next-line max-len
        // recommendCategoryId=937813493155172352&categoryId=937813493155172354&title=%E6%B2%99%E5%8F%91&marketClassify=&sidebarId=undefined&thirdCategoryId=937813493155172354&isNewSource=true
        this.$jumpTo({
          name: 'material-good-things-list',
          params: {
            title: item.name,
            categoryId: item.detail.id,
            recommendCategoryId: item.recommendCategoryId,
            // marketClassify: 'ouboni',
            thirdCategoryId: item.detail.id
          }
        })
        return
      }
      if (item?.type === 'application') {
        this.handleClickAppItem(item.applicationInfo)
        return
      }
      this.$emit('onSelect', item)
    },
    // 清空搜索
    handlerClear() {
      this.searchText = ''
      this.suggestions = []
      this.associateShow = false
    },
    handleBlur() {
      // this.associateShow = false
      this.searchBtnShow = false
      this.$emit('onBlur')
    },
    async handlerInput(e) {
      if (this.noAssociateShow) {
        this.noAssociateShow = false
        return
      }
      if (!e) {
        this.handlerClear()
        return
      }
      const key = e.trim()
      this.getSuggestions(key)
    },
    handleFocus() {
      this.$emit('onFocus')
    },
    setSearchValue(value) {
      this.searchText = value || ''
    },
    // 根据输入关键字匹配当前用户所拥有的应用列表
    async matchApplicationList(key) {
      if (!key) {
        return []
      }
      try {
        await this.getWorkUcPermissions()
        const applicationList = Object.keys(this.workNameMapList || {}).reduce((prev, next) => {
          if (next.includes(key)) {
            const applicationInfo = this.workNameMapList[next]
            prev.push({
              code: applicationInfo.permission,
              name: applicationInfo.name,
              type: 'application',
              applicationInfo: applicationInfo
            })
          }
          return prev
        }, [])
        return applicationList
      } catch (error) {
        console.error('matchApplicationList', error)
        return []
      }
    },
    async handleClickAppItem(appItem) {
      const param = isObject(queryToObject(appItem.param)) ? queryToObject(appItem.param) : {}
      const routePath = appItem?.href

      if (!routePath) {
        // this.$Toast("跳转错误，请截图上传到意见反馈")
        btnCollector('sale-tool-application-item-click', { application: appItem })
        return
      }

      const accessToken = this.$storage.getItem(ACCESS_TOKEN)
      if (!accessToken) {
        Confirm({
          content: '用户未登录，当前功能包含公司内部资料及核心功能仅限于欧派集团及经销商员工使用, 是否去登录？',
          confirmText: '前往登录',
          cancelText: '暂不登录',
          confirm: () => {
            toLoginPage(true)
          }
        })
        return
      }
      const _permission = appItem?.permission
      // 菜单模块业务校验
      const checkList = ['sale-tool-frontend/zhinengjiajushouce', 'sale-tool-frontend/group-info', 'sale-tool-frontend/price-book']
      if (checkList.includes(_permission)) {
        this.$showLoading('正在校验权限...')
      }
      const { status } = await this.verifyAppBusiness(_permission, appItem)
      this.$hideLoading()
      if (!status) {
        return
      }

      const tatBar = ['/pages/home/index', '/pages/findpage/index', '/pages/my/index']
      // tabBar页面跳转
      if (tatBar.includes(routePath)) {
        switchTabUrl(routePath)
        return
      }

      // 跳转其他小程序
      if (param?.type === 'wechatapp' && param?.appid) {
        const extraData = this.$deepClone(param)
        delete extraData.type
        delete extraData.appid
        const openMiniProgramOptions = {
          appId: param.appid,
          path: appItem?.href || '',
          envVersion: env.envVersion,
          extraData,
          success: () => {},
          fail: () => {
            this.$Toast('小程序打开失败')
          }
        }
        uni.navigateToMiniProgram(openMiniProgramOptions)
        return
      }

      // 常规小程序跳转
      if (param?.type === 'mp' && appItem.href) {
        this.$jumpTo({
          url: appItem.href,
          params: {
            title: appItem?.name || param?.title
          }
        })
        return
      }

      // 跳转到H5公共嵌入页面
      if (param?.type === 'h5' && appItem.href) {
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(`${appItem.href}?title=${appItem?.name || param?.title}`),
            title: appItem?.name || param?.title,
            opCollectId: param?.opCollectId || appItem?.permission
          }
        })
      }
    },
    // 部分菜单模块的校验
    verifyAppBusiness(permission, appItem) {
      return new Promise((resolve) => {
        if (!permission) {
          return resolve({ status: true })
        }
        if (permission === 'sale-tool-frontend/zhinengjiajushouce') {
          // 智能家居手册
          return resolve(this.verifyZhiNengJiaJuShouCe())
        } else if (permission === 'sale-tool-frontend/group-info') {
          // 集团资讯
          return resolve(this.verifyJiTuanZiXun())
        } else if (permission === 'sale-tool-frontend/price-book') {
          // 价格手册
          return resolve(this.verifyJiaGeShouCe(appItem))
        }
        // else if (permission === 'sale-tool-frontend/design') {
        //   // 智能设计
        //   return resolve(this.verifyZhiNengSheJi())
        // }
        resolve({ status: true })
      })
    },
    // 智能家居手册
    verifyZhiNengJiaJuShouCe() {
      return new Promise(async (resolve) => {
        if (this.userInfo?.orgId === '1') {
          return resolve({ status: true })
        } else {
          const { status, data, code } = await this.$http('common/getOrgBrandListByConToPost', {
            orgBrand: 'brand_oppein',
            orgCategory: 'category_zhinengjiaju',
            orgId: this.userInfo?.orgId
          })
          if (!status) {
            this.$Toast(`【${code}】智能家居经营权接口校验失败，请稍候重试`)
            resolve({ status: false })
          }
          const brandCategory = data.map((item) => `${item.orgBrand}-${item.orgCategory}`)
          if (!brandCategory.includes('brand_oppein-category_zhinengjiaju')) {
            this.$Toast('当前商场无欧派智能家居经营权，请联系商场管理员')
            resolve({ status: false })
          }
        }
        resolve({ status: true })
      })
    },
    // 集团资讯
    verifyJiTuanZiXun() {
      return new Promise((resolve) => {
        const templateIdList = [weixin.wxTmplIds.groupInfo]
        uni.requestSubscribeMessage({
          tmplIds: templateIdList,
          success: async (e) => {
            if (e[weixin.wxTmplIds.groupInfo] === 'accept') {
              try {
                await this.$http('business/saveSubscribe', {
                  customerId: this.userInfo.id,
                  mainCustomerId: this.userInfo.mainUserId,
                  templateIdList
                })
              } catch (error) {
                throw new Error(error)
              }
            }
            resolve({ status: true })
          },
          complete: () => {
            resolve({ status: true })
          }
        })
      })
    },
    // // 智能设计
    // verifyZhiNengSheJi() {
    //   return new Promise((resolve) => {
    //     // 判断是否存在UC配置权限
    //     if (!this.isGroupNotMarketingLine) {
    //       this.$Toast('功能正在开发中，敬请期待')
    //       return resolve({ status: false })
    //     }
    //     resolve({ status: true })
    //   })
    // },
    // 价格手册
    verifyJiaGeShouCe(appItem) {
      return new Promise((resolve) => {
        this.$refs.guidancePopupRef.initPopup('price-book', { title: appItem?.name || '价格手册' })
        resolve({ status: false })
      })
    },
    async getSuggestions(key) {
      this.loading = true
      this.associateShow = true
      /* 匹配应用 */
      this.suggestions = await this.matchApplicationList(key)
      await this.getProductTypeSuggestions(key)
      try {
        const { status, data } = await this.$http('case/hotKeywords', {
          businessType: 'FULL_SEARCH',
          keyword: key,
          pageNo: 1,
          pageSize: 10
        })
        if (!status) {
          // this.$Toast(message || '热门搜索获取失败')
          return
        }
        const list = data.records.map((item) => {
          return { name: item }
        })
        this.suggestions = this.suggestions.concat(list)
      } catch (error) {
        console.error(error)
      }

      if (!this.suggestions.length) {
        this.associateShow = false
      }

      this.loading = false
    },
    async getProductTypeSuggestions(key) {
      try {
        const { status, data } = await this.$http('case/mcsCatalogSearch', {
          limit: 10,
          keyword: key
        })
        if (!status) {
          return
        }
        const list = data.map((item) => {
          const paths = item.ancestors
            .map((x, i) => ({ ...x, i }))
            .sort((a, b) => b.i - a.i)
            .filter((x) => x.name && x.name !== '-' && x.name !== '产品专区')
          return {
            code: item?.id,
            name: item?.name,
            type: 'productType',
            path: paths.map((x) => x.name).join('/'),
            brand: paths[0]?.name,
            recommendCategoryId: paths[1]?.id,
            detail: item
          }
        })
        this.suggestions = this.suggestions.concat(list)
      } catch (error) {
        console.error(error)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.op-search-single {
  position: relative;
  z-index: 1001;
  .search-box {
    border-radius: 999rpx;
    box-sizing: content-box;
    overflow: hidden;
  }
  .search-input {
    padding: 14rpx 14rpx 14rpx 24rpx;
    font-size: 24rpx;
  }
  .search-btn {
    /* margin-left: 20rpx; */
    padding: 0 20rpx;
    font-size: 24rpx;
    line-height: 54rpx;
    color: #4378ff;
    border-radius: 100rpx;
    text-align: center;
    background: #c6d6ff;
    padding: 0 20rpx;
  }
  .op-search-drop-down {
    min-height: 100rpx;
    box-shadow: 0rpx -5rpx 10rpx -5rpx #ddd;
    .associate-content {
      padding: 0 12rpx;
      font-size: 26rpx;
      font-weight: 400;
    }
  }
  .search-list-item {
    position: relative;
    & + .search-list-item {
      border-top: 1rpx solid #eaeaea;
    }
  }
  .search-desc {
    color: #999;
    font-size: 20rpx;
    margin-left: 70rpx;
  }
  .search-type-name {
    margin-left: 12rpx;
    padding: 6rpx 16rpx;
    border-radius: 50rpx;
    font-size: 24rpx;
    background: #4367ff;
    color: #fff;
  }
  .no-data-tips {
    height: 150rpx;
    font-weight: 400;
    font-size: 26rpx;
    color: rgb(192, 196, 204);
  }
}
</style>
