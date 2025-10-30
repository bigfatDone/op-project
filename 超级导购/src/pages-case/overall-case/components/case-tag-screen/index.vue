<template>
  <view class="sale-tool-case-filter">
    <u-line color="#ededed" v-if="!isShowMore" />
    <!-- 筛选类型模块，这一块应该也可以删除的，看后面要不要再显示出来 -->
    <view class="case-filter-position" id="caseFilterContent">
      <view
        class="case-filter-content conditions-panel"
        :style="{ height: 'auto' }"
        :class="{ active: isShowMore }"
        id="case-filter-content"
      >
        <!-- 默认胶囊位置是不使用的，(全屏状态下)表示胶囊位置也使用上了，需要将胶囊位置留空。 -->
        <view
          :style="{
            background: '#f5f5f5',
            marginBottom: isShowMore ? '10px' : '0',
            height: isShowMore ? `${tabsBoxHeight + 10}px` : 0
          }"
        ></view>
        <view class="condition op-flex op-flex-xy-center" v-if="brandCategoryCaseTags.length > 1">
          <view class="label">{{ businessType !== 'LOCAL_CASE' ? '品牌' : '分类' }}</view>
          <view class="scroll-view">
            <scroll-view style="width: 100%" :scroll-x="true">
              <view class="list op-flex">
                <view
                  v-for="(bitem, bindex) in brandCategoryCaseTags"
                  class="item"
                  :class="{
                    active:
                      (bitem.brand && !bitem.category && !bitem.marketCode && bitem.brand === brandSelect) ||
                      (!bitem.brand && bitem.category && !bitem.marketCode && bitem.category === categorySelect) ||
                      (bitem.brand &&
                        bitem.category &&
                        !bitem.marketCode &&
                        bitem.brand === brandSelect &&
                        bitem.category === categorySelect) ||
                      (bitem.brand && bitem.marketCode && bitem.brand === brandSelect && bitem.marketCode === marketCode) ||
                      (!bitem.brand && !bitem.category && !bitem.marketCode && !brandSelect && !categorySelect && !marketCode)
                  }"
                  :key="bindex"
                  @click="handSelectBrandCategoryTag(bitem)"
                >
                  {{ bitem.brandCategoryName || bitem.categoryName }}
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
        <view class="condition op-flex op-flex-xy-center" v-if="categoryTags.length > 1">
          <view class="label">品类</view>
          <view class="scroll-view">
            <scroll-view style="width: 100%" :scroll-x="true">
              <view class="list op-flex">
                <view
                  v-for="(bitem, bindex) in categoryTags"
                  class="item"
                  :class="{
                    active:
                      (bitem.marketCode && !bitem.brand && bitem.marketCode === marketCode) ||
                      (!bitem.marketCode && bitem.brand && bitem.brand === brandSelect) ||
                      (bitem.marketCode && bitem.brand && bitem.marketCode === marketCode && bitem.brand === brandSelect) ||
                      (!bitem.brand && !bitem.marketCode && !marketCode)
                  }"
                  :key="bindex"
                  @click="handSelectCategoryTag(bitem)"
                >
                  {{ bitem.brandCategoryName || bitem.categoryName }}
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
        <!-- <template v-for="(item, index) in listSlice(filter2, isShowMore ? 0 : 3)">
          <view class="condition op-flex op-flex-xy-center op-flex" :key="index" v-if="item.tags && item.tags.length">
            <view class="label">{{ item.name }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view class="item" :class="{ active: isSelectAll(item) }" @click="handSelectTag(item, 'ALL')">全部</view>
                  <view
                    v-for="(citem2, cindex2) in item.tags"
                    :key="cindex2"
                    class="item"
                    :class="{ active: (filter2Data[item.code] || []).includes(citem2.code) }"
                    @click="handSelectTag(citem2)"
                  >
                    {{ citem2.name }}
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </template> -->
      </view>
    </view>
    <!-- 更多选项弹窗 -->
    <u-transition :show="isShowMore" mode="slide-up" :customStyle="transtionStyle" duration="100">
      <view class="tags-popup">
        <view class="tags-popup-close" @click="handleCloseMore" :style="closeStyle">
          <view class="popup-close">
            <u-icon name="close" size="25" color="#fff"></u-icon>
          </view>
        </view>
        <view class="tags-popup-category" v-if="businessType !== 'LOCAL_CASE'">
          <view class="tags-popup-category-list" v-if="brandCategoryCaseTags.length > 1">
            <u-tabs
              :current="tabCurrent"
              :list="brandCategoryCaseTags"
              :itemStyle="{ height: '44px', padding: '0 40rpx', fontSize: '34rpx', fontWeight: '500' }"
              :activeStyle="{ color: '#1677ff' }"
              lineColor="#1677ff"
              lineWidth="68rpx"
              @click="handSelectBrandCategoryTag"
            ></u-tabs>
          </view>
        </view>
        <scroll-view class="tags-popup-scroll" scroll-y :style="scrollStyle">
          <view class="tags-popup-scroll-item" v-if="categoryTags && categoryTags.length > 1">
            <view class="tag-title">品类</view>
            <view class="tag-list" style="padding: 12rpx">
              <view
                v-for="(bitem, bindex) in categoryTags"
                :key="bindex"
                class="tag-btn op-nowrap"
                :class="{
                  active:
                    (bitem.marketCode && !bitem.brand && bitem.marketCode === marketCode) ||
                    (!bitem.marketCode && bitem.brand && bitem.brand === brandSelect) ||
                    (bitem.marketCode && bitem.brand && bitem.marketCode === marketCode && bitem.brand === brandSelect) ||
                    (!bitem.brand && !bitem.marketCode && !marketCode)
                }"
                @click="handSelectCategoryTag(bitem)"
              >
                {{ bitem.brandCategoryName || bitem.categoryName }}
              </view>
            </view>
          </view>
          <view class="tags-popup-scroll-item" v-if="businessType === 'LOCAL_CASE'">
            <view class="tag-title">分类</view>
            <view class="tag-list" style="padding: 12rpx">
              <view
                v-for="(bitem, bindex) in brandCategoryCaseTags"
                :key="bindex"
                class="tag-btn op-nowrap"
                :class="{
                  active:
                    (bitem.brand && bitem.category && bitem.brand === brandSelect && bitem.category === categorySelect) ||
                    (bitem.marketCode === marketCode && bitem.brand === brandSelect) ||
                    (!bitem.brand && !bitem.category && !bitem.marketCode && !brandSelect && !categorySelect && !marketCode)
                }"
                @click="handSelectBrandCategoryTag(bitem)"
              >
                {{ bitem.brandCategoryName || bitem.categoryName }}
              </view>
            </view>
          </view>
          <u-collapse ref="collapse" :border="false" :value="collapseValue" v-if="filter2.length">
            <template v-for="(item, index) in filter2">
              <u-collapse-item :border="false" :key="index" :title="item.name" :name="item.code">
                <view class="tags-popup-scroll-item">
                  <view class="tag-list">
                    <view class="tag-btn" :class="{ active: isSelectAll(item) }" @click="handSelectTag(item, 'ALL')">全部</view>
                    <view
                      class="tag-btn op-nowrap"
                      v-for="(citem, cindex) in item.tags"
                      :class="{ active: (filter2Data[item.code] || []).includes(citem.code) }"
                      :key="cindex"
                      @click="handleFilter2(citem)"
                    >
                      {{ citem.name }}
                    </view>
                  </view>
                </view>
              </u-collapse-item>
            </template>
          </u-collapse>
          <!-- <view v-for="(item, index) in filter2" :key="index" class="tags-popup-scroll-item">
            <view class="tag-title">{{ item.name }}</view>
            <view class="tag-list">
              <view class="tag-btn" :class="{ active: isSelectAll(item) }" @click="handSelectTag(item, 'ALL')">全部</view>
              <view
                class="tag-btn op-nowrap"
                v-for="(citem, cindex) in item.tags"
                :class="{ active: (filter2Data[item.code] || []).includes(citem.code) }"
                :key="cindex"
                @click="handleFilter2(citem)"
              >
                {{ citem.name }}
              </view>
            </view>
          </view> -->
          <LinkageTag ref="linkageTagRef" :biType="biType" :list="linkageTagList" @update="setLinkageComposes"></LinkageTag>
        </scroll-view>
        <view class="tags-popup-foot">
          <view class="tags-popup-foot-btn reset" @click="handleReset()">重置</view>
          <view class="tags-popup-foot-btn confirm" @click="handleConfirm()">确定</view>
        </view>
      </view>
    </u-transition>
  </view>
