<template>
  <view class="pages__good-things op-flex op-flex-column">
    <div id="page-header">
      <sl-navbar searchType="PRODUCT"></sl-navbar>
    </div>

    <!-- 一级目录：横向滚动的Tabs组件 -->
    <Lv1Tabs v-if="lv1List.length > 1" v-model="lv1Checked" :list="lv1List" center @change="lv1ListClick" />

    <!-- 二级目录：横向滚动组件（目录大于大于1时，在一级目录下方展示） -->
    <!-- 目前仅 欧派(oppein-brand_oppein)、欧图(oppein-brand_outu) 存在此结构 -->
    <div class="op-bg-fff op-p-x-lg op-p-t-base" v-if="lv2List && lv2List.length > 1">
      <u-scroll-list :indicator="false">
        <view
          class="market-classify-menu-item"
          v-for="(item, index) in lv2List"
          :key="index"
          :class="{ active: index === lv2Checked }"
          @click="lv2ListClick(item, index)"
        >
          {{ item.name }}
        </view>
      </u-scroll-list>
    </div>

    <view class="content op-height-100 op-flex op-m-t-base">
      <!-- 三级目录：展示在左侧的竖向滚动组件，所有业务通用 -->
      <view class="content-left op-height-100" v-if="lv3List.length">
        <scroll-view scroll-y class="op-height-100">
          <view class="content-left-bg">
            <view
              class="content-left-item"
              :class="{
                active: lv3Checked === index,
                'radius-right-top': index - 1 === lv3Checked,
                'radius-right-bottom': index + 1 === lv3Checked
              }"
              v-for="(item, index) in lv3List"
              :key="item.id"
              @click="lv3ListClick(item, index)"
            >
              <view :style="{ fontSize: calculateFontSize(item.name) }">{{ item.name }}</view>
              <view class="active-left-line" v-if="lv3Checked === index"></view>
            </view>
            <view v-if="lv3Checked === lv3List.length - 1" class="content-left-item radius-right-top"></view>
          </view>
        </scroll-view>
      </view>

      <!-- 右边内容 -->
      <view class="op-flex-1 op-height-100 op-bg-fff overflow-hidden">
        <!-- 第一种布局，包含平铺展示、三个元素一排等布局 -->
        <ProductRightLayout1
          v-if="rightStyleMode === 'one'"
          :loading="loading"
          :customSeries="lv2Info.customSeries"
          :lv1Checked="lv1Checked"
          :lv2Checked="lv2Checked"
          :lv3Checked="lv3Checked"
          :lv4List="lv4List"
          :lv4Checked="lv4Checked"
          :lv5List="lv5List"
          :lv5Checked="lv5Checked"
          :lv5Info="lv5Info"
          :marketClassify="marketClassify"
          @jumpProductList="jumpProductList"
        />

        <!-- 第二种布局，右侧内容顶部多了一层Tabs组件展示，包含平铺展示、三个元素一排等布局-->
        <!-- 欧铂尼的目录少了一层，代码中硬编码添加了一层二级目录 -->
        <ProductRightLayout2
          v-if="rightStyleMode === 'two'"
          :loading="loading"
          :lv1Checked="lv1Checked"
          :lv2Checked="lv2Checked"
          :lv3Checked="lv3Checked"
          :lv4List="lv4List"
          :lv4Checked="lv4Checked"
          :lv4Info="lv4Info"
          :lv5List="lv5List"
          :lv5Checked="lv5Checked"
          :lv6List="lv6List"
          :marketClassify="marketClassify"
          @lv4ListClick="(index) => (lv4Checked = index)"
          @jumpProductList="jumpProductList"
          @jumpProductDetail="jumpProductDetail"
        />

        <!-- 第三种布局，只有三个元素一排布局-->
        <ProductRightLayout3
          v-if="rightStyleMode === 'three'"
          :loading="loading"
          :lv1Checked="lv1Checked"
          :lv2Checked="lv2Checked"
          :lv3Checked="lv3Checked"
          :lv4List="lv4List"
          :lv4Checked="lv4Checked"
          :lv4Info="lv4Info"
          :lv5List="lv5List"
          :lv5Checked="lv5Checked"
          :marketClassify="marketClassify"
          @jumpProductList="jumpProductList"
          @jumpProductDetail="jumpProductDetail"
        />
      </view>
    </view>
    <FindpageSharePopup :shareData="shareData" :showShareIcon="showShareIcon"></FindpageSharePopup>
    <sl-b-charging-mask :top="chargingMaskTop"></sl-b-charging-mask>
  </view>
