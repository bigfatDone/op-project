<template>
  <view>
    <sl-scroll-page :loading="loading" :list="dataList" :total="total" @reachBottom="reachBottom">
      <view slot="head">
        <view class="ai-drawing-filter-panel">
          <view class="ai-drawing-filter-item op-flex op-flex-xy-center" v-for="(item, index) in tagsList" :key="index">
            <view class="ai-drawing-filter-label">{{ item.name }}</view>
            <view class="ai-drawing-filter-scroll">
              <scroll-view style="width: 100%" :scroll-x="true">
                <view class="ai-drawing-filter-list op-flex">
                  <view
                    v-for="(child, childIndex) in item.tags"
                    :class="{
                      'ai-drawing-filter-active':
                        type === 'group' && item.code === 'space' && selectSpaceList.length
                          ? selectSpaceList.includes(child.code)
                          : selectParams[item.code] === child.code
                    }"
                    class="ai-drawing-filter-tag"
                    :key="childIndex"
                    @click="handleTags(child, item.code)"
                  >
                    {{ child.name }}
                  </view>
                </view>
              </scroll-view>
            </view>
          </view>
        </view>
      </view>
      <view slot="content" class="op-m-lg">
        <sl-waterfall :list="dataList" ref="opWaterfallRef">
          <template #left="{ leftList }">
            <view v-for="(leftItem, leftIndex) in leftList" :key="leftIndex">
              <CaseItem :item="leftItem" :imgRadius="0" @clickItem="toDetail(leftItem)"></CaseItem>
            </view>
          </template>
          <template #right="{ rightList }">
            <view v-for="(rightItem, rightIndex) in rightList" :key="rightIndex">
              <CaseItem :item="rightItem" :imgRadius="0" @clickItem="toDetail(rightItem)"></CaseItem>
            </view>
          </template>
        </sl-waterfall>
      </view>
    </sl-scroll-page>
  </view>
</template>

