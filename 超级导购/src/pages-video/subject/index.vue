<template>
  <view>
    <sl-menu-button-left-area :showBack="true" :roundBack="true" backColor="#fff">
      <view class="video-header">
        <view class="video-category-select" @click="showPicker = true" :style="{ height: menuButton.height + 'px' }">
          <view class="op-m-r-10" style="font-size: 13px">{{ brandCategoryName }}</view>
          <u-icon name="arrow-down" color="#fff" size="16"></u-icon>
        </view>
        <u-search
          placeholder="搜索"
          :height="menuButton.height - 2 + 'px'"
          :animation="true"
          :disabled="true"
          :clearabled="false"
          borderColor="rgba(224,224,224,0.2)"
          bgColor="rgba(0,0,0,0.16)"
          placeholderColor="#fff"
          :inputStyle="{ background: 'none', color: '#fff', fontSize: '13px' }"
          :actionStyle="{ background: '#313e8a', borderRadius: '32rpx', color: '#fff', padding: '8rpx 0' }"
          @search="handleSearch"
          @custom="handleSearch"
          @click="jumpToSearch"
        ></u-search>
      </view>
      <u-picker
        ref="categoryPickerRef"
        :show="showPicker"
        :immediateChange="true"
        :columns="[categoryList, currentCategoryList]"
        :defaultIndex="defaultIndex"
        keyName="name"
        mode="multiSelector"
        @cancel="showPicker = false"
        @confirm="pickerConfirm"
        @change="pickerChange"
      ></u-picker>
    </sl-menu-button-left-area>
    <view :style="{ height: headerBoxHeight + 'px', background: '#1C1C25' }"></view>
    <view class="video-level" v-if="categoryLevelList.length" :style="{ height: videlLevelHeight + 'px' }">
      <scroll-view class="video-category" scroll-x="true">
        <view class="video-category-item" v-for="(item, index) in categoryLevelList" :key="index">
          <view class="category" :class="{ active: item.id === params.categoryId }" @click="selectCategory(item)">{{ item.name }}</view>
        </view>
      </scroll-view>
    </view>
    <sl-b-case-scroll-list
      :loading="loading"
      :dataList="dataList"
      :height="scrollHeight - videlLevelHeight + 'px'"
      bgColor="#1c1c25"
      @scrolltolower="reachBottom"
    ></sl-b-case-scroll-list>
    <FindpageSharePopup :shareData="shareData"></FindpageSharePopup>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import env from '@/utils/env'
