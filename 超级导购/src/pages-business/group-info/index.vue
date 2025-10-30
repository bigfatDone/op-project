<template>
  <view class="pages-business__group-info">
    <sl-navbar :showSearchBtn="false"></sl-navbar>
    <sl-search bgColor="#f5f5f5" :showAction="false" @onSearch="onSearch()" :clearabled="true" v-model="searchKeyword">
      <template #right>
        <view class="search-btn" @click="onSearch()">搜索</view>
      </template>
    </sl-search>
    <view class="tabs-box">
      <view class="tabs">
        <view
          class="tabs-item"
          :class="{ 'tabs-item-click': currentTabIndex === index }"
          v-for="(item, index) in tabsList"
          :key="index"
          @click="tabsClick(index)"
        >
          {{ item.name }}
          <text class="badge" v-if="item.badge">{{ item.badge }}</text>
        </view>
      </view>
      <view class="screen-icon" @click="handleScreen">
        <sl-icon name="zixunshaixuan" size="18"></sl-icon>
      </view>
    </view>
    <view v-if="tabsList.length" class="content-list" id="content" :style="{ height: `calc(100vh - ${scrollTop})` }">
      <MomentMaterials
        :ref="'component' + currentTabIndex"
        :catalog="tabsList[currentTabIndex]"
        :scrollTop="scrollTop"
        :ucMpCodeUrl="ucMpCodeUrl"
        :iHomeMpCodeUrl="iHomeMpCodeUrl"
        :articleId="articleId"
        v-if="currentTabIndex === 0"
      />
      <GroupEvent
        :ref="'component' + currentTabIndex"
        :catalog="tabsList[currentTabIndex]"
        :scrollTop="scrollTop"
        :articleId="articleId"
        @handleClick="handleClick"
        v-if="currentTabIndex === 1"
      />
      <GroupEvent
        :ref="'component' + currentTabIndex"
        :catalog="tabsList[currentTabIndex]"
        :scrollTop="scrollTop"
        :articleId="articleId"
        @handleClick="handleClick"
        v-if="currentTabIndex === 2"
      />
    </view>
    <u-transition :show="showScreen" mode="fade-top">
      <view :style="screenMaskStyle" class="screen-popup">
        <view :style="screenPopupStyle">
          <view v-if="currentTabIndex">
            <view class="screen-popup-tags">
              <view class="tag-category">品牌</view>
              <view class="tag-list">
                <view v-for="(item, index) in divisionList" :key="index" class="tags-box">
                  <view class="tag" :class="{ active: item.id === divisionIdActive }" @click="handleSelectDivision(item)">
                    {{ item.name }}
                  </view>
                </view>
              </view>
            </view>
            <view class="screen-popup-tags" v-if="categoryList.length">
              <view class="tag-category">品类</view>
              <view class="tag-list">
                <view v-for="(item, index) in categoryList" :key="index" class="tags-box">
                  <view class="tag" :class="{ active: item.id === categoryIdActive }" @click="handleSelectCategory(item)">
                    {{ item.name }}
                  </view>
                </view>
              </view>
            </view>
          </view>
          <template v-else>
            <view class="screen-popup-tags" v-for="(item, index) in tagList" :key="index">
              <view class="tag-category">{{ item.name }}</view>
              <view class="tag-list">
                <view v-for="(items, indexs) in item.tagValueList" :key="indexs" class="tags-box">
                  <view
                    class="tag"
                    :class="{ active: (!items.code && !tagListSelected[index].length) || tagListSelected[index].includes(items.code) }"
                    @click="handleSelectTag(index, items)"
                  >
                    {{ items.name }}
                  </view>
                </view>
              </view>
            </view>
            <view class="screen-popup-tags">
              <view class="tag-category">品牌</view>
              <view class="tag-list">
                <view v-for="(item, index) in friendsBrandList" :key="index" class="tags-box">
                  <view class="tag" :class="{ active: friendsBrandActive === item.dictValue }" @click="handleFriendsSelectBrand(item)">
                    {{ item.dictLabel }}
                  </view>
                </view>
              </view>
            </view>
            <view class="screen-popup-tags" v-if="friendsCategoryList.length">
              <view class="tag-category">品类</view>
              <view class="tag-list">
                <view v-for="(item, index) in friendsCategoryList" :key="index" class="tags-box">
                  <view
                    class="tag"
                    :class="{ active: friendsCategoryActive === item.dictValue }"
                    @click="handleFriendsSelectCategory(item)"
                  >
                    {{ item.dictLabel }}
                  </view>
                </view>
              </view>
            </view>
          </template>
          <view class="screen-popup-btn">
            <view class="reset" @click="resetParams">重置</view>
            <view class="confirm" @click="onConfirm">确定</view>
          </view>
        </view>
      </view>
    </u-transition>
  </view>
