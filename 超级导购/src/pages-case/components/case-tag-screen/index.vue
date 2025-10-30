<template>
  <view class="sale-tool-case-filter">
    <u-line color="#ededed" v-if="!isShowMore" />
    <!-- 筛选类型模块 -->
    <view class="case-filter-position" id="caseFilterContent">
      <!-- <view class="case-selectbox" v-if="showSelected">
        <view class="left">已选：</view>
        <scroll-view scroll-x="true" class="case-selected" :style="{ width: 'calc(100% - 160rpx)' }">
          <view v-for="(item, index) in composes" :key="index" class="case-selected-tag">
            <u-tag
              :text="item.name"
              size="mini"
              plain
              closable
              @click="handleComposeDelete(index, item)"
              @close="handleComposeDelete(index, item)"
            ></u-tag>
          </view>
          <view v-for="(item, index) in linkageComposes" :key="index" class="case-selected-tag">
            <u-tag
              :text="item.name"
              size="mini"
              plain
              closable
              @click="handleLinkageComposeDelete(index, item)"
              @close="handleLinkageComposeDelete(index, item)"
            ></u-tag>
          </view>
        </scroll-view>
        <view class="right" @click.stop="handleComposeDeleteAll" v-if="composes.length">
          <u-icon name="trash" size="24" color="#999"></u-icon>
        </view>
      </view> -->
      <!--标签主模块-->
      <view
        class="case-filter-content conditions-panel"
        :style="{ height: 'auto' }"
        :class="{ active: isShowMore }"
        id="case-filter-content"
      >
        <view class="condition op-flex op-flex-xy-center" v-if="categoryIsShow && brandCategoryCaseTags.length > 1">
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
        <view class="condition op-flex op-flex-xy-center" v-if="categoryIsShow && categoryTags.length > 1">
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
        <!-- 【【本地案例】本地案例标签类型增加720全景、视频、效果图筛选】 显示4个 已提醒业务 https://www.tapd.cn/23181131/prong/stories/view/1123181131001139583 -->
        <template v-for="(item, index) in menuList">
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
      </view>
      <!--联动标签弹窗-->
      <u-transition :show="showRelationBox" mode="fade-down">
        <view class="relation-box">
          <view class="relation-head">
            <view class="title">推荐:</view>
            <scroll-view scroll-x="true" class="case-selected" :style="{ width: 'calc(100% - 160rpx)' }">
              <view v-for="(item, index) in relationTags" :key="index" class="case-selected-tag">
                <u-tag :text="item.name" size="mini" plain @click="handSelectTag(item)"></u-tag>
              </view>
            </scroll-view>
            <view class="close">
              <u-icon name="close-circle" color="#999" size="20" @click="showRelationTags = false"></u-icon>
            </view>
          </view>
        </view>
      </u-transition>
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
      <!-- 底部控制模块 -->
      <view class="case-filter-foot">
        <u-line class="case-filter-foot-line" color="#ededed" />
        <view
          :class="['case-filter-foot-content', 'op-flex-xy-center', { between: showSelectCount }]"
          id="caseFilterMore"
          @click="handleMore"
        >
          <u-tag v-if="showSelectCount" :text="`已选 ${selectCount}`" size="mini" />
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
        <u-line class="case-filter-foot-line" color="#ededed" />
      </view>
    </view>
    <!-- 更多选项弹窗 -->
    <u-transition :show="isShowMore" mode="slide-up" :customStyle="transtionStyle" duration="100">
      <view class="tags-popup">
        <view class="tags-popup-close" @click="handleCloseMore">
          <view class="popup-close">
            <u-icon name="close" size="25" color="#fff"></u-icon>
          </view>
        </view>
        <view class="tags-popup-category" v-if="categoryIsShow">
          <view class="tags-popup-category-list" v-if="categoryIsShow && brandCategoryCaseTags.length > 1">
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
        <scroll-view
          class="tags-popup-scroll"
          scroll-y
          :style="{ height: categoryIsShow ? 'calc(100% - 200rpx - 44px)' : 'calc(100% - 200rpx)' }"
        >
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
                    <view class="bendi-tips" v-if="item.code === 'bendiloupan'">
                      <view class="children">更多楼盘通过搜索查找</view>
                    </view>
                  </view>
                </view>
              </u-collapse-item>
            </template>
          </u-collapse>
          <view class="tags-popup-scroll-item" v-if="!categoryIsShow">
            <view class="tag-title">分类</view>
            <view class="tag-list" style="padding: 12rpx">
              <view
                v-for="(bitem, bindex) in brandCategoryCaseTags"
                :key="bindex"
                class="tag-btn op-nowrap"
                :class="{
                  active: brandSelect === bitem.brand && categorySelect === bitem.category
                }"
                @click="handSelectBrandCategoryTag(bitem)"
              >
                {{ bitem.brandCategoryName || bitem.categoryName }}
              </view>
            </view>
          </view>
          <view class="tags-popup-scroll-item" v-if="activityList && activityList.length > 0">
            <view class="tag-title">参与活动</view>
            <view class="tag-list" style="padding: 12rpx">
              <view
                v-for="item in activityList"
                :key="item.value"
                class="tag-btn op-nowrap"
                :class="{
                  active: activity === item.value
                }"
                @click="onActivityChange(item.value)"
              >
                {{ item.label }}
              </view>
            </view>
          </view>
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
import LinkageTag from './linkage'
export default {
  components: { LinkageTag },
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
    // 是否显示标签为空的组别
    showEmptyTagsListBrand: {
      type: Boolean,
      default: false
    },
    biType: {
      type: String,
      default: ''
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
      activityList: [],
      activity: ''
    }
  },
  computed: {
    transtionStyle() {
      return objectToStyle({
        position: 'fixed',
        top: '90px',
        left: 0,
        zIndex: 10002,
        width: '100%',
        // height: '100%'
        bottom: 0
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
    },
    categoryIsShow() {
      return this.businessType !== 'LOCAL_CASE'
    },
    firstTypeName() {
      return ['LOCAL_CASE'].includes(this.businessType) ? '品类' : '品牌'
    },
    menuList({ filter2, businessType, isShowMore }) {
      let conut = isShowMore ? 0 : businessType !== 'LOCAL_CASE' ? 3 : 4
      if (!conut) {
        conut = filter2.length
      }
      return filter2.slice(0, conut)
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
    setBusinessType(businessType) {
      this.businessType = businessType
    },
    // 获取案例库搜索模块标签
    async getCaseTags(data, autoLoad = true, activityList = []) {
      this.activityList = activityList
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
          ((this.brandSelect === 'brand_oboni' || this.market === 'OP-MM0') && tag.code === 'chanpinfenlei')
        ) {
          this.linkageTagList = []
          this.linkageComposes = []
        }
        if (!this.isShowMore) {
          this.confirmData()
        }
      } else {
        this.handleFilter2(tag, false, () => {
          console.log('handleConfirm===handSelectTag', tag, type)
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
        // console.log('tags item', item)
        if (item && filter2Data[item.typeCode] && !filter2Data[item.typeCode].includes(item.code)) {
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
      this.$nextTick(async () => {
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
        await this.asyncdDelay(100)
        fn && fn()
      })
      // fn && fn()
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
        this.linkageTagList = []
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
        console.log('handleConfirm===handleComposeDelete', load)
      })
    },
    handleComposeDeleteAll(load = true) {
      // 删除所有标签
      this.showRelationTags = false
      this.composes = []
      this.linkageTagList = []
      this.linkageComposes = []
      this.relationTags = []
      Object.keys(this.filter2Data).forEach((item) => {
        this.filter2Data[item] = []
      })
      load && this.handleConfirm()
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
        if (this.$refs.linkageTagRef) {
          this.$refs.linkageTagRef.setComposes(this.linkageComposes)
          this.$refs.linkageTagRef.initCollapse()
        }
        this.$refs.collapse.init()
      })
    },
    handleCloseMore() {
      this.isShowMore = false
    },
    // 清空搜索
    async handleReset() {
      this.filter1Data = 'all'
      Object.keys(this.filter2Data).forEach((item) => {
        this.filter2Data[item] = []
      })
      this.composes = []
      this.activity = ''
      // this.handleComposeDelete()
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
      console.log('filter2Data===', filter2Data)
      this.$emit('confirm', {
        searchType: this.filter1Data,
        caseTags: filter2Data,
        composes: this.composes,
        marketCode: this.marketCode,
        activityIds: this.activity,
        brandSelect: this.brandSelect
      })
    },
    // 切换品类的时候切换为当前品牌品类的标签组
    handSelectBrandCategoryTag(item, autoLoad = true) {
      this.brandSelect = item.brand
      this.categorySelect = item.category
      this.marketCode = item.marketCode || ''
      this.relationTags = []
      this.filter2 = []
      this.filter2Data = []
      this.linkageTagList = []
      this.linkageComposes = []
      this.$refs.linkageTagRef && (this.$refs.linkageTagRef.selectedComposes = [])

      this.categoryTags = item.tagGroupCOS
      if (this.categoryTags && this.categoryTags.length > 0) {
        this.handSelectCategoryTag(this.categoryTags[0], autoLoad)
      } else {
        this.setCaseTags(item.tagTypes)
        uni.$emit('singleTagsetTagList', item.tagTypes)
        autoLoad && this.confirmData()
        this.$nextTick(() => {
          this.$refs.collapse.init()
        })
      }
    },
    // 切换品类的时候切换为当前品牌品类的标签组
    handSelectCategoryTag(item, autoLoad = true) {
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
      autoLoad && this.confirmData()
      this.$nextTick(() => {
        this.$refs.collapse.init()
      })
    },
    isSelectAll(item) {
      return !(this.filter2Data[item.code] && this.filter2Data[item.code].length)
    },
    setLinkageComposes(arr) {
      const tags = arr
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
    handleLinkageComposeDelete(index) {
      this.linkageComposes.splice(index, 1)
      this.handleConfirm()
    },
    onActivityChange(value) {
      this.activity = value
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
    border-bottom: 1rpx solid #ededed;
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
    height: 80rpx;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    padding: 0 20rpx;
    box-sizing: border-box;
    background: rgba(0, 0, 0, 0.4);
    .popup-close {
      display: inline-block;
      padding: 10rpx;
      border-radius: 50rpx;
      background: rgba(0, 0, 0, 0.4);
    }
  }
  .tags-popup-category {
    background: rgba(0, 0, 0, 0.3);
    .tags-popup-category-list {
      border-radius: 28rpx 28rpx 0 0;
      overflow: hidden;
      background: #fff;
    }
  }
  .tags-popup-scroll {
    padding: 24rpx 36rpx 0 36rpx;
    box-sizing: border-box;
    .tags-popup-scroll-item {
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

.bendi-tips {
  width: 30%;
  box-sizing: border-box;
  text-align: center;
  display: flex;
  justify-content: center;
  .children {
    box-sizing: border-box;
    width: 140rpx;
    margin: 0 1.5% 16rpx 1.5%;
    text-align: center;
    font-size: 24rpx;
    font-weight: 400;
    color: #666;
  }
}

.case-filter-foot-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.between {
  justify-content: space-between;
}
</style>