<script>
import { handlePath } from '@/utils/tools'
import CaseItem from './components/case-item.vue'
import { mapActions } from 'vuex'
export default {
  components: { CaseItem },
  props: {},
  data() {
    return {
      dataList: [],
      total: 0,
      loading: '',
      caseType: 'DESIGN_CASE',
      type: 'group',
      params: {
        caseType: 'DESIGN_CASE',
        tags: [],
        pageNo: 1,
        pageSize: 20
      },
      // 多选状态 次卧跟主卧
      selectSpaceList: [],
      selectParams: {
        // brand: '',
        // space: '',
        // fengge: '',
        // guanyingxingshi: ''
      },
      tagsList: [
        {
          name: '品牌',
          code: 'brand',
          tags: []
        },
        {
          name: '空间',
          code: 'space',
          tags: []
        }
      ],
      spaceCode: '',
      query: {}
    }
  },
  computed: {},
  methods: {
    ...mapActions(['getDictSimple']),
    handlePath,
    handleParams() {
      if (this.type === 'group') {
        const reqParams = {
          tags: [],
          marketCode: '',
          orderBy: 'createTime',
          desc: true
        }

        // 获取品牌
        const brandTags = this.tagsList[0].tags
        const brandSelectTag = brandTags.find((i) => i.code === this.selectParams.brand)
        if (brandSelectTag.brand) {
          reqParams.tags.push({ typeCode: 'brand', code: brandSelectTag.brand })
        } else if (brandSelectTag.marketCode) {
          reqParams.marketCode = brandSelectTag.marketCode
        }
        // 获取空间
        // 卧房特殊处理
        if (this.selectSpaceList.length) {
          this.selectSpaceList.forEach((space) => {
            reqParams.tags.push({ typeCode: 'caseSpace', code: space })
          })
        } else if (this.selectParams.space) {
          reqParams.tags.push({ typeCode: 'caseSpace', code: this.selectParams.space })
        }

        return { ...this.params, ...reqParams }
      } else {
        const reqParams = {
          tags: [
            { typeCode: 'kongjian', code: this.query.lv1Code },
            { typeCode: 'guileituijian', code: this.query.lv2Code },
            { typeCode: this.query.lv3Code, code: this.query.lv4Code }
          ],
          orderBy: '',
          topFlag: true
        }

        this.tagsList.forEach((tags) => {
          if (this.selectParams[tags.code]) {
            reqParams.tags.push({ typeCode: tags.code, code: this.selectParams[tags.code] })
          }
        })
        return { ...this.params, ...reqParams }
      }
    },
    reachBottom() {
      if (this.total > this.dataList.length) {
        this.getDataList(this.params.pageNo + 1)
      }
    },
    // 封面图
    coverImageUrl(item) {
      const { url, coverImg, image } = item || {}
      if (!url && !coverImg && !image) {
        return ''
      }
      return handlePath(url || coverImg || image)
    },
    toDetail(item) {
      this.$jumpTo({
        name: 'ai-drawing-material-case-detail',
        params: {
          image: item.url || item.coverImg || item.image,
          type: this.type
        }
      })
    },
    // 获取柜类标签
    async getTagTypeList() {
      if (!this?.query?.lv4Id) {
        return
      }
      const { status, data } = await this.$http('case/listTagCustomProducts', {
        id: this.query.lv4Id
      })
      // 处理下拉筛选项 （子级标签code_父级标签code）code_typeCode
      const handleTagChildren = (data = [], parentData) => {
        return data.reduce((prev, next) => {
          prev.push({ name: next.name, code: `${next.code}_${parentData.code}` })
          return prev
        }, [])
      }
      if (status) {
        this.tagsList = (data || []).reduce((prev, next) => {
          next.tags = handleTagChildren(next?.tags || [], next)
          next.tags.unshift({
            name: '全部',
            code: ''
          })
          this.$set(this.selectParams, next.code, next.tags[0].code)
          prev.push(next)
          return prev
        }, [])
      }
    },
    // 获取品牌标签
    async getTagList() {
      const params = {
        userType: 'B',
        businessType: this.caseType
      }
      const { status, data, message } = await this.$http('case/overallTagList', params)
      if (!status) {
        this.$Toast(message || '标签获取失败')
        return
      }
      const tags = (data || []).filter((item) => {
        return !!item.tagTypes.length || !!item.tagGroupCOS.length
      })
      tags.forEach((item) => {
        item.code = item.brand || item.marketCode
        item.name = item.brandCategoryName
      })
      this.tagsList[0].tags = tags
      this.$set(this.selectParams, 'brand', this.tagsList[0].tags[0].code)
    },
    async getDict() {
      const resData = await this.getDictSimple({
        type: 'ROOT_MCS_case_space',
        restart: true
      })
      this.tagsList[1].tags = resData.map((item) => {
        return {
          code: item.value,
          name: item.label
        }
      })
      this.tagsList[1].tags.unshift({
        name: '全部',
        code: ''
      })
      // 卧房特殊处理
      if (this.spaceCode === 'wofang') {
        this.selectSpaceList = ['ciwo', 'zhuwo']
      } else {
        const hasSpaceCode = this.spaceCode && this.tagsList[1]?.tags?.find((item) => item.code === this.spaceCode)
        this.$set(this.selectParams, 'space', hasSpaceCode ? this.spaceCode : '')
      }
    },
    handleTags(child, key) {
      this.$set(this.selectParams, key, child.code)
      this.selectSpaceList = []
      this.getDataList()
    },
    // 获取列表数据
    async getDataList(pageNo = 1) {
      if (this.loading === 'loading') {
        return false
      }
      this.params.pageNo = pageNo
      this.params.caseType = this.caseType
      const params = this.handleParams()
      if (pageNo === 1) {
        this.dataList = []
      }
      this.loading = 'loading'
      const { status, data, message } = await this.$http('case/getCoverImagePage', params, {
        loading: pageNo === 1 ? '请求数据中' : false
      })
      if (!status) {
        this.loading = 'error'
        this.$Toast(message || '数据获取失败')
        return
      }
      this.loading = 'success'
      const list = (data.records || []).reduce((prev, next) => {
        prev.push({
          ...next,
          image: next.coverImg
        })
        return prev
      }, [])
      this.dataList = pageNo === 1 ? list : this.dataList.concat(list)

      this.total = data.total
    }
  },
  async onLoad(query) {
    this.type = query?.type || 'group'
    this.spaceCode = query?.spaceCode
    this.query = query
    if (this.type === 'group') {
      this.caseType = 'DESIGN_CASE'
      await this.getTagList()
      await this.getDict()
    } else {
      this.caseType = 'GUILEITUIJIAN_CASE'
      await this.getTagTypeList()
    }
    this.getDataList()
  }
}
</script>

<style lang="scss" scoped>
.ai-drawing-filter-panel {
  background-color: #fff;
  border-bottom-left-radius: 30rpx;
  border-bottom-right-radius: 30rpx;
  padding-bottom: 24rpx;
  .ai-drawing-filter-item {
    height: 80rpx;
    padding: 0 24rpx;
  }
  .ai-drawing-filter-label {
    width: 96rpx;
    text-align: center;
    font-size: 24rpx;
    color: #333;
    font-weight: 600;
  }
  .ai-drawing-filter-scroll {
    width: calc(100% - 96rpx);
  }
  .ai-drawing-filter-list {
    padding: 0 12rpx;
  }
  .ai-drawing-filter-tag {
    padding: 0 24rpx;
    text-align: center;
    height: 50rpx;
    line-height: 50rpx;
    font-size: 24rpx;
    color: #333;
    white-space: nowrap;
    margin-right: 16rpx;
    border-radius: 29rpx;
    &.ai-drawing-filter-active {
      background: #3278ff;
      color: #fff;
    }
  }
}
</style>