</template>
<script>
import { handlePath, getFlexPerchLength, btnCollector, objectToQuery, queryToObject, isJSON } from '@/utils/tools'
import { DEFAULT_NO_DATA_IMAGE } from '@/utils/_var'
import env from '@/utils/env'
import { mapGetters } from 'vuex'

// 一级目录组件
import Lv1Tabs from './components/Tabs.vue'
import FindpageSharePopup from '@/root-components/findpage-share-popup'
import ProductRightLayout1 from './components/product-right/layout1/index.vue'
import ProductRightLayout2 from './components/product-right/layout2/index.vue'
import ProductRightLayout3 from './components/product-right/layout3/index.vue'

export default {
  components: { Lv1Tabs, FindpageSharePopup, ProductRightLayout1, ProductRightLayout2, ProductRightLayout3 },
  data() {
    return {
      DEFAULT_NO_DATA_IMAGE,
      loading: '',
      lv1List: [],
      lv1Checked: 0,
      lv2Checked: 0,
      lv3Checked: 0,
      lv4Checked: 0,
      lv5Checked: 0,
      lv6Checked: 0,
      scrollListHeight: '0',
      bottom: 0,
      currentBrand: '',
      currentBrandName: '',
      articleList: [],
      nextArticleMenuList: [],
      // 定制系列目录
      customSeriesInfo: null,
      chargingMaskTop: 0
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    showShareIcon() {
      return this.lv2List?.[this.lv2Checked]?.id !== '140199'
    },
    shareData() {
      return {
        fromFindpageToModule: 'good-things-list',
        isOboli: this.currentBrand === 'brand_oboli' ? 'yes' : '',
        isOboni: this.currentBrand === 'brand_oboni' ? 'yes' : '',
        currentLv2Name: this.lv2Info?.name || '',
        currentLv3Name: this.lv3Info?.name || ''
      }
    },
    // 左侧1级目录激活项
    lv1Info() {
      return this.lv1List[this.lv1Checked] || {}
    },
    // 右边内容展示的样式模式
    // 配置路径：MCS - 目录 - 超级导购 - 产品专区 - 次级目录 - 目录拓展字段 - styleMode
    rightStyleMode() {
      const _expandInfo = this.lv1Info?.expandInfo || {}
      return _expandInfo?.styleMode || ''
    },
    // 所属营销线
    // 用于C端分享等业务判断 目前只区分会员中心、欧铂丽、欧铂尼C端小程序
    marketClassify() {
      const _expandInfo = this.lv1Info?.expandInfo || {}
      const classifyMap = {
        brand_oboli: 'ouboli',
        brand_oboni: 'ouboni',
        default: ''
      }
      const _marketClassify = classifyMap?.[_expandInfo?.brand || 'default'] || ''
      return _marketClassify
    },
    lv2List() {
      return this.lv1List && this.lv1List.length ? this.lv1List[this.lv1Checked]?.children : []
    },
    lv2Info() {
      return this.lv2List[this.lv2Checked] || {}
    },
    lv3List() {
      return this.lv2List && this.lv2List.length ? this.lv2List[this.lv2Checked]?.children : []
    },
    // 左侧3级目录激活项
    lv3Info() {
      return this.lv3List[this.lv3Checked] || {}
    },
    lv4List() {
      return this.lv3List && this.lv3List.length ? this.lv3List[this.lv3Checked]?.children : []
    },
    lv4Info() {
      return this.lv4List[this.lv4Checked] || {}
    },
    lv5List() {
      return this.lv4List && this.lv4List.length ? this.lv4List[this.lv4Checked]?.children : []
    },
    lv5Info() {
      return this.lv5List[this.lv5Checked] || {}
    },
    lv6List() {
      return this.lv5List && this.lv5List.length ? this.lv5List[this.lv5Checked]?.children : []
    },
    lv6Info() {
      return this.lv6List[this.lv6Checked] || {}
    },
    sideActiveMenu() {
      return this.lv3List && this.lv3List.length ? this.lv3List[this.lv3Checked] : {}
    },
    showArticle() {
      const markObj = queryToObject(this.sideActiveMenu?.mark)
      if (markObj?.showArticle !== '1') {
        return false
      }
      return true
    }
  },
  methods: {
    getFlexPerchLength,
    handlePath(path, size = 512, flag = true) {
      return handlePath(path, size, flag)
    },
    // 根据字数计算字体大小
    calculateFontSize(str) {
      let fontSize = '28rpx'
      if (str && str.length > 5) {
        fontSize = '26rpx'
      }
      if (str && str.length > 6) {
        fontSize = '24rpx'
      }
      return fontSize
    },
    biCollectFn() {
      btnCollector(`sale-tool-good-things-list-click`)
    },
    async initData() {
      if (this.loading === 'loading' || !this.userInfo?.id) {
        return
      }
      this.loading = 'loading'

      const { status, data, message } = await this.$http(
        'business/selectCatalogTreePerm',
        {
          id: '14',
          hostUserId: this.userInfo?.id || ''
        },
        { loading: '正在加载' }
      )
      if (!status) {
        this.loading = 'nomore'
        this.$Toast(message || '数据获取失败')
        return
      }
      const _dataList = data?.children || []
      // mcs-目录-目录标识: includes=oppein,oboli,oboni
      // includes：针对C端小程序目录展示的规则，存在则展示。
      const filterIncludes = (data = [], isChildren = false) => {
        return data.reduce((prev, next, index) => {
          const _expandInfo = isJSON(next?.expandInfo) ? JSON.parse(next?.expandInfo || '{}') : {}
          next.expandInfo = _expandInfo
          if (!isChildren) {
            const _children = next?.children || []
            if (_expandInfo?.brand === 'brand_oppein') {
              // 定制系列目录 插入产品模块欧派目录子级第一个
              this.customSeriesInfo?.id &&
                _children.unshift({
                  // 标记为定制系列
                  customSeries: true,
                  ...this.customSeriesInfo
                })
              next.children = _children
            }

            // 欧铂尼格式兼容，多嵌套一层二级
            if (_expandInfo?.brand === 'brand_oboni') {
              next.children = [{ children: _children }]
            }

            // 从url中传入的当前品牌名称，用于激活当前品牌下表
            if (next.name === this.currentBrandName) {
              this.lv1Checked = index
            }
          }
          next.children = filterIncludes(next?.children || [], true)

          // 导购工具内全开放
          prev.push(next)
          return prev
        }, [])
      }
      this.lv1List = filterIncludes(_dataList)

      this.lv1ListClick({
        index: this.lv1Checked,
        ...this.lv1List[this.lv1Checked]
      })
      this.loading = 'success'
    },
    // 顶部横向滚动组件点击事件（一级目录）
    async lv1ListClick(e) {
      this.lv1Checked = e.index
      this.lv2Checked = 0
      this.lv3Checked = 0
      this.lv4Checked = 0
      this.lv5Checked = 0
      this.currentBrand = ''
      const name = this.lv1Info?.name || ''
      const tagCOS = e?.tagCOS ? JSON.stringify(e.tagCOS) : ''
      const tags = e?.tags ? JSON.stringify(e.tags) : ''
      if (name === '欧铂丽' || tagCOS.indexOf('brand_oboli') > -1 || tags.indexOf('brand_oboli') > -1) {
        this.currentBrand = 'brand_oboli'
      }
      if (
        name === '欧铂尼' ||
        tagCOS.indexOf('brand_oboni') > -1 ||
        tags.indexOf('brand_oboni') > -1 ||
        e?.businessType?.includes('oboni')
      ) {
        this.currentBrand = 'brand_oboni'
      }

      this.getArticleList(this.lv3List?.[0]?.id)
      this.getNextArticleMenu(this.lv3List?.[0])
    },
    // 顶部横向滚动组件点击事件（二级目录，部分业务存在）
    lv2ListClick(item, index) {
      this.lv2Checked = index
      this.lv3Checked = 0
      this.lv4Checked = 0
      this.lv5Checked = 0
      // this.getArticleList(this.lv3List?.[0]?.id)
      // this.getNextArticleMenu(this.lv3List?.[0])
    },
    // 左侧竖向滚动组件点击事件（三级目录）
    lv3ListClick(item, index) {
      this.lv3Checked = index
      this.lv4Checked = 0
      this.lv5Checked = 0
      // this.getArticleList(item.id)
      // this.getNextArticleMenu(item)
    },
    lv4ListClick(item, index) {
      this.lv4Checked = index
      this.lv5Checked = 0
      // this.getArticleList(item.id)
      // this.getNextArticleMenu(item)
    },
    // 获取下一级数据
    getNextArticleMenu(item) {
      let list = []
      list = item?.children.filter((item) => !item.children.length)
      this.nextArticleMenuList = list || []
    },
    /**
     * 获取目录路径，目前最长链条为六级，检测最后一级名称与当前操作项名称不一致则拼接当前操作项名称
     * @param itemName
     */
    getCatalogPath(itemName = '') {
      // 列出各个目录的长度，当前激活项的name
      const catalogConfigs = [
        { len: this.lv1List.length, name: this.lv1Info?.name },
        { len: this.lv2List.length, name: this.lv2Info?.name },
        { len: this.lv3List.length, name: this.lv3Info?.name },
        { len: this.lv4List.length, name: this.lv4Info?.name },
        { len: this.lv5List.length, name: this.lv5Info?.name }
      ]

      // 根据目录配置数组，组装names，某一项为空时，后面的数据不参与组装
      const { names: catalogNames } = catalogConfigs.reduce(
        (acc, cur, index) => {
          if (cur.len > 0 && index <= acc.index) {
            acc.names.push(cur.name)
          } else {
            acc.index = index
          }
          return acc
        },
        { index: catalogConfigs.length - 1, names: [] }
      )

      // 去掉最后一项
      catalogNames.pop()

      // 最后拼接目录路径
      const catalogPath = catalogNames.reduce((acc, cur, index) => {
        acc += `${cur}/`
        return acc
      }, '')

      return catalogPath + `${itemName}`
    },
    // 跳转到产品列表
    async jumpProductList(item = null) {
      this.biCollectFn()
      // 配置在目录拓展字段中的业务类型 expandInfo.businessType
      if (this.lv2List[this.lv2Checked]?.expandInfo?.businessType === 'TEMPLATE_CASE') {
        const catalogInfo = await this.selectCatalogInfo(item?.id)
        const caseTags = (catalogInfo?.labelList || []).map((labelItem) => {
          return {
            typeCode: labelItem.typeCode,
            code: labelItem.labelCode,
            labelName: labelItem.labelName
          }
        })
        this.$storage.setItem('goods-thing-case-tags', caseTags)
        this.$jumpTo({
          name: 'template-case',
          params: {
            from: 'goods-thing'
          }
        })
        return
      }
      const params = {
        recommendCategoryId: this.lv3List[this.lv3Checked].id,
        categoryId: 4,
        title: '',
        marketClassify: this.marketClassify,
        sidebarId: this.categoryId,
        catalogPath: this.getCatalogPath(item?.name)
      }
      if (item) {
        params.categoryId = item.id
        params.title = item.name
      }
      if (item.id) {
        uni.setStorageSync('goodThingsThirdCategory', item)
      } else {
        uni.setStorageSync('goodThingsThirdCategory', [])
      }
      let routeName = 'material-good-things-list'
      if (this.lv2Info?.id === '140199') {
        routeName = 'material-kitchen-product-list'
      }
      params.isNewSource = true
      this.$jumpTo({ name: routeName, params })
    },
    // 跳转到产品详情
    jumpProductDetail(item) {
      if (item?.jumpType === 'h5' && item?.raw?.h5url) {
        return this.judga720Url(item.raw.h5url, item.name)
      }
      this.$jumpTo({
        name: 'material-good-things-detail',
        params: {
          businessType: item.businessType,
          articleId: item.id,
          categoryId: item.categoryId,
          marketClassify: this.marketClassify,
          catalogPath: this.getCatalogPath(item?.name)
        }
      })
    },
    // 跳转到720度全景图
    judga720Url(url, title) {
      const _url = url.includes('?') ? `${url}&marketClassify=${this.marketClassify}` : `${url}?marketClassify=${this.marketClassify}`
      const h5params = objectToQuery({
        fromApplication: 'sale-tool',
        pageUrl: encodeURIComponent(_url),
        marketClassify: this.marketClassify
      })
      const tmp = `${env.aiUrl}/public/#/pages/public/720?${h5params}`
      const page = encodeURIComponent(tmp)
      this.$jumpTo({
        name: 'case-h5-720',
        params: {
          page,
          showHeader: 'yes',
          title,
          opCollectId: 'sale-tool-page-h5-VRzhanting'
        }
      })
    },
    // 获取目录详情信息
    async selectCatalogInfo(catalogId) {
      if (!catalogId) {
        return {}
      }
      const { status, data } = await this.$http('business/selectCatalogInfo', {
        id: catalogId
      })
      if (!status) {
        return {}
      }
      return data
    },
    // 获取定制系列目录
    async getCustomSeriesList() {
      // mcs - 欧派会员中心 - 定制系列
      const catalogIds = {
        UAT: '1004060253899993088',
        PRO: '1004060253899993088'
      }
      const { status, data } = await this.$http('business/getTreeByRootId', {
        id: catalogIds[env.nodeEnvType]
      })
      if (!status) {
        return
      }
      this.customSeriesInfo = data || {}
    },
    // 获取文章列表
    async getArticleList(categoryId) {
      if (!this.showArticle || !categoryId) {
        return
      }
      const params = {
        categoryId,
        desc: true,
        keyWord: '',
        orderBy: '',
        pageNo: 1,
        pageSize: 200,
        tags: []
      }
      const { status, data, message } = await this.$http('material/materialArticlePage', params, {
        loading: params.pageNo === 1 ? '请求数据中' : false
      })

      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.articleList = data.records
    },
    // 初始化滚动组件高度
    initChargingMask(retryTimes = 0) {
      //想要获取高度的元素名（class/id）
      const titleH = uni.createSelectorQuery().in(this).select('#page-header')
      if (!titleH) {
        // 如没有找到元素，0.2秒后重试，最多重试3次
        if (retryTimes >= 3) {
          return
        }
        setTimeout(() => {
          this.initChargingMask(retryTimes + 1)
        }, 200)
        return
      }
      titleH
        .boundingClientRect((data) => {
          this.chargingMaskTop = data?.bottom || 0
          // this.scrollListHeight = this.systemInfo.windowHeight - top - this.bottom - this.headerHeight + 'px'
          //计算高度：元素高度=窗口高度-元素距离顶部的距离（data.top）
        })
        .exec()
    }
  },
  async onLoad(query) {
    this.currentBrand = query?.brand
    this.currentBrandName = query?.brandName
    await this.getCustomSeriesList()
    await this.initData()
    this.initChargingMask()
  }
}
</script>

<style lang="scss" scoped>
.pages__good-things {
  height: 100vh;
  box-sizing: border-box;
  background-color: #f1f3f5;
  .search-btn {
    height: 60rpx;
    border-radius: 35rpx;
    font-size: 24rpx;
    color: #a4a4a4;
    background-color: #f1f1f1;
    .left {
      margin-left: 32rpx;
      margin-right: 16rpx;
    }
  }

  .market-classify-menu-item {
    min-width: 164rpx;
    height: 64rpx;
    line-height: 64rpx;
    background-color: #f5f5f5;
    border-radius: 40px;
    margin-right: 16rpx;
    font-size: 28rpx;
    font-weight: 400;
    color: #333;
    text-align: center;
    &.active {
      background-color: #d1deff;
      font-weight: 500;
      color: #4378ff;
    }
  }

  .content {
    min-height: 0;
  }
  .content-left {
    width: 210rpx;
    .content-left-bg {
      background-color: #fff;
    }
    .content-left-item {
      font-size: 28rpx;
      font-weight: 400;
      color: #666;
      height: 100rpx;
      line-height: 100rpx;
      text-align: center;
      background-color: #f1f3f5;
      &.radius-right-top {
        border-top-right-radius: 16rpx;
      }
      &.radius-right-bottom {
        border-bottom-right-radius: 16rpx;
      }
      &.active {
        background-color: #fff;
        color: #4378ff;
        font-weight: 600;
        position: relative;
        .active-left-line {
          width: 8rpx;
          background-color: #4378ff;
          position: absolute;
          top: 0;
          bottom: 0;
          left: 0;
        }
      }
    }
  }
  .content-right {
    background-color: #fff;
  }
}

.category-box {
  .category-title {
    padding: 24rpx 20rpx 0 20rpx;

    font-size: 28rpx;
    font-family: PingFangSC-Medium, PingFang SC;
    font-weight: bold;
    color: #333333;
    line-height: 40rpx;
  }
  .category-list {
    padding: 0 12rpx;
    margin-top: 12rpx;
    .category-li {
      width: 33%;
      text-align: center;
      margin-bottom: 20rpx;
      &.hide {
        background-color: transparent;
      }
      .category-item-name {
        width: 156rpx;
        line-height: 42rpx;
        font-size: 24rpx;
        font-weight: 500;
        color: #666;
        text-align: center;
        margin: 16rpx auto 0;
      }
    }
    .category-item {
      width: 156rpx;
      height: 156rpx;
      margin: 0 auto;
      // background-color: #f5f5f5;
      border: 1rpx solid #f5f5f5;
      overflow: hidden;
      border-radius: 6rpx;
    }
  }

  .category-li-tiled {
    margin-top: 24rpx;
    &:first-child {
      margin-top: 0;
    }
    .category-item-name {
      font-weight: 400;
      font-size: 28rpx;
      color: #666666;
      line-height: 42rpx;
      padding-left: 34rpx;
      padding-top: 17rpx;
    }
  }
}

.article {
  margin: 24rpx;

  .cover {
    height: 230rpx;
    border-radius: 16rpx;
    overflow: hidden;
  }

  .article-name {
    padding: 24rpx;
    font-size: 26rpx;
  }
}

.overflow-hidden {
  overflow: hidden;
}
</style>