</template>

<script>
import { deepClone, handlePath, objectToStyle, getQrCodeCreate } from '@/utils/tools'
import { mapActions, mapGetters } from 'vuex'
import env from '@/utils/env'

import MomentMaterials from '@/pages-business/group-info/components/moment-materials'
import GroupEvent from '@/pages-business/group-info/components/group-event'
export default {
  components: { MomentMaterials, GroupEvent },
  data() {
    return {
      loading: '',
      catalogIdObj: {
        PRO: '883329112344928256',
        UAT: '883314389439651840'
      },
      searchKeyword: '',
      showScreen: false,
      disabledScroll: false,
      scrollTop: '',
      permissionList: [],
      total: 0,
      dataList: [],
      currentTabIndex: 0,
      tagList: [],
      tagListSelected: [],
      tabsList: [],
      divisionIdActive: '',
      catalogList: [], // 集团资讯的目录列表，用于匹配图片
      catalogIdList: [], // 目录id列表，用于集团列表查询
      // 消费者小程序码
      ucMpCodeUrl: '',
      // iHome小程序码
      iHomeMpCodeUrl: '',
      articleId: '',
      categoryList: [],
      categoryIdActive: '',
      friendsBrandList: [],
      friendsCategoryList: [],
      friendsBrandActive: '',
      friendsCategoryActive: ''
    }
  },
  computed: {
    ...mapGetters(['userInfo']),
    screenMaskStyle() {
      return objectToStyle({
        width: '100%',
        height: '100%',
        background: 'rgba(0, 0, 0, 0.5)',
        position: 'fixed',
        top: this.scrollTop,
        left: 0
      })
    },
    screenPopupStyle() {
      return objectToStyle({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        background: '#fff',
        borderRadius: '0 0 16rpx 16rpx'
      })
    },
    divisionList() {
      let divisionList = []
      if (this.permissionList && this.permissionList.length) {
        divisionList = [{ name: '全部', id: '' }, ...this.permissionList[this.currentTabIndex]['children']]
      }
      return divisionList
    }
  },
  methods: {
    ...mapActions(['selectDictMapByCon', 'getListMenuByAccount']),
    handlePath,
    onSearch() {
      let params = {}
      if (this.currentTabIndex) {
        params = {
          searchKeyword: this.searchKeyword
        }
      } else {
        params = {
          wechatContent: this.searchKeyword
        }
      }
      this.$refs['component' + this.currentTabIndex].initData(params)
    },
    // 重置参数
    resetParams() {
      this.tagListSelected = this.tagList.map((item) => {
        return []
      })
      this.categoryList = []
      this.divisionIdActive = ''
      this.categoryIdActive = ''
      this.friendsBrandActive = ''
      this.friendsCategoryActive = ''
    },
    onConfirm() {
      this.changeScrollStatus(false)
      if (this.currentTabIndex) {
        const reqParam = {}
        if (this.catalogIdList.length > 1) {
          reqParam.catalogIdList = this.catalogIdList
        } else {
          reqParam.catalogId = this.catalogIdList.length ? this.catalogIdList.join(',') : this.tabsList[this.currentTabIndex]['catalogId']
        }
        this.$refs['component' + this.currentTabIndex].initData(reqParam)
      } else {
        const params = {
          tagList: '',
          labelList: []
        }
        // 写死下标0为类别,方便后续可能会添加其他标签选择
        this.tagListSelected.forEach((item, index) => {
          if (item.length && !index) {
            params.tagList = item.join(',')
          }
        })
        if (this.friendsBrandActive) {
          params.labelList.push(this.friendsBrandActive)
        }
        if (this.friendsCategoryActive) {
          params.labelList.push(this.friendsCategoryActive)
        }
        params.searchKeyword = this.searchKeyword
        this.$refs['component' + this.currentTabIndex].initData(params)
      }
      this.showScreen = false
    },
    changeScrollStatus(status) {
      this.disabledScroll = status
      wx.setPageStyle({
        style: {
          overflow: status ? 'hidden' : 'unset'
        }
      })
    },
    tabsClick(e) {
      this.searchKeyword = ''
      this.articleId = ''
      this.resetParams()
      this.currentTabIndex = e
      this.$nextTick(() => {
        this.$refs['component' + this.currentTabIndex] && this.$refs['component' + this.currentTabIndex].initData()
      })
    },
    handleScreen() {
      this.showScreen = !this.showScreen
      this.changeScrollStatus(true)
    },
    async handleSelectCategory(item) {
      this.categoryIdActive = item.id
      await this.getCatalogIdList(item)
    },
    async handleSelectDivision(item) {
      this.categoryIdActive = ''
      if (this.divisionIdActive === item.id) {
        this.divisionIdActive = ''
        this.categoryList = []
        this.catalogIdList = []
        this.categoryIdActive = ''
      } else {
        this.divisionIdActive = item.id
        this.categoryList = item.children || []
      }
      await this.getCatalogIdList(item)
    },
    handleSelectTag(index, item) {
      const tagListSelected = deepClone(this.tagListSelected)
      if (!item.code) {
        tagListSelected[index] = []
      } else if (tagListSelected[index].includes(item.code)) {
        tagListSelected[index] = tagListSelected[index].filter((tag) => {
          return tag !== item.code
        })
      } else {
        tagListSelected[index].push(item.code)
      }
      this.$set(this, 'tagListSelected', tagListSelected)
    },
    handleFriendsSelectBrand(item) {
      if (item.dictValue === this.friendsBrandActive) {
        this.friendsBrandActive = ''
        this.friendsCategoryActive = ''
        this.friendsCategoryList = []
        return
      }
      this.friendsBrandActive = item.dictValue
      this.friendsCategoryActive = ''
      this.friendsCategoryList = item.children
    },
    handleFriendsSelectCategory(item) {
      if (item.dictValue === this.friendsCategoryActive) {
        this.friendsCategoryActive = ''
      } else {
        this.friendsCategoryActive = item.dictValue
      }
    },
    async getCatalogIdList(item) {
      if (item.id) {
        try {
          const { status, data, message } = await this.$http('business/selectCatalogMenu', {
            menuIdList: [item.id]
          })
          if (!status) {
            this.loading = 'error'
            this.$Toast(message || '目录获取失败')
            return
          }
          if (data && data.length && data[0]['catalogIdList']) {
            this.catalogIdList = data[0]['catalogIdList']
          }
        } catch (error) {
          throw new Error(error)
        }
      } else {
        this.catalogIdList = []
      }
    },
    // 获取uc菜单关联的目录id
    async getCatalogMenu(ids) {
      try {
        const { status, data, message } = await this.$http('business/selectCatalogMenu', {
          menuIdList: ids
        })
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '目录获取失败')
          return
        }
        if (data && data.length) {
          // 匹配目录id
          const tabsList = this.permissionList.map((item) => {
            data.forEach((ca) => {
              if (item.id === ca.menuId && ca.catalogIdList && ca.catalogIdList.length) {
                item.catalogId = ca.catalogIdList[0] || ''
              }
            })
            return item
          })
          // 根据目录id匹配图片
          tabsList.forEach((item) => {
            this.catalogList.forEach((items) => {
              if (item.catalogId === items.id) {
                item.picture = items.picture
              }
            })
          })
          this.tabsList = tabsList
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    async getTagList() {
      try {
        const { status, data, message } = await this.$http('business/selectTagListByCodes', {
          codes: ['jituanzixun-liebie']
        })
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '目录获取失败')
          return
        }
        this.tagList =
          data.map((item) => {
            this.tagListSelected.push([])
            item.tagValueList.unshift({
              name: '全部',
              code: ''
            })
            return item
          }) || []
      } catch (error) {
        throw new Error(error)
      }
    },
    async getDictHierarchyTreeListByBrandAndCategory() {
      try {
        const { status, data, message } = await this.$http('common/getDictHierarchyTreeListByBrandAndCategory', {})
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '品牌品类获取失败')
          return
        }
        this.friendsBrandList = data
        await this.getBusinessLabel()
      } catch (error) {
        throw new Error(error)
      }
    },
    async getNewArticleCount() {
      try {
        const { status, data, message } = await this.$http('business/selectNewArticleCount', {
          catalogId: this.catalogIdObj[env.nodeEnvType]
        })
        if (!status) {
          this.loading = 'error'
          this.$Toast(message || '目录获取失败')
          return
        }
        if (data.countMap) {
          const countMap = data.countMap
          this.tabsList = this.tabsList.map((item) => {
            item.badge = countMap[item.catalogId] || 0
            return item
          })
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    async getUcPermissions() {
      const menuDataList = await this.getListMenuByAccount({
        menuPermission: 'sale-tool-frontend/group-info',
        treeFlag: true,
        filterRangeFlag: true
      })
      if (menuDataList && menuDataList.length && menuDataList[0]['children']) {
        this.permissionList = menuDataList[0].children
        const ucIds = this.permissionList.map((item) => {
          return item.id
        })
        await this.getCatalogMenu(ucIds)
      }
    },
    async getCatalogList() {
      try {
        const { status, data, message } = await this.$http('business/getTreeByRootId', {
          id: this.catalogIdObj[env.nodeEnvType]
        })
        if (!status) {
          this.$Toast(message || '目录获取失败')
          return
        }
        this.catalogList = data?.children || []
      } catch (error) {
        throw new Error(error)
      }
    },
    // 上报浏览行为
    async saveBehavior(businessid) {
      try {
        const { status, message } = await this.$http('business/saveBehavior', {
          businessType: 'cms_article',
          businessid: businessid,
          actionType: 'view',
          appType: 'C',
          appCode: env.appCode,
          subAppCode: env.subAppCode
        })
        if (!status) {
          this.$Toast(message)
          return
        }
      } catch (error) {
        throw new Error(error)
      }
    },
    handleClick(item) {
      this.saveBehavior(item.id)
    },
    // 初始化个人中心名片跳转的二维码
    async initUcMpCodeUrl() {
      const qrcodeRes = await getQrCodeCreate({})
      if (qrcodeRes.qrcodeUrl) {
        this.ucMpCodeUrl = qrcodeRes.qrcodeUrl
      }
    },
    // 初始化IHome名片跳转的二维码
    async initIHomeCodeUrl() {
      const qrcodeRes = await getQrCodeCreate({
        isOboli: 'yes'
      })
      if (qrcodeRes.qrcodeUrl) {
        this.iHomeMpCodeUrl = qrcodeRes.qrcodeUrl
      }
    },
    async getBusinessLabel() {
      const { status, data } = await this.$http('business/selectLabelGroupInfo', {
        groupCode: 'Group_Information',
        typeCode: 'brand'
      })
      if (!status) {
        this.friendsBrandList = []
        return
      }
      const list = data?.labelList.map((item) => item.labelCode) || []
      this.friendsBrandList = this.friendsBrandList.filter((brand) => list.includes(brand.dictValue))
    }
  },
  // 下拉刷新
  async onPullDownRefresh() {
    if (this.disabledScroll) {
      return
    }
    uni.showLoading({ title: 'loading...' })
    // 获取数据
    this.$refs['component' + this.currentTabIndex].initData()
    uni.stopPullDownRefresh()
    uni.hideLoading()
  },
  async onLoad(query) {
    this.articleId = query?.articleId
    this.initUcMpCodeUrl()
    this.initIHomeCodeUrl()
    await this.getCatalogList()
    await this.getUcPermissions()
    await this.getNewArticleCount()
    await this.getDictHierarchyTreeListByBrandAndCategory()
    await this.getTagList()
    // this.requestSubscribeMessage()
    const content = await this.$u.getRect('#content')
    this.scrollTop = content.top + 'px'
    if (query?.catalogId) {
      this.tabsList.forEach((item, index) => {
        if (item.catalogId === query.catalogId) {
          this.currentTabIndex = index
        }
      })
    }
    this.$nextTick(() => {
      this.$refs['component' + this.currentTabIndex] && this.$refs['component' + this.currentTabIndex].initData()
    })
  },
  onUnload() {}
}
</script>
<style>
page {
  background-color: #fff;
}
</style>
<style lang="scss" scoped>
.pages-business__group-info {
  .search-btn {
    line-height: 1;
    padding: 20rpx 30rpx;
    background: linear-gradient(90deg, #6c95ff 0%, #4378ff 100%);
    border-radius: 999rpx;
    border: 4rpx solid #c4d5ff;
    font-size: 28rpx;
    font-weight: 400;
    color: #ffffff;
    text-align: center;
  }
  .tabs-box {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .tabs {
      height: 84rpx;
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-around;
      .tabs-item {
        height: 80rpx;
        display: flex;
        align-items: center;
        font-size: 34rpx;
        font-weight: 500;
        border-bottom: 4rpx solid #f5f5f5;
        position: relative;
      }
      .badge {
        position: absolute;
        top: 2rpx;
        right: -28rpx;
        display: inline-block;
        background: red;
        color: #fff;
        font-size: 20rpx;
        width: 32rpx;
        text-align: center;
        height: 32rpx;
        line-height: 32rpx;
        border-radius: 32rpx;
      }
      .tabs-item-click {
        border-bottom: 4rpx solid #4378ff;
        color: #4378ff;
      }
    }
    .screen-icon {
      margin: 0 28rpx;
    }
  }
  .content-list {
    width: 100%;
    background: #fff;
  }
  .screen-popup {
    z-index: 1000;
    .screen-popup-tags {
      display: flex;
      margin-top: 24rpx;
      .tag-category {
        width: 150rpx;
        text-align: center;
        margin-top: 12rpx;
      }
      .tag-list {
        flex: 1;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        .tags-box {
          // width: 25%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28rpx;
          font-weight: 400;
          margin-bottom: 24rpx;
          .tag {
            // width: 130rpx;
            height: 72rpx;
            line-height: 72rpx;
            padding: 0 24rpx;
            box-sizing: border-box;
            text-align: center;
            background: #f5f5f5;
            border-radius: 8rpx;
            margin-right: 10rpx;
            // text-overflow: ellipsis;
            // overflow: hidden;
            // word-break: break-all;
            // white-space: nowrap;
          }
          .active {
            background: #4378ff;
            color: #ffffff;
          }
        }
      }
    }
    .screen-popup-btn {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 24rpx;
      .reset {
        width: 340rpx;
        height: 90rpx;
        line-height: 90rpx;
        font-size: 36rpx;
        font-weight: 400;
        color: #333;
        text-align: center;
        border: 2rpx solid #e5e5e5;
        border-radius: 8rpx;
      }
      .confirm {
        width: 340rpx;
        height: 90rpx;
        line-height: 90rpx;
        font-size: 36rpx;
        font-weight: 400;
        color: #333;
        text-align: center;
        background: #4378ff;
        color: #fff;
        border-radius: 8rpx;
      }
    }
  }
}
</style>