import { isJSON } from '@/utils/tools'
import FindpageSharePopup from '@/root-components/findpage-share-popup'
export default {
  components: { FindpageSharePopup },
  data() {
    return {
      loading: 'loadmore',
      total: 0,
      scrollHeight: 'calc(100vh)',
      headerBoxHeight: '176rpx',
      showPicker: false,
      // 胶囊按钮的位置
      menuButton: {
        height: 0,
        width: 0,
        left: 0,
        right: 0,
        top: 0,
        bottom: 0
      },
      defaultIndex: [0, 0],
      categoryList: [], // 1级品类列表
      currentCategoryList: [], // 2级 当前品牌关联品类列表
      categoryLevelList: [], // 头部分类列表
      brandCategoryName: '',
      params: {
        categoryId: '',
        keyWord: '',
        customerId: '',
        orderBy: 'view',
        desc: true,
        pageNo: 1,
        pageSize: 10,
        tags: [{ typeCode: 'media', code: 'video' }]
      },
      dataList: [],
      currentBrand: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    shareData() {
      return {
        fromFindpageToModule: 'video-subject',
        categoryId: this.params.categoryId,
        isOboli: this.isOboli,
        isOboni: this.isOboni
      }
    },
    isOboli() {
      return this.currentBrand === 'brand_oboli' ? 'yes' : ''
    },
    isOboni() {
      return this.currentBrand === 'brand_oboni' ? 'yes' : ''
    },
    videlLevelHeight() {
      return this.categoryLevelList.length ? 50 : 0
    }
  },
  methods: {
    async getScrollHeight() {
      const system = uni.getSystemInfoSync()
      const menuButton = uni.getMenuButtonBoundingClientRect()
      Object.keys(menuButton).forEach((key) => {
        this.menuButton[key] = menuButton[key]
      })
      // 列表高度 = 全屏高度 - 胶囊按钮top+胶囊按钮height+8px
      this.headerBoxHeight = menuButton.top + menuButton.height + 8
      this.scrollHeight = system.windowHeight - this.headerBoxHeight - this.videlLevelHeight
    },
    // 上拉加载
    reachBottom() {
      // 当前列表数量小于总条数才加载
      if (this.dataList.length < this.total) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    pickerConfirm({ value }) {
      // console.log('event value', value)
      this.showPicker = false
      this.params.categoryId = value[1]?.id
      this.setCategoryPath(value)
      this.getDataList()
    },
    pickerChange(value) {
      const { columnIndex, indexs } = value
      const currentIndexs = this.$deepClone(indexs)
      if (columnIndex === 0) {
        currentIndexs[1] = 0
        this.currentCategoryList = this.categoryList[currentIndexs[0]].children
      }
    },

    async getCategoryList() {
      // 获取视频模块品牌结构
      const { status, data, message } = await this.$http(
        'business/selectCatalogTreePerm',
        {
          id: '988785330705104896',
          hostUserId: this.userInfo?.id || ''
        },
        { loading: '正在加载' }
      )
      if (!status) {
        this.$Toast(message || '目录获取失败')
        return
      }
      this.categoryList = data?.children || []
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      const params = this.$deepClone(this.params)
      if (pageNo === 1) {
        this.dataList = []
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('material/materialArticlePage', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.$Toast(message || '数据获取失败')
        return
      }
      this.total = data.total
      const list =
        data.records.map((item) => {
          return { ...item, title: item.name, type: 'VIDEO' }
        }) || []
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)
      this.total = data.total
      this.loading = this.dataList.length < this.total ? 'loadmore' : 'nomore'
    },
    // 设置头部分类
    setSelectCategory(categoryId) {
      // 递归函数，寻找数据
      const getCategoryData = (list = [], path = []) => {
        for (let i = 0; i < list.length; i++) {
          const item = list[i]
          const newPath = [...path, item]
          if (item.id === categoryId) {
            return newPath
          }
          if (item.children && item.children.length) {
            const res = getCategoryData(item.children, newPath)
            if (res) {
              return res
            }
          }
        }
      }
      const path = getCategoryData(this.categoryList)
      // console.log('getCategoryData path', path)
      this.setCategoryPath(path)
    },
    setCategoryPath(path = []) {
      this.brandCategoryName = path[0].name
      try {
        const str = path[0]?.expandInfo || ''
        const expandInfo = isJSON(str) ? JSON.parse(str) : {}
        this.currentBrand = expandInfo.brand || ''
      } catch (error) {
        this.currentBrand = ''
        // console.log('currentBrand error', error)
      }
      // console.log('this.currentBrand', this.currentBrand)
      if (path[1] && path[1]?.name !== '全部') {
        this.brandCategoryName = `${path[0].name}-${this.getCategoryName(path[1].name)}`
      }
      const index1 = this.categoryList.findIndex((item) => item.id === path[0].id)
      this.currentCategoryList = path[0]?.children || []
      const index2 = this.categoryList[index1].children.findIndex((item) => item.id === path[1].id)
      this.defaultIndex = [index1, index2]
      this.$refs.categoryPickerRef.setIndexs(this.defaultIndex)
      this.categoryLevelList = path[1]?.children || []
      if (this.categoryLevelList.length > 0 && this.categoryLevelList[0].name !== '全部') {
        // 添加全部选项，使用上级id作为全部的id
        this.categoryLevelList.unshift({ id: path[1].id, name: '全部' })
      }
    },
    getCategoryName(value) {
      let nameStr = value
      if (nameStr.length > 2) {
        nameStr = nameStr.substring(0, 2)
      }
      return nameStr
    },
    jumpToSearch() {
      this.duration = 0
      this.$jumpTo({ name: 'overall-search', params: { type: 'CMS_VIDEO_RECOMMEND' } })
    },
    selectCategory(item) {
      this.params.categoryId = item.id
      this.getDataList()
    },
    handleSearch(value) {
      this.params.keyWord = value
      this.getDataList()
    }
  },
  async onLoad(query) {
    await this.getScrollHeight()
    // 初始化分类
    await this.getCategoryList()
    // 设置当前品牌品类及子分类
    const categoryId = query?.categoryId
    if (categoryId) {
      this.params.categoryId = categoryId
      this.setSelectCategory(categoryId)
    } else {
      // 初始化第一个品牌-品类-全部
      const first = this.categoryList[0]
      const second = first.children[0]
      this.params.categoryId = second.id
      this.setCategoryPath([first, second])
    }
    await this.getDataList()
    if (query?.videoId) {
      this.$jumpTo({
        name: 'video-list',
        params: {
          from: query?.from === 'findpage' ? 'findpage' : '',
          videoId: query?.videoId,
          categoryId: query?.categoryId
        }
      })
    }
  }
}
</script>
<style>
page {
  background: #1c1c25;
}
</style>
<style lang="scss" scoped>
.video-header {
  padding-left: 24rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  .video-category-select {
    box-sizing: border-box;
    padding: 0 24rpx;
    margin-right: 24rpx;
    height: 100%;
    display: flex;
    align-items: center;
    background: rgba(0, 0, 0, 0.16);
    color: #fff;
    font-size: 28rpx;
    font-weight: 400;
    border-radius: 32rpx;
    border: 1rpx solid rgba(224, 224, 224, 0.2);
  }
}
.video-level {
  display: flex;
  align-items: center;
}
.video-category {
  white-space: nowrap;
  width: 100%;
  padding: 0 20rpx;
  box-sizing: border-box;
  .video-category-item {
    display: inline-block;
    margin-right: 20rpx;
    text-align: center;
    .category {
      display: inline-block;
      font-size: 24rpx;
      padding: 15rpx 32rpx;
      box-sizing: border-box;
      text-align: center;
      color: #fff;
      background: rgba(0, 0, 0, 0.2);
      border-radius: 32rpx;
    }
    .active {
      background: #313e8a;
    }
  }
  .video-category-item:last-child {
    margin-right: 40rpx !important;
  }
}
</style>
