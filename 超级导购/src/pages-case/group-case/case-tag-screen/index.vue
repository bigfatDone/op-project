<template>
  <view class="sale-tool-case-filter" :style="isShowMore ? transtionStyle : ''">
    <view class="case-overlay" :style="{ opacity: overlayOpacity }" v-if="isShowMore"></view>
    <!-- 筛选类型模块 -->
    <view>
      <view class="case-filter-position" id="caseFilterContent">
        <!--标签主模块-->
        <view
          class="case-filter-content conditions-panel"
          :style="{ height: caseHeight }"
          :class="{ active: isShowMore }"
          id="case-filter-content"
        >
          <view class="condition op-flex op-flex-xy-center" v-if="brandCategoryCaseTags.length > 1">
            <view class="label">{{ firstTypeName }}</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view
                    v-for="(bitem, bindex) in brandCategoryCaseTags"
                    class="item"
                    :class="{
                      active:
                        firstTypeName === '品类'
                          ? categorySelect === bitem.category
                          : (bitem.marketCode && !bitem.brand && bitem.marketCode === marketCode) ||
                            (!bitem.marketCode && bitem.brand && bitem.brand === brandSelect) ||
                            (bitem.marketCode && bitem.brand && bitem.marketCode === marketCode && bitem.brand === brandSelect) ||
                            (!bitem.brand && !bitem.marketCode && !brandSelect && !marketCode)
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
          <view v-show="isShowFilter">
            <!-- 【【本地案例】本地案例标签类型增加720全景、视频、效果图筛选】 显示4个 已提醒业务 https://www.tapd.cn/23181131/prong/stories/view/1123181131001139583 -->
            <template v-for="(item, index) in filter2">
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
            </template>
            <view v-show="isShowLinkageTag">
              <template v-for="(item, index) in filter3">
                <view class="condition op-flex op-flex-xy-center op-flex" :key="index" v-if="item.tags && item.tags.length">
                  <view class="label">{{ item.name }}</view>
                  <view class="scroll-view">
                    <scroll-view style="width: 100%" :scroll-x="true">
                      <view class="list op-flex">
                        <view class="item" :class="{ active: isTagSelectAll(item) }" @click="handTagSelectAll(item)">全部</view>
                        <view
                          v-for="(citem2, cindex2) in item.tags"
                          :key="cindex2"
                          class="item"
                          :class="{ active: (filter3Data[item.code] || []).includes(citem2.code) }"
                          @click="handleTagFilter(item, citem2)"
                        >
                          {{ citem2.name }}
                        </view>
                      </view>
                    </scroll-view>
                  </view>
                </view>
              </template>
            </view>
          </view>
          <view class="condition op-flex op-flex-xy-center">
            <view class="label">排序</view>
            <view class="scroll-view">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="list op-flex">
                  <view
                    v-for="(sitem, sindex) in sortTags"
                    class="item"
                    :class="{
                      active: currentSort === sitem.type
                    }"
                    :key="sindex"
                    @click="handSortTag(sitem)"
                  >
                    {{ sitem.name }}
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </view>

        <view class="tags-popup-foot" v-if="isShowMore">
          <view class="tags-popup-foot-btn reset" @click="handleReset()">重置</view>
          <view class="tags-popup-foot-btn confirm" @click="handleConfirm()">确定</view>
        </view>
        <!-- 底部控制模块 -->
        <view class="case-filter-foot" v-else>
          <view class="case-filter-foot-content op-flex-xy-center" id="caseFilterMore">
            <view style="display: flex; align-items: center">
              找到
              <span style="color: #e1c48d; margin: 0 10rpx">{{ total }}</span>
              <span style="margin-right: 10rpx">个结果</span>
              <u-tag v-if="showSelectCount" :text="`已选 ${selectCount}`" size="mini" />
            </view>
            <view @click="handleMore">
              <u-icon
                class="case-filter-foot-icon"
                :label="`更多标签`"
                labelPos="left"
                labelSize="24rpx"
                labelColor="#999999"
                name="arrow-down"
                color="#999999"
                size="12"
              ></u-icon>
            </view>
          </view>
        </view>

        <view class="tags-popup-close" @click="handleCloseMore" v-if="isShowMore">
          <view class="popup-close">
            <u-icon name="close" size="22" color="#fff"></u-icon>
          </view>
        </view>
      </view>
    </view>

    <!-- 悬浮模块 -->
    <view class="fixed-box op-flex-xy-center" :style="suspensionControl.style" v-if="!isShowMore && suspensionControl.show">
      <scroll-view scroll-x="true" class="fixed-selected" :style="{ width: 'calc(100% - 160rpx)' }" v-if="composes.length">
        <view v-for="(item, index) in composes" :key="index" class="fixed-selected-tag">
          <u-tag
            :text="item.name"
            size="mini"
            plain
            closable
            @click="handleComposeDelete(index, item)"
            @close="handleComposeDelete(index, item)"
          ></u-tag>
        </view>
      </scroll-view>
      <view v-if="showSelectCount" class="case-filter-foot-bar">
        <u-tag :text="`已选 ${selectCount}`" size="mini" />
        <u-icon
          class="icon"
          :label="`更多标签`"
          labelPos="left"
          labelSize="24rpx"
          labelColor="#999999"
          name="arrow-down"
          color="#999999"
          size="12"
          @click="handleMore"
        ></u-icon>
      </view>
      <u-icon
        v-else
        class="icon"
        :label="`更多标签`"
        labelPos="left"
        labelSize="24rpx"
        labelColor="#999999"
        name="arrow-down"
        color="#999999"
        size="12"
        @click="handleMore"
      ></u-icon>
    </view>
  </view>
