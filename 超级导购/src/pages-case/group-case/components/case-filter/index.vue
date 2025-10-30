<template>
  <view class="sale-tool-case-filter">
    <u-line color="#ededed" v-if="!isShowMore" />
    <!-- 筛选类型模块 -->
    <view class="case-filter-position" id="caseFilterContent" :style="caseFilterContentStyle">
      <view v-if="isShowMore">
        <sl-search-associate
          placeholder="搜索标签"
          @onSelect="handleFilter2"
          @onComposeAdd="handleFilter2"
          :showAction="false"
          :showAction2="false"
          backgroundColor="#f5f5f5"
          bgColor="#fff"
          class="op-case-search"
          :fetch-suggestions="fetchSuggestions"
          ref="opSearchRef"
        >
          <template #associatePrepend="{ item }">
            <view>
              <u-tag v-if="item.type === 'tag'" :text="item.typeName" plain size="mini"></u-tag>
            </view>
          </template>
        </sl-search-associate>
      </view>
      <view class="case-selectbox" v-if="showSelected">
        <view class="left">已选：</view>
        <scroll-view scroll-x="true" class="case-selected" :style="{ width: 'calc(100% - 160rpx)' }">
          <view v-for="(item, index) in composes" :key="index" class="case-selected-tag">
            <u-tag
              :text="item.name"
              size="mini"
              plain
              closable
              @click="handleComposeDelete(index, item, true)"
              @close="handleComposeDelete(index, item, true)"
            ></u-tag>
          </view>
        </scroll-view>
        <view class="right" @click.stop="handleComposeDelete" v-if="composes.length">
          <u-icon name="trash" size="24" color="#999"></u-icon>
        </view>
      </view>
      <scroll-view
        :scroll-y="isShowMore"
        class="case-filter-content"
        :style="{ height: isShowMore ? 'calc(100% - 200rpx)' : 'auto' }"
        :class="{ active: isShowMore }"
        id="case-filter-content"
      >
        <view class="case-filter-content-group op-flex" v-if="brandCategoryCaseTags.length > 1">
          <view class="case-filter-content-title">品类</view>
          <view class="case-filter-content-tabs">
            <scroll-view scroll-x="true" class="case-selected">
              <view v-for="(bitem, bindex) in brandCategoryCaseTags" :key="bindex" class="case-selected-tag">
                <view
                  class="case-selected-tag-item op-flex-xy-center"
                  :class="{ active: bitem.brand === brandSelect && bitem.category === categorySelect }"
                  :key="bindex"
                  @click="handSelectBrandCategoryTag(bitem)"
                >
                  <view class="case-selected-tag-name">
                    {{ bitem.brandCategoryName }}
                  </view>
                </view>
              </view>
            </scroll-view>
          </view>
        </view>
        <template v-for="(item, index) in listSlice(filter2, isShowMore ? 0 : 3)">
          <view class="case-filter-content-group op-flex" :key="index" v-if="item.caseTags && item.caseTags.length">
            <view class="case-filter-content-title">{{ item.groupName }}</view>
            <view class="case-filter-content-tabs">
              <view class="case-filter-content-tabs-group op-clear">
                <template v-if="isShowMore">
                  <view
                    class="case-filter-content-tabs-item op-flex-xy-center"
                    :class="{ active: isSelectAll(item) }"
                    @click="handSelectTag(item, 'ALL')"
                  >
                    <view class="case-filter-content-tabs-name">全部</view>
                  </view>
                  <template v-for="(citem2, cindex2) in listSlice(item.caseTags, isShowMore ? 0 : item.caseTags.length > 4 ? 3 : 4)">
                    <view
                      class="case-filter-content-tabs-item op-flex-xy-center"
                      :class="{ active: (filter2Data[item.groupCode] || []).includes(citem2.code) }"
                      :key="cindex2"
                      v-if="cindex2 + 1 < item.unfoldNum"
                      @click="handleFilter2(citem2)"
                    >
                      <view class="case-filter-content-tabs-name">
                        {{ citem2.name }}
                      </view>
                    </view>
                  </template>
                </template>
                <template v-else>
                  <scroll-view scroll-x="true" class="case-selected">
                    <view class="case-selected-tag">
                      <view
                        class="case-selected-tag-item op-flex-xy-center"
                        :class="{ active: isSelectAll(item) }"
                        @click="handSelectTag(item, 'ALL')"
                      >
                        <view class="case-selected-tag-name">全部</view>
                      </view>
                    </view>
                    <view v-for="(citem2, cindex2) in item.caseTags" :key="cindex2" class="case-selected-tag">
                      <view
                        class="case-selected-tag-item op-flex-xy-center"
                        :class="{ active: (filter2Data[item.groupCode] || []).includes(citem2.code) }"
                        :key="cindex2"
                        @click="handSelectTag(citem2)"
                      >
                        <view class="case-selected-tag-name">
                          {{ citem2.name }}
                        </view>
                      </view>
                    </view>
                  </scroll-view>
                </template>
                <view
                  class="case-filter-content-tabs-item op-flex-xy-center"
                  v-if="isShowMore && item.caseTags.length > item.unfoldNum"
                  @click="handleMoreTag(item, index)"
                >
                  <u-icon
                    class="case-filter-foot-icon"
                    label="更多"
                    labelPos="left"
                    labelSize="24rpx"
                    labelColor="#000"
                    name="arrow-right"
                    color="#000"
                    size="12"
                  ></u-icon>
                </view>
              </view>
            </view>
          </view>
        </template>
      </scroll-view>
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
      <!-- 底部控制模块 -->
      <view class="case-filter-foot" :class="{ active: isShowMore }">
        <u-line class="case-filter-foot-line" color="#ededed" />
        <view class="case-filter-foot-content op-flex-xy-center" id="caseFilterMore" @click="handleMore" v-show="!isShowMore">
          <u-icon
            class="case-filter-foot-icon"
            :label="`更多标签`"
            labelPos="left"
            labelSize="24rpx"
            labelColor="#4367ff"
            name="arrow-down"
            color="#4367ff"
            size="12"
          ></u-icon>
        </view>
        <view class="case-filter-foot-content" v-show="isShowMore">
          <view class="case-filter-foot-btns">
            <view class="case-filter-foot-reset" @click="handleReset">清空</view>
            <view class="case-filter-foot-confirm" @click="handleConfirm">确定</view>
            <view class="case-filter-foot-pack-up op-flex-xy-center" @click="isShowMore = false">
              <u-icon name="arrow-up" color="4367ff"></u-icon>
            </view>
          </view>
        </view>
        <u-line class="case-filter-foot-line" color="#ededed" />
      </view>
    </view>
  </view>