</template>

<script>
// const GROUP_CASE_COMPOSE = 'group_case_compose'
import { objectToStyle, btnCollector } from '@/utils/tools'
import LinkageTag from '@/pages-case/components/case-tag-screen/linkage'
export default {
  components: {
    LinkageTag
  },
  props: {
    suspensionControl: {
      type: Object,
      default: () => {
        return {
          show: false,
          style: ''
        }
      }
    },
    height: {
      type: String,
      default: ''
    },
    total: {
      type: Number,
      default: 0
    },
    // 是否显示标签为空的组别
    showEmptyTagsListBrand: {
      type: Boolean,
      default: false
    },
    biType: {
      type: String,
      default: ''
    },
    businessType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      filter1index: 0,
      filter1Data: 'all',
      filter2Data: {},
      filter2: [],
      showRelationTags: false,
      relationTags: [],
      composes: [],
      linkageComposes: [],
      linkageTagList: [],
      // 是否展示更多
      isShowMore: false,
      brandSelect: null,
      categorySelect: null,
      marketCode: '',
      brandCategoryCaseTags: [],
      categoryTags: [],
      tagList: [],
      biTypeStop: false,
      tabCurrent: null,
      menuButtonObject: null
    }
  },
  computed: {
    transtionStyle() {
      return objectToStyle({
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 10002,
        width: '100%',
        height: '100%'
      })
    },
    menuButtonObjectTop() {
      return this?.menuButtonObject?.top || 0
    },
    menuButtonObjectHeight() {
      return this?.menuButtonObject?.height || 0
    },
    scrollStyle() {
      const offsetTop = this.menuButtonObjectTop + this.menuButtonObjectHeight + 10 + 'px'
      return objectToStyle({
        height: this.businessType !== 'LOCAL_CASE' ? `calc(100vh - 120rpx - ${offsetTop} - 44px)` : `calc(100vh - 120rpx - ${offsetTop})`
      })
    },
    closeStyle() {
      const offsetTop = this.menuButtonObjectTop + this.menuButtonObjectHeight + 10 + 'px'
      return objectToStyle({
        padding: `${this.menuButtonObjectTop}px 0 0 10px`,
        height: offsetTop
      })
    },
    showSelected() {
      return (!!this.composes.length || !!this.linkageComposes.length) && !this.isShowMore
    },
    showRelationBox() {
      return this.showRelationTags && !this.isShowMore && this.relationTags.length
    },
    collapseValue() {
      return this.filter2.map((item) => {
        return item.code
      })
    }
  },
  watch: {
    isShowMore: {
      deep: true,
      handler(val) {
        this.$emit('showMoreChange', val)
      }
    }
  },
  methods: {
    biCollectFn() {
      if (this.biType && !this.biTypeStop) {
        btnCollector(`sale-tool-${this.biType}-list-click`)
        this.biTypeStop = true
        setTimeout(() => {
          this.biTypeStop = false
        }, 100)
      }
    },
    // 获取案例库搜索模块标签
    async getCaseTags(data) {
      const isReload = this.brandCategoryCaseTags.length > 0
      try {
        this.tagList = this.$deepClone(data)
        if (this.showEmptyTagsListBrand) {
          this.brandCategoryCaseTags = this.$deepClone(data)
        } else {
          this.brandCategoryCaseTags = (data || []).filter((item) => {
            return !!item.tagTypes.length
          })
        }
        if (!isReload && this.brandCategoryCaseTags.length > 0) {
          this.brandSelect = this.brandCategoryCaseTags[0]['brand']
          this.categorySelect = this.brandCategoryCaseTags[0]['category']
          this.marketCode = this.brandCategoryCaseTags[0]['marketCode'] || ''

          this.categoryTags = this.brandCategoryCaseTags[0].tagGroupCOS
          if (this.categoryTags.length > 0) {
            this.handSelectCategoryTag(this.categoryTags[0])
          } else {
            this.setCaseTags(this.brandCategoryCaseTags[0]['tagTypes'])
          }
        } else if (isReload) {
          // 重新加载时，不改变外部数据，但需根据新的结构调整显示。
          this.tabCurrent = this.brandCategoryCaseTags.findIndex((item) => {
            return (
              (item.brand && item.category && item.brand === this.brandSelect && item.category === this.categorySelect) ||
              (item.brand && !item.category && item.brand === this.brandSelect) ||
              (item.marketCode && item.marketCode === this.marketCode) ||
              (item.brand && item.marketCode && item.marketCode === this.marketCode && item.brand === this.brandSelect) ||
              (!item.brand && !item.category && !item.marketCode && !this.brandSelect && !this.categorySelect && !this.marketCode)
            )
          })
          this.categoryTags = this.brandCategoryCaseTags[this.tabCurrent]?.tagGroupCOS || []
        }
        if (this.brandCategoryCaseTags.length !== data.length) {
          // 如果全部被过滤掉了，则自动选择第一个品类并且加载一次数据
          this.handSelectBrandCategoryTag(this.brandCategoryCaseTags[0])
        }
      } catch (error) {
        // this.confirmData()
        console.error(error)
      }
    },
    setCaseTags(data) {
      const caseTagsData = (data || []).reduce((prev, next) => {
        this.filter2Data[next.code] = []
        if (next.tags && next.tags.length) {
          prev.push({
            ...next,
            unfoldNum: 30
          })
        }
        return prev
      }, [])
      this.filter2 = caseTagsData
      // this.handleFilter3(this.composes)
      // 因为欧铂丽空间只能单选，切换品牌品类清空已选标签，不再做交集
      Object.keys(this.filter2Data).forEach((key) => {
        this.filter2Data[key] = []
      })
      this.composes = []
    },
    async getHeight() {
      const caseFilterContent = await this.$u.getRect('#caseFilterContent')
      const caseFilterMore = await this.$u.getRect('#caseFilterMore')
      return (caseFilterContent.height || 160) - (caseFilterMore.height || 33)
    },
    // 过滤筛选数据
    async fetchSuggestions(queryString, cb) {
      let self = this
      /* #ifdef MP-WEIXIN */
      self = this.$root
      /* #endif */
      try {
        // 标签数据过滤
        const filterCaseTagsList = (self.caseTagsList || []).reduce((prev, next) => {
          if (next.name.includes(queryString) && prev.length < 6) {
            prev.push({
              ...next,
              type: 'tag'
            })
          }
          return prev
        }, [])
        cb([[], ...filterCaseTagsList])
      } catch (error) {
        console.error('案例名称联动查询', error)
      }
    },
    // 同步延时
    asyncdDelay(ms = 1000) {
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve(ms)
        }, ms)
      })
    },
    handSelectTag(tag, type) {
      console.log(tag, type)
      if (type === 'ALL') {
        this.composes = this.composes.reduce((prev, next) => {
          if (!this.filter2Data[tag.code].includes(next.code)) {
            prev.push(next)
          }
          return prev
        }, [])
        const filter2Data = this.$deepClone(this.filter2Data)
        filter2Data[tag.code] = []
        this.filter2Data = this.$deepClone(filter2Data)
        if (
          ((this.brandSelect === 'brand_oboli' || this.marketCode === 'OB-OBL1') && tag.code === 'kongjian') ||
          ((this.brandSelect === 'brand_oboni' || this.marketCode === 'OP-MM0') && tag.code === 'chanpinfenlei')
        ) {
          this.linkageTagList = []
          this.linkageComposes = []
        }
        if (!this.isShowMore) {
          this.confirmData()
        } else {
          this.confirmData('change')
        }
      } else {
        this.handleFilter2(tag, false, () => {
          this.handleConfirm()
        })
      }
    },
    async getRelationTag(typeCode, code) {
      // this.showRelationTags = true
      try {
        const params = {
          brand: this.brandSelect,
          category: this.categorySelect,
          caseTags: this.composes.map((item) => {
            return {
              typeCode: item.typeCode,
              code: item.code
            }
          })
        }

        const { status, data, message } = await this.$http('case/getRelationTags', params)
        if (!status) {
          this.$Toast(message || '标签获取失败')
          return
        }
        this.relationTags = (data || []).filter((item) => {
          const isset = this.composes.some((citem) => {
            return citem.typeCode === item.typeCode && citem.code === item.code
          })
          return !isset && !!item.name
        })
        this.showRelationTags = true
      } catch (error) {
        console.error(error)
      }
    },
    // 批量设置选中
    handleFilter3(tags) {
      // 先清空已选标签
      Object.keys(this.filter2Data).forEach((key) => {
        this.filter2Data[key] = []
      })
      const filter2Data = this.$deepClone(this.filter2Data)
      tags.forEach((item) => {
        if (!filter2Data[item.typeCode].includes(item.code)) {
          filter2Data[item.typeCode].push(item.code)
        }
      })
      this.composes = tags
      this.$set(this, 'filter2Data', filter2Data)
    },
    // 添加标签到缓存方便几个页面联动
    handleComposeAdd(tag) {
      const isIsset = this.composes.some((item) => {
        if (item.typeCode === tag.typeCode && item.code === tag.code) {
          return true
        }
        return false
      })
      if (!isIsset) {
        this.composes.push(tag)
      }
    },
    // 点击选择搜索标签
    // isSelect 是否强制选择
    // 未展开更多标签时的选中与取消
    handleFilter2(tag, isSelect = false, fn = null) {
      const typeCode = tag.typeCode
      const code = tag.code

      !this.filter2Data[typeCode] && (this.filter2Data[typeCode] = [])
      const indexOf = this.filter2Data[typeCode].indexOf(code)
      const filter2Data = this.$deepClone(this.filter2Data)
      this.$nextTick(() => {
        if (indexOf === -1) {
          if (code === 'all') {
            filter2Data[typeCode] = []
          } else if (
            // 欧铂丽的空间和欧铂尼的产品类型是联动标签
            ((this.brandSelect === 'brand_oboli' || this.marketCode === 'OB-OBL1') && typeCode === 'kongjian') ||
            ((this.brandSelect === 'brand_oboni' || this.marketCode === 'OP-MM0') && typeCode === 'chanpinfenlei')
          ) {
            filter2Data[typeCode] = [code]
            // 匹配composes里的空间，并去掉再添加
            this.composes = this.composes.filter((item) => {
              return item.typeCode !== 'kongjian' && item.typeCode !== 'chanpinfenlei'
            })
            this.linkageComposes = []
            this.handleComposeAdd({
              ...tag
            })
            this.linkageTagList = tag.children
            this.$nextTick(() => {
              this.$refs.linkageTagRef.initCollapse()
            })
          } else {
            filter2Data[typeCode].push(code)
            this.handleComposeAdd({
              ...tag
            })
          }
          // 暂时不做关联标签
          // this.getRelationTag(typeCode, code)
        } else if (!isSelect) {
          // filter2Data[typeCode].splice(indexOf, 1)
          // 在composes中查找对应标签并获取下标后删除
          let deleteIndex = 0
          this.composes.forEach((item, index) => {
            if (item.typeCode === tag.typeCode && item.code === tag.code) {
              deleteIndex = index
            }
          })
          this.handleComposeDelete(deleteIndex, tag, false)
        }
        this.$set(this, 'filter2Data', filter2Data)
        this.$nextTick(function () {
          this.confirmData('change')
        })
      })
      fn && fn()
    },
    handleComposeDelete(index = -1, item, load = false) {
      if (index > -1) {
        const spliceComposes = this.composes.splice(index, 1)
        // 如果选的品类是欧铂丽，才会执行以下删除联动标签逻辑
        if (
          this.brandSelect === 'brand_oboli' ||
          this.brandSelect === 'brand_oboni' ||
          this.marketCode === 'OB-OBL1' ||
          this.marketCode === 'OP-MM0'
        ) {
          const linkageTypeCode =
            spliceComposes &&
            spliceComposes.length &&
            spliceComposes[0].children &&
            spliceComposes[0].children.length &&
            spliceComposes[0].children.map((item) => {
              return item.code
            })
          if (linkageTypeCode && linkageTypeCode.length) {
            this.linkageComposes = this.linkageComposes.filter((item) => {
              return !linkageTypeCode.includes(item.typeCode)
            })
          }
          this.linkageTagList = []
        }
        if (this.filter2Data[item.typeCode]) {
          const indexOf = this.filter2Data[item.typeCode].indexOf(item.code)
          if (indexOf > -1) {
            const filter2Data = this.$deepClone(this.filter2Data)
            filter2Data[item.typeCode].splice(indexOf, 1)
            this.$nextTick(() => {
              this.$set(this, 'filter2Data', filter2Data)
            })
          }
        } else {
          this.confirmData()
        }
      } else if (index) {
        this.showRelationTags = false
        this.composes = []
        this.linkageTagList = []
        this.linkageComposes = []
        this.relationTags = []
        this.handleReset()
      }
      this.$nextTick(() => {
        load && this.handleConfirm()
      })
    },
    /**
     * @description listSlice 数组切割 用于控制不同状态下渲染的数据数量
     * @param list <Array> 数组数据
     * @param conut <Number> 切割数量
     * */
    listSlice(list, conut = 0) {
      if (!conut) {
        conut = list.length
      }
      return list.slice(0, conut)
    },
    // 查看更多搜索
    async handleMore() {
      this.menuButtonObject = wx.getMenuButtonBoundingClientRect()
      this.biCollectFn()
      // 把已选标签传入搜索
      this.isShowMore = true
      this.$nextTick(() => {
        this.tabCurrent = this.brandCategoryCaseTags.findIndex((item) => {
          return (
            (item.brand && item.category && item.brand === this.brandSelect && item.category === this.categorySelect) ||
            (item.brand && !item.category && item.brand === this.brandSelect) ||
            (item.marketCode && item.marketCode === this.marketCode) ||
            (item.brand && item.marketCode && item.marketCode === this.marketCode && item.brand === this.brandSelect) ||
            (!item.brand && !item.category && !item.marketCode && !this.brandSelect && !this.categorySelect && !this.marketCode)
          )
        })
        this.$refs.linkageTagRef && this.$refs.linkageTagRef.setComposes(this.linkageComposes)
        this.$refs.collapse.init()
      })
    },
    handleCloseMore() {
      this.isShowMore = false
    },
    // 清空搜索
    async handleReset(load = true) {
      this.filter1Data = 'all'
      Object.keys(this.filter2Data).forEach((item) => {
        this.filter2Data[item] = []
      })
      this.composes = []
      // this.handleComposeDelete()
      this.isShowMore = false
      await this.asyncdDelay(100)
      load && this.confirmData()
    },
    // 确认搜索
    async handleConfirm() {
      this.isShowMore = false
      await this.asyncdDelay(100)
      this.confirmData()
    },
    confirmData(type = 'confirm') {
      const filter2Data = this.$deepClone(this.filter2Data)
      if (this.brandSelect && this.brandSelect !== 'ALL') {
        filter2Data.brand = [this.brandSelect]
      }
      if (this.categorySelect && this.categorySelect !== 'ALL') {
        filter2Data.category = [this.categorySelect]
      }
      this.linkageComposes &&
        this.linkageComposes.length &&
        this.linkageComposes.forEach((item) => {
          if (!filter2Data[item.typeCode]) {
            filter2Data[item.typeCode] = []
          }
          filter2Data[item.typeCode].push(item.code)
        })
      this.$emit(type, {
        searchType: this.filter1Data,
        caseTags: filter2Data,
        composes: this.composes,
        marketCode: this.marketCode
      })
    },
    // 切换品类的时候切换为当前品牌品类的标签组
    handSelectBrandCategoryTag(item) {
      this.brandSelect = item.brand
      this.categorySelect = item.category
      this.marketCode = item.marketCode || ''
      this.relationTags = []
      this.filter2 = []
      this.filter2Data = []
      this.linkageTagList = []
      this.linkageComposes = []
      this.$refs.linkageTagRef.selectedComposes = []

      this.categoryTags = item.tagGroupCOS
      if (this.categoryTags && this.categoryTags.length > 0) {
        this.handSelectCategoryTag(this.categoryTags[0])
      } else {
        this.setCaseTags(item.tagTypes)
        uni.$emit('singleTagsetTagList', item.tagTypes)
        if (this.isShowMore) {
          this.confirmData('change')
        } else {
          this.confirmData()
        }
        this.$nextTick(() => {
          this.$refs.collapse.init()
        })
      }
    },
    // 切换品类的时候切换为当前品牌品类的标签组
    handSelectCategoryTag(item) {
      // this.brandSelect = item.brand // 品牌于上一步选中了。
      this.categorySelect = item.category
      this.marketCode = item.marketCode || ''
      this.relationTags = []
      this.filter2 = []
      this.filter2Data = []
      this.linkageTagList = []
      this.linkageComposes = []
      this.$refs.linkageTagRef && (this.$refs.linkageTagRef.selectedComposes = [])
      this.setCaseTags(item.tagTypes)

      uni.$emit('singleTagsetTagList', item.tagTypes)
      if (this.isShowMore) {
        this.confirmData('change')
      } else {
        this.confirmData()
      }
      this.$nextTick(() => {
        this.$refs.collapse.init()
      })
    },
    isSelectAll(item) {
      return !(this.filter2Data[item.code] && this.filter2Data[item.code].length)
    },
    setLinkageComposes(arr) {
      this.linkageComposes = arr
    },
    handleLinkageComposeDelete(index) {
      this.linkageComposes.splice(index, 1)
      this.handleConfirm()
    }
  }
}
</script>
<style lang="scss">
.conditions-panel {
  .condition {
    height: 80rpx;
    padding: 0 24rpx;
  }
  .label {
    // 18*2+48=36+48=84
    width: 96rpx;
    text-align: center;
    font-size: 24rpx;
    font-weight: 500;
    color: #333;
  }
  .scroll-view {
    width: calc(100% - 96rpx);
  }
  .list {
    padding: 0 12rpx;
  }
  .item {
    padding: 0 24rpx;
    text-align: center;
    height: 58rpx;
    line-height: 58rpx;
    font-size: 24rpx;
    font-weight: 400;
    color: #333;
    white-space: nowrap;
    // margin: 0 12rpx;
    &.active {
      height: 58rpx;
      background: #3278ff;
      color: #fff;
      border-radius: 29rpx;
    }
  }
}
.sale-tool-case-filter {
  box-sizing: border-box;
  background-color: #fff;
  .op-filter1-swiper {
    height: 80rpx;
    line-height: 80rpx;
    background-color: #fff;
    /deep/ .uni-swiper-dot {
      height: 6rpx;
      width: 24rpx;
      border-radius: 6rpx;
      margin-right: 4rpx;
      &-active {
        color: #4378ff;
        background-color: #4378ff;
      }
    }
  }
  .op-filter1 {
    width: 100%;
    position: relative;
    &::before {
      content: '';
      position: absolute;
      right: 0;
      top: 0;
      bottom: 0;
      width: 1rpx;
      box-shadow: 0 5rpx 40rpx 20rpx #fff;
    }
    &-item {
      width: 20%;
      text-align: center;
      &-icon {
        width: 64rpx;
        height: 64rpx;
        background-color: darkkhaki;
        border-radius: 100%;
        margin: auto;
        .iconfont {
          line-height: 64rpx;
          font-size: 45rpx;
          color: #fff;
        }
      }
      &-title {
        color: #333333;
        font-size: 26rpx;
        font-weight: 400;
      }
      &.active {
        animation-fill-mode: forwards;
        .op-filter1-item-title {
          color: #4378ff;
          font-size: 30rpx;
        }
      }
    }
  }
  .case-filter-position {
    position: relative;
    overflow: hidden;
    background-color: #fff;
    z-index: 2;
  }
  .case-filter-content {
    box-sizing: content-box;
    background-color: #ffffff;
    position: relative;
    z-index: 199;
    overflow: hidden;
    box-sizing: border-box;
    &.active {
      overflow-y: scroll;
    }
    &-group {
      display: flex;
      align-items: center;
    }
    &-title {
      padding-left: 42rpx;
      width: 140rpx;
      height: 80rpx;
      line-height: 80rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: #333;
      box-sizing: border-box;
    }
    &-tabs {
      width: calc(100% - 160rpx);
      &-group {
        width: 100%;
      }
      &-item {
        float: left;
        font-size: 24rpx;
        font-weight: 400;
        height: 45rpx;
        width: calc(33.33% - 24rpx);
        background-color: #f1f3f5;
        color: #606266;
        border-radius: 40rpx;
        margin-right: 12rpx;
        margin-bottom: 12rpx;
        padding: 0 6rpx;
        &:nth-child(3n) {
          margin-right: 0;
        }
        &.active {
          background-color: #e9f1fc;
          border-radius: 29rpx;
        }
      }
      &-name {
        width: 100%;
        text-align: center;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      /deep/ .u-tab-item {
        z-index: 10;
      }
    }
  }
  .case-filter-foot {
    background-color: #ffffff;
    text-align: center;
    padding: 0 24rpx;
    &-content {
      padding: 0 10rpx;
      height: 66rpx;
      line-height: 66rpx;
      color: #999;
      font-size: 24rpx;
      font-weight: 400;
      position: relative;
      .case-filter-foot-icon {
        height: 66rpx;
        line-height: 66rpx;
      }
    }
    &-icon {
      margin-left: 10rpx;
      color: #cecece !important;
      font-weight: 300 !important;
    }
    &.active {
      .case-filter-foot-content {
        animation: mymove 0.5s;
        animation-fill-mode: forwards;
        height: 104rpx;
      }
    }
    &-btns {
      padding: 24rpx 0;
      display: flex;
      height: 60rpx;
      line-height: 60rpx;
      align-items: center;
      box-sizing: content-box;
    }
    &-reset {
      flex: 1;
      background-color: #fff;
      border: 1rpx solid #4378ff;
      color: #4378ff;
      border-top-left-radius: 60rpx;
      border-bottom-left-radius: 60rpx;
    }
    &-confirm {
      flex: 1;
      background-color: #4378ff;
      border: 1rpx solid #4378ff;
      color: #fff;
      border-top-right-radius: 60rpx;
      border-bottom-right-radius: 60rpx;
    }
    &-pack-up {
      width: 60rpx;
      height: 60rpx;
      border: 1rpx solid #4378ff;
      color: #4378ff;
      border-radius: 60rpx;
      margin-left: 20rpx;
    }
  }
}
.case-selectbox {
  display: flex;
  align-items: center;
  padding: 0 20rpx 20rpx 42rpx;
  .left {
    padding-top: 16rpx;
    font-size: 24rpx;
    font-weight: 600;
    width: 100rpx;
  }
  .right {
    padding-top: 16rpx;
    width: 60rpx;
    display: flex;
    justify-content: flex-end;
  }
}

.fixed-box {
  box-sizing: border-box;
  padding: 0 10rpx;
  min-height: 66rpx;
  width: 100%;
  background: #fff;
  color: #999;
  font-size: 24rpx;
  font-weight: 400;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 10;
  box-shadow: 0px 10rpx 20rpx -10rpx rgba(0, 0, 0, 0.1);
  .fixed-selected {
    flex: 1;
    display: flex;
    align-items: center;
    white-space: nowrap;
    padding: 10rpx 0;
    .fixed-selected-tag {
      margin-right: 20rpx;
      display: inline-block;
    }
  }
  .icon {
    height: 66rpx;
    line-height: 66rpx;
  }
}
.case-selected {
  flex: 1;
  display: flex;
  align-items: center;
  white-space: nowrap;
  .case-selected-tag {
    margin-right: 10rpx;
    display: inline-block;
    .case-selected-tag-item {
      float: left;
      font-size: 24rpx;
      font-weight: 400;
      border-radius: 40rpx;
      padding: 12rpx 24rpx;
      &:nth-child(3n) {
        margin-right: 0;
      }
      &.active {
        // background-color: #e9f1fc;
        background: #3278ff;
        color: #fff;
        border-radius: 29rpx;
      }
    }
    .case-selected-tag-name {
      width: 100%;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
.relation-box {
  padding: 20rpx;
  border-top: 1rpx solid #eaeaea;
  .relation-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    .title {
      width: 100rpx;
      color: #4378ff;
      font-size: 28rpx;
      font-weight: 400;
    }
    .close {
      width: 60rpx;
      display: flex;
      justify-content: flex-end;
    }
  }
  .relation-tags {
    margin-top: 20rpx;
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    .relation-close {
      position: absolute;
      right: 0;
      top: 0;
    }
    .relation-tag {
      text-align: center;
      margin: 0 10rpx 0 0rpx;
      display: flex;
      align-items: center;
      justify-content: center;
    }
  }
}
@keyframes mymove {
  0% {
    opacity: 0;
  }
  100% {
    opacity: 1;
  }
}
.tags-popup {
  width: 100%;
  height: 100%;
  background: #fff;
  .tags-popup-close {
    width: 100%;
    padding: 0 20rpx;
    box-sizing: border-box;
    background: rgba(0, 0, 0, 0.5);
    .popup-close {
      display: inline-block;
      padding: 10rpx;
      border-radius: 50rpx;
      background: rgba(0, 0, 0, 0.4);
    }
  }
  .tags-popup-category {
    background: rgba(0, 0, 0, 0.5);
    .tags-popup-category-list {
      border-radius: 28rpx 28rpx 0 0;
      overflow: hidden;
      background: #fff;
    }
  }
  .tags-popup-scroll {
    padding: 0 48rpx;
    box-sizing: border-box;
    .tags-popup-scroll-item {
      margin-top: 36rpx;
      .tag-title {
        padding: 12rpx 24rpx;
        font-size: 28rpx;
        font-weight: 500;
      }
      .tag-list {
        width: 100%;
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        box-sizing: border-box;
        .tag-btn {
          box-sizing: border-box;
          padding: 0 10rpx;
          width: 30%;
          margin: 0 1.5% 16rpx 1.5%;
          height: 70rpx;
          line-height: 70rpx;
          text-align: center;
          font-size: 24rpx;
          font-weight: 400;
          color: #666;
          background: #eee;
          border-radius: 38rpx;
        }
        .active {
          // background: #e9f1fc;
          // color: #4378ff;
          background: #3278ff;
          color: #fff;
        }
      }
    }
  }
  .tags-popup-foot {
    height: 120rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    .tags-popup-foot-btn {
      width: 40%;
      height: 80rpx;
      line-height: 80rpx;
      border-radius: 40rpx;
      text-align: center;
      font-size: 32rpx;
      font-weight: 400;
    }
    .reset {
      color: #3278ff;
      background: #d2deff;
      margin-right: 20rpx;
    }
    .confirm {
      background: #3278ff;
      color: #fff;
    }
  }
}
</style>