</template>

<script>
import { objectToStyle, btnCollector } from '@/utils/tools'
const lastMap = {
  sort: 'currentSort',
  brand: 'brandSelect',
  category: 'categorySelect',
  marketCode: 'marketCode'
}
export default {
  components: {},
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
    // 初始化后主动选中的品牌
    currentBrand: {
      type: String,
      default: ''
    },
    height: {
      type: String,
      default: '100vh'
    },
    navBoxHeight: {
      type: String,
      default: '128rpx'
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
    total: {
      type: Number,
      default: 0
    },
    showSelectCount: {
      type: Boolean,
      default: false
    },
    selectCount: {
      type: Number,
      default: 0
    }
  },
  data() {
    return {
      businessType: '',
      filter2Data: {},
      filter3Data: {},
      filter2: [],
      filter3: [],
      showRelationTags: false,
      relationTags: [],
      composes: [],
      linkageComposes: [],
      linkageTagList: [],
      // 是否展示更多
      isShowMore: false,
      isShowLinkageTag: false,
      overlayOpacity: 0,
      brandSelect: null,
      categorySelect: null,
      marketCode: '',
      brandCategoryCaseTags: [],
      categoryTags: [],
      biTypeStop: false,
      lastFilterData: {},
      currentSort: '',
      selectedTag: {},
      selectedComposes: [],
      lastSelect: {
        sort: 'createTime',
        brand: '',
        category: '',
        marketCode: ''
      },
      sortTags: [
        {
          name: '综合',
          type: ''
        },
        {
          name: '最新',
          type: 'createTime'
        },
        {
          name: '最热',
          type: 'hot'
        }
      ]
    }
  },
  computed: {
    isShowFilter() {
      return !(this.brandSelect === 'brand_oppein' && !this.categorySelect && !this.marketCode)
    },
    caseHeight() {
      return this.isShowMore || !this.brandCategoryCaseTags.length ? 'auto' : '160rpx'
    },
    transtionStyle() {
      return objectToStyle({
        position: 'fixed',
        top: this.navBoxHeight,
        left: 0,
        zIndex: 10,
        width: '100%'
      })
    },
    showRelationBox() {
      return this.showRelationTags && !this.isShowMore && this.relationTags.length
    },
    categoryIsShow() {
      return this.businessType !== 'LOCAL_CASE'
    },
    firstTypeName() {
      return ['LOCAL_CASE'].includes(this.businessType) ? '品类' : '品牌'
    }
  },
  watch: {
    isShowMore: {
      deep: true,
      handler(val) {
        this.$emit('showMoreChange', val)
        setTimeout(() => {
          this.overlayOpacity = val ? '0.5' : '0'
        }, 100)
      }
    }
  },
  methods: {
    setBusinessType(businessType) {
      this.businessType = businessType
    },
    biCollectFn() {
      if (this.biType && !this.biTypeStop) {
        btnCollector(`sale-tool-${this.biType}-list-click`)
        this.biTypeStop = true
        setTimeout(() => {
          this.biTypeStop = false
        }, 100)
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
      // 因为欧铂丽空间只能单选，切换品牌品类清空已选标签，不再做交集
      Object.keys(this.filter2Data).forEach((key) => {
        this.filter2Data[key] = []
      })
      this.composes = []
    },
    setChildrenCaseTags(data) {
      const caseTagsData = (data || []).reduce((prev, next) => {
        this.filter3Data[next.code] = []
        if (next.tags && next.tags.length) {
          prev.push({
            ...next,
            unfoldNum: 30
          })
        }
        return prev
      }, [])
      this.isShowLinkageTag = true
      this.filter3 = caseTagsData
      // 因为欧铂丽空间只能单选，切换品牌品类清空已选标签，不再做交集
      Object.keys(this.filter3Data).forEach((key) => {
        this.filter3Data[key] = []
      })
      this.composes = []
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
          this.filter3 = []
          this.filter3Data = []
          this.linkageComposes = []
          this.isShowLinkageTag = false
        }
        if (!this.isShowMore) {
          this.confirmData()
        }
      } else {
        this.handleFilter2(tag, false, () => {
          !this.isShowMore && this.handleConfirm()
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
    handSortTag(item) {
      this.currentSort = item.type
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
            this.setChildrenCaseTags(tag.children)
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
      })
      fn && fn()
    },
    handleTagFilter(top, tag) {
      const typeCode = top.code
      const code = tag.code
      tag.typeCode = top.code
      !this.filter3Data[typeCode] && (this.filter3Data[typeCode] = [])
      const indexOf = this.filter3Data[typeCode].indexOf(code)
      const filter3Data = this.$deepClone(this.filter3Data)
      this.$nextTick(() => {
        if (indexOf === -1) {
          filter3Data[typeCode].push(code)
          this.selectedComposes.push({
            code: code,
            name: tag.name,
            typeCode: top.code,
            typeName: top.name
          })
          this.filter3Data = filter3Data
          this.setLinkageComposes()
        } else {
          let deleteIndex = 0
          this.selectedComposes.forEach((item, index) => {
            if (item.typeCode === top.code && item.code === tag.code) {
              deleteIndex = index
            }
          })
          this.handleselectedTagDelete(deleteIndex, tag)
        }
      })
    },
    handleselectedTagDelete(index = -1, item) {
      this.selectedComposes.splice(index, 1)
      const indexOf = this.filter3Data[item.typeCode].indexOf(item.code)
      if (indexOf > -1) {
        const filter3Data = this.$deepClone(this.filter3Data)
        filter3Data[item.typeCode].splice(indexOf, 1)
        this.$nextTick(() => {
          this.filter3Data = filter3Data
        })
      }
      this.setLinkageComposes()
    },
    handTagSelectAll(tag) {
      this.selectedComposes = this.selectedComposes.reduce((prev, next) => {
        if (!this.filter3Data[tag.code].includes(next.code)) {
          prev.push(next)
        }
        return prev
      }, [])
      const filter3Data = this.$deepClone(this.filter3Data)
      filter3Data[tag.code] = []
      this.$nextTick(() => {
        this.filter3Data = filter3Data
      })
      this.setLinkageComposes()
    },
    setLinkageComposes() {
      const tags = this.selectedComposes
        .map((x) => {
          if (x.code && !x.name) {
            for (let i = 0; i < this.tagList.length; i++) {
              const type = this.tagList[i].tagTypes.find((y) => y.code === x.typeCode)
              const find = (type?.tags || []).find((y) => y.code === x.code)
              if (find) {
                x.name = find.name
                break
              }
            }
          }
          return x
        })
        .filter((x) => !!x.name)
      this.linkageComposes = tags
    },
    async handleComposeDelete(index = -1, item, load = true) {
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
      }
      if (item && this.filter2Data[item.typeCode]) {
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
      this.biCollectFn()
      this.$emit('controlChange')
      this.isShowMore = true
    },
    handleCloseMore() {
      this.isShowMore = false
      Object.keys(this.lastSelect).forEach((key) => {
        if (this[lastMap[key]] !== this.lastSelect[key]) {
          this[lastMap[key]] = this.lastSelect[key]
        }
      })
      if (!this.isArrEqual(this.filter2Data, this.lastFilterData)) {
        this.filter2Data = this.lastFilterData
      }
      if (this.brandSelect) {
        const caseTags = this.brandCategoryCaseTags.find((item) => {
          return item.brand === this.brandSelect
        })
        this.categoryTags = caseTags?.tagGroupCOS
        if (!this.categoryTags.length) {
          this.setCaseTags(caseTags?.tagTypes)
        }
      }
    },
    isArrEqual(arr1, arr2) {
      const handleCaseTags = (caseTags) => {
        let data = []
        Object.keys(caseTags).forEach((item) => {
          data = data.concat(caseTags[item])
        })
        return data
      }
      return JSON.stringify(handleCaseTags(arr1)) === JSON.stringify(handleCaseTags(arr2))
    },
    handleComposeDeleteAll(load = true) {
      // 删除所有标签
      this.showRelationTags = false
      this.composes = []
      this.filter3 = []
      this.linkageTagList = []
      this.linkageComposes = []
      this.relationTags = []
      Object.keys(this.filter2Data).forEach((item) => {
        this.filter2Data[item] = []
      })
      load && this.handleConfirm()
    },
    // 获取案例库搜索模块标签
    async getCaseTags(data, autoLoad = true) {
      try {
        this.tagList = this.$deepClone(data)
        if (this.showEmptyTagsListBrand) {
          this.brandCategoryCaseTags = this.$deepClone(data)
        } else {
          this.brandCategoryCaseTags = (data || []).filter((item) => {
            return !!item.tagTypes.length || !!item.tagGroupCOS.length
          })
        }
        // 当currentBrand不为空时查询标签中是否存在对应品牌并点击
        if (this.currentBrand) {
          const brandNameObj = {
            brand_oppein: '欧派',
            brand_oboni: '欧铂尼',
            brand_oboli: '欧铂丽',
            brand_baunis_starhomes: '铂尼思'
          }
          const brandItem = this.brandCategoryCaseTags.find((x) => {
            if (x.brand === this.currentBrand) {
              return true
            }
            if (brandNameObj[this.currentBrand] && brandNameObj[this.currentBrand] === x.name) {
              return true
            }
          })
          if (brandItem) {
            this.handSelectBrandCategoryTag(brandItem, true)
            return
          }
        }
        this.handSelectBrandCategoryTag(this.brandCategoryCaseTags[0], autoLoad)
      } catch (error) {
        console.error(error)
      }
    },
    // 清空搜索
    async handleReset() {
      Object.keys(this.filter2Data).forEach((item) => {
        this.filter2Data[item] = []
      })
      this.currentSort = 'createTime'
      this.composes = []
      this.isShowMore = false
      await this.asyncdDelay(100)
      this.confirmData()
    },
    // 确认搜索
    async handleConfirm() {
      this.isShowMore = false
      await this.asyncdDelay(100)
      await this.confirmData()
    },
    async confirmData() {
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

      this.lastFilterData = filter2Data
      Object.keys(this.lastSelect).forEach((key) => {
        this.lastSelect[key] = this[lastMap[key]]
      })
      this.$emit('confirm', {
        caseTags: filter2Data,
        composes: this.composes,
        marketCode: this.marketCode,
        brandSelect: this.brandSelect,
        orderBy: this.currentSort
      })
    },
    // 切换品类的时候切换为当前品牌品类的标签组
    handSelectBrandCategoryTag(item, autoLoad = true) {
      this.brandSelect = item?.brand
      this.categorySelect = item?.category
      this.marketCode = item?.marketCode || ''
      this.relationTags = []
      this.filter2 = []
      this.filter3 = []
      this.filter2Data = []
      this.linkageTagList = []
      this.linkageComposes = []

      this.categoryTags = item?.tagGroupCOS
      if (this.categoryTags && this.categoryTags.length > 0) {
        this.handSelectCategoryTag(this.categoryTags[0], autoLoad)
      } else {
        this.setCaseTags(item?.tagTypes)
        uni.$emit('singleTagsetTagList', item?.tagTypes)
        autoLoad && !this.isShowMore && this.confirmData()
      }
    },
    // 切换品类的时候切换为当前品牌品类的标签组
    handSelectCategoryTag(item, autoLoad = true) {
      // this.brandSelect = item.brand // 品牌于上一步选中了。
      this.categorySelect = item.category
      this.marketCode = item.marketCode || ''
      this.relationTags = []
      this.filter2 = []
      this.filter3 = []
      this.filter2Data = []
      this.linkageTagList = []
      this.linkageComposes = []
      this.setCaseTags(item.tagTypes)

      uni.$emit('singleTagsetTagList', item.tagTypes)
      autoLoad && !this.isShowMore && this.confirmData()
    },
    isSelectAll(item) {
      return !(this.filter2Data[item.code] && this.filter2Data[item.code].length)
    },
    isTagSelectAll(item) {
      return !(this.filter3Data[item.code] && this.filter3Data[item.code].length)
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
  border-bottom-left-radius: 30rpx;
  border-bottom-right-radius: 30rpx;
  position: relative;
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
    background-color: #fff;
    z-index: 2;
    border-bottom-left-radius: 30rpx;
    border-bottom-right-radius: 30rpx;
  }
  .case-filter-content {
    box-sizing: content-box;
    background-color: #ffffff;
    position: relative;
    z-index: 199;
    overflow: hidden;
    box-sizing: border-box;
    &-group {
      display: flex;
      align-items: center;
      margin-top: 12rpx;
    }
    &-title {
      padding-left: 42rpx;
      width: 140rpx;
      // height: 80rpx;
      // line-height: 80rpx;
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
    border-bottom-left-radius: 30rpx;
    border-bottom-right-radius: 30rpx;
    &-content {
      display: flex;
      justify-content: space-between;
      padding: 0 24rpx;
      height: 66rpx;
      line-height: 66rpx;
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
    padding: 10rpx 0 24rpx;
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

.tags-popup-foot {
  height: 120rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 24rpx 16rpx;
  .tags-popup-foot-btn {
    width: 47%;
    height: 80rpx;
    line-height: 80rpx;
    text-align: center;
    font-size: 32rpx;
    font-weight: 400;
  }
  .reset {
    color: #3278ff;
    background: #d2deff;
    border-top-left-radius: 40rpx;
    border-bottom-left-radius: 40rpx;
  }
  .confirm {
    background: #3278ff;
    color: #fff;
    border-top-right-radius: 40rpx;
    border-bottom-right-radius: 40rpx;
  }
}
.tags-popup-close {
  position: absolute;
  bottom: -100rpx;
  height: 80rpx;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 20rpx;
  box-sizing: border-box;
  .popup-close {
    display: inline-block;
    padding: 10rpx;
    border-radius: 50rpx;
    background: rgba(255, 255, 255, 0.3);
  }
}
.case-overlay {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1;
  right: 0;
  bottom: 0;
  background-color: rgb(0, 0, 0);
  opacity: 0;
  transition: opacity 0.5s ease-out;
  inset: 0px;
}

.case-filter-foot-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}
</style>
