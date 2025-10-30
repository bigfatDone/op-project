<template>
  <view>
    <!-- ===== 模板解析区域 ===== -->
    <view v-if="articleInfo">
      <McsCommonLongImage
        v-if="contentTemplateType === 'tpl_common_long_image'"
        :isPro="isPro"
        :detail="articleInfo"
        :content="detailContent"
      ></McsCommonLongImage>
      <McsCommonModule
        v-else-if="contentTemplateType === 'tpl_common_module'"
        :isPro="isPro"
        :detail="articleInfo"
        :content="detailContent"
      ></McsCommonModule>
      <view v-if="contentTemplateType === 'tpl_common_text'" class="tpl_common_text">
        <rich-text :nodes="detailContent.richtextContent"></rich-text>
      </view>
    </view>
    <u-empty
      v-if="!loading && (!articleInfo || !existsTemplate)"
      mode="list"
      text="暂无详情数据"
      icon="https://mtdsosscdn.oppein.com/empty/list.png"
    ></u-empty>
    <!-- ===== 模板解析区域 ===== -->
  </view>
</template>
<script>
import { getFileviewPath } from '@/utils/tools'
import { setPageTitle } from '@/utils/uniapi'
// mcs 通用模板 纯长图展示
import McsCommonLongImage from '@/root-components/mcs-common-long-image'
// mcs 通用模板 按模块展示
import McsCommonModule from '@/root-components/mcs-common-module'

export default {
  components: { McsCommonLongImage, McsCommonModule },
  data() {
    return {
      params: {
        articleId: '',
        categoryId: ''
      },
      // 是否正在加载数据
      loading: true,
      // 素材详情
      articleInfo: null,
      // 素材文章是否存在
      materialExist: true
    }
  },
  computed: {
    // 放在素材接口中的案例格式的数据
    detailContent() {
      return this.articleInfo?.detailContent || {}
    },
    // 模板类型
    contentTemplateType() {
      return (this.detailContent?.contentTemplateType || '').toLowerCase()
    },
    // 是否存在解析模板
    existsTemplate() {
      return ['tpl_common_module', 'tpl_common_long_image', 'tpl_common_text'].includes(this.contentTemplateType)
    }
  },
  methods: {
    async getInfo() {
      this.loading = true
      if (!this.params?.articleId) {
        this.loading = false
        return
      }
      const { status, data } = await this.$http(
        'business/selectArticleInfo',
        {
          id: this.params.articleId
        },
        { loading: '数据加载中...' }
      )
      this.loading = false

      if (!status) {
        return false
      }
      data.detailContent = JSON.parse(data?.content || '{}')

      // pdf跳转到预览页面
      if (data?.detailContent?.contentTemplateType === 'tpl_common_pdf') {
        const pageUrl = data?.detailContent?.fileList?.[0]?.ossKey || ''
        const previewUrl = getFileviewPath({ url: pageUrl })
        if (previewUrl) {
          this.$jumpTo({
            name: 'h5',
            type: 'redirectTo',
            params: {
              page: encodeURIComponent(previewUrl)
            }
          })
          return
        }
      }

      this.articleInfo = data || {}
      this.materialExist = !!data?.exist
      this.articleInfo?.title && setPageTitle(this.articleInfo.title)
    }
  },
  onLoad(query) {
    if (query?.title) {
      uni.setNavigationBarTitle({
        title: query.title
      })
    }
    this.params = {
      articleId: query.articleId || query.id,
      categoryId: query.categoryId
    }
    this.getInfo()
  }
}
</script>
<style>
page {
  background-color: #f5f5f5;
}
</style>
<style lang="scss" scoped></style>