</template>

<script>
const GROUP_CASE_COMPOSE = 'group_case_compose'
import { objectToStyle } from '@/utils/tools'
export default {
  props: {
    swiperHeight: {
      type: [Number, String],
      default: ''
    }
  },
  data() {
    return {
      filter1index: 0,
      filter1Data: 'all',
      filter1: [
        { name: '全部案例', code: 'all' },
        { name: '我的收藏', code: 'COLLECT' },
        { name: '我的分享', code: 'SHARE' }
      ],
      filter2Data: {
        gongneng: [],
        zhanshifangshi: [],
        space: []
      },
      filter2: [
        {
          caseTags: [
            {
              code: 'keting',
              groupCode: 'kongjian',
              name: '客厅'
            },
            {
              code: 'nanhaifang',
              groupCode: 'kongjian',
              name: '男孩房'
            },
            {
              code: 'zhuwei',
              groupCode: 'kongjian',
              name: '主卫'
            }
          ],
          groupCode: 'kongjian',
          groupName: '空间',
          unfoldNum: 30
        },
        {
          caseTags: [
            {
              code: '4m²yixia',
              groupCode: 'mianji',
              name: '4m²以下'
            },
            {
              code: '4m²-8m²',
              groupCode: 'mianji',
              name: '4m²-8m²'
            },
            {
              code: '8m²-12m²',
              groupCode: 'mianji',
              name: '8m²-12m²'
            }
          ],
          groupCode: 'mianji',
          groupName: '面积',
          unfoldNum: 30
        },
        {
          caseTags: [
            {
              code: 'panorama',
              groupCode: 'fengge',
              name: '工业'
            },
            {
              code: 'jianou',
              groupCode: 'fengge',
              name: '简欧'
            },
            {
              code: 'qita',
              groupCode: 'fengge',
              name: '其他'
            }
          ],
          groupCode: 'fengge',
          groupName: '风格',
          unfoldNum: 30
        }
      ],
      showRelationTags: false,
      relationTags: [],
      composes: [],
      // 是否展示更多
      isShowMore: false,
      brandSelect: '',
      categorySelect: '',
      brandCategoryCaseTags: []
    }
  },
  computed: {
    // 将应用切割成五个一组
    filter1Group() {
      const filter1 = this.filter1.reduce((prev, next) => {
        !next.hidden && prev.push(next)
        return prev
      }, [])
      return this.listToGroup(filter1, 5)
    },
    caseFilterContentStyle() {
      if (!this.isShowMore) {
        return ''
      }
      return objectToStyle({
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
        position: 'fixed',
        zIndex: 11
      })
    },
    // 当前激活标签总数
    activeAmount() {
      return Object.keys(this.filter2Data).reduce((prev, next) => {
        prev += this.filter2Data[next].length
        return prev
      }, 0)
    },
    showSelected() {
      return !!this.composes.length && !this.isShowMore
    },
    showRelationBox() {
      return this.showRelationTags && !this.isShowMore && this.relationTags.length
    }
  },
  mounted() {
    this.getCaseTags()
  },
  methods: {
    async getCaseFilterStatus() {
      const caseFilterContent = await this.$u.getRect('#caseFilterContent')
      const caseFilterMore = await this.$u.getRect('#caseFilterMore')
      return {
        offsetHeight: (caseFilterContent.height || 160) - (caseFilterMore.height || 33),
        composes: this.composes
      }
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
          if ((next.name.includes(queryString) || next.groupName.includes(queryString)) && prev.length < 6) {
            prev.push({
              ...next,
              type: 'tag',
              typeName: '标签',
              content: `${next.groupName}・${next.name}`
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
    // 点击切换搜索类型
    handleFilter1(index) {
      this.filter1index = index
      const filter1Data = this.filter1[index].code
      if (filter1Data === this.filter1Data) {
        return
      }
      this.filter1Data = filter1Data
      if (!this.isShowMore) {
        this.confirmData()
      }
    },
    handSelectTag(tag, type) {
      if (type === 'ALL') {
        this.composes = this.composes.reduce((prev, next) => {
          if (!this.filter2Data[tag.groupCode].includes(next.code)) {
            prev.push(next)
          }
          return prev
        }, [])
        this.filter2Data[tag.groupCode] = []
        if (!this.isShowMore) {
          this.confirmData()
        }
      } else {
        this.handleFilter2(tag, false, () => {
          this.handleConfirm()
        })
      }
    },
    // 点击选择搜索标签
    // isSelect 是否强制选择
    // 未展开更多标签时的选中与取消
    handleFilter2(tag, isSelect = false, fn = null) {
      const groupCode = tag.groupCode
      const code = tag.code
      const indexOf = this.filter2Data[groupCode].indexOf(code)
      const filter2Data = this.$deepClone(this.filter2Data)
      if (indexOf === -1) {
        if (code === 'all') {
          filter2Data[groupCode] = []
        } else {
          filter2Data[groupCode].push(code)
          this.handleComposeAdd({
            ...tag,
            content: tag.name
          })
          this.getRelationTag(groupCode, code)
        }
      } else if (!isSelect) {
        filter2Data[groupCode].splice(indexOf, 1)
        // 在composes中查找对应标签并获取下标后删除
        let deleteIndex = 0
        this.composes.forEach((item, index) => {
          if (item.groupCode === tag.groupCode && item.code === tag.code) {
            deleteIndex = index
          }
        })
        this.handleComposeDelete(deleteIndex, tag, false)
      }
      this.$set(this, 'filter2Data', filter2Data)
      fn && fn()
    },
    async getRelationTag(groupCode, code) {
      // this.showRelationTags = true
      try {
        const params = {
          brand: this.brandSelect,
          category: this.categorySelect,
          caseTags: this.composes.map((item) => {
            return {
              groupCode: item.groupCode,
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
            return citem.groupCode === item.groupCode && citem.code === item.code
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
        if (!filter2Data[item.groupCode].includes(item.code)) {
          filter2Data[item.groupCode].push(item.code)
        }
      })
      this.composes = tags
      this.$set(this, 'filter2Data', filter2Data)
    },
    // 添加标签到缓存方便几个页面联动
    handleComposeAdd(tag) {
      const isIsset = this.composes.some((item) => {
        if (item.groupCode === tag.groupCode && item.code === tag.code) {
          return true
        }
        return false
      })
      if (!isIsset) {
        this.composes.push(tag)
      }
      uni.setStorageSync(GROUP_CASE_COMPOSE, this.composes)
    },
    handleComposeDelete(index = -1, item, load = false) {
      if (index > -1) {
        this.composes.splice(index, 1)
        uni.setStorageSync(GROUP_CASE_COMPOSE, this.composes)
        const indexOf = this.filter2Data[item.groupCode].indexOf(item.code)
        if (indexOf > -1) {
          const filter2Data = this.$deepClone(this.filter2Data)
          filter2Data[item.groupCode].splice(indexOf, 1)
          this.$set(this, 'filter2Data', filter2Data)
        }
      } else {
        this.showRelationTags = false
        this.composes = []
        uni.setStorageSync(GROUP_CASE_COMPOSE, [])
        this.relationTags = []
        this.handleReset()
      }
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
    /**
     * @description listToGroup 将数组分成n个一组 组成一个新的二维数组 主要用于适配轮播组件
     * @param list <Array> 数组数据
     * @param conut <Number> 分组数量
     * */
    listToGroup(list, conut = 1) {
      return list.reduce((prev, next, index, filter1List) => {
        const result = filter1List.slice(index * conut, index * conut + conut)
        result.length && prev.push(result)
        return prev
      }, [])
    },
    // 查看更多搜索
    async handleMore() {
      // 把已选标签传入搜索
      this.isShowMore = true
      this.$nextTick(() => {
        this.$refs.opSearchRef && this.$refs.opSearchRef.setComposes(this.composes)
      })
    },
    // 查看更多标签
    async handleMoreTag(item, index) {
      this.filter2[index].unfoldNum = item.unfoldNum + 30
    },
    // 清空搜索
    async handleReset() {
      this.filter1Data = 'all'
      Object.keys(this.filter2Data).forEach((item) => {
        this.filter2Data[item] = []
      })
      this.isShowMore = false
      await this.asyncdDelay(100)
      this.$emit('onReset')
      this.confirmData()
    },
    // 确认搜索
    async handleConfirm() {
      this.isShowMore = false
      await this.asyncdDelay(100)
      this.confirmData()
    },
    confirmData() {
      const filter2Data = this.$deepClone(this.filter2Data)
      if (this.brandSelect && this.categorySelect) {
        filter2Data.brand = [this.brandSelect]
        filter2Data.category = [this.categorySelect]
      }
      this.$emit('confirm', {
        searchType: this.filter1Data,
        caseTags: filter2Data
      })
    },
    // 获取案例库搜索模块标签
    async getCaseTags() {
      try {
        const { status, data, message } = await this.$http('case/getCaseTags', this.params)
        if (!status) {
          this.$Toast(message || '标签获取失败')
          return
        }
        this.brandCategoryCaseTags = (data || []).filter((item) => {
          return !!item.caseTagGroups.length
        })
        if (this.brandCategoryCaseTags.length > 0) {
          this.brandSelect = this.brandCategoryCaseTags[0]['brand']
          this.categorySelect = this.brandCategoryCaseTags[0]['category']
          this.setCaseTags(this.brandCategoryCaseTags[0]['caseTagGroups'])
          this.confirmData()
        }
      } catch (error) {
        this.confirmData()
        console.error(error)
      }
    },
    setCaseTags(data) {
      const caseTagsData = (data || []).reduce(
        (prev, next) => {
          this.filter2Data[next.groupCode] = []
          if (next.caseTags && next.caseTags.length) {
            prev.caseTagsGroup.push({
              ...next,
              unfoldNum: 30
            })
            prev.caseTagsList.push(
              ...next.caseTags.map((item) => {
                item.groupCode = next.groupCode
                item.groupName = next.groupName
                return item
              })
            )
          }
          return prev
        },
        { caseTagsGroup: [], caseTagsList: [] }
      )
      this.filter2 = caseTagsData.caseTagsGroup
      this.$emit('getCaseTags', caseTagsData.caseTagsList)
    },
    handSelectBrandCategoryTag(item) {
      this.brandSelect = item.brand
      this.categorySelect = item.category
      this.setCaseTags(item.caseTagGroups)
      this.composes = []
      this.relationTags = []
      uni.setStorageSync(GROUP_CASE_COMPOSE, [])
      this.confirmData()
    },
    isSelectAll(item) {
      return !(this.filter2Data[item.groupCode] && this.filter2Data[item.groupCode].length)
    }
  }
}
</script>
<style lang="scss">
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
        color: #4367ff;
        background-color: #4367ff;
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
          color: #4367ff;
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
    z-index: 9;
    overflow: hidden;
    padding: 10rpx 20rpx 0;
    box-sizing: border-box;
    &.active {
      overflow-y: scroll;
    }
    &-group {
      padding-bottom: 6rpx;
    }
    &-title {
      width: 100rpx;
      height: 40rpx;
      font-size: 24rpx;
      line-height: 40rpx;
      color: #111;
      font-weight: bold;
      vertical-align: middle;
    }
    &-tabs {
      width: calc(100% - 100rpx);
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
        border-radius: 40rpx;
        margin-right: 12rpx;
        margin-bottom: 12rpx;
        padding: 0 6rpx;
        &:nth-child(3n) {
          margin-right: 0;
        }
        &.active {
          color: #f1f3f5;
          background-color: #4367ff;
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
    &-more {
      width: 50rpx;
      height: 46rpx;
      line-height: 46rpx;
    }
  }
  .case-filter-foot {
    background-color: #ffffff;
    text-align: center;
    padding: 0 24rpx;
    &-content {
      height: 60rpx;
      line-height: 60rpx;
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
      border: 1rpx solid #4367ff;
      color: #4367ff;
      border-top-left-radius: 60rpx;
      border-bottom-left-radius: 60rpx;
    }
    &-confirm {
      flex: 1;
      background-color: #4367ff;
      border: 1rpx solid #4367ff;
      color: #fff;
      border-top-right-radius: 60rpx;
      border-bottom-right-radius: 60rpx;
    }
    &-pack-up {
      width: 60rpx;
      height: 60rpx;
      border: 1rpx solid #4367ff;
      color: #4367ff;
      border-radius: 60rpx;
      margin-left: 20rpx;
    }
  }
}
.case-selectbox {
  display: flex;
  align-items: center;
  padding: 0 20rpx;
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
      height: 45rpx;
      border-radius: 40rpx;
      padding: 0 20rpx;
      &:nth-child(3n) {
        margin-right: 0;
      }
      &.active {
        color: #f1f3f5;
        background-color: #4367ff;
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
      color: #4367ff;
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
</style>
