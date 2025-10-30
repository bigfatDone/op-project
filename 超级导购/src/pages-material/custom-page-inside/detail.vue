<template>
  <view>
    <scroll-view class="scroll-view" scroll-y style="height: 100vh">
      <!-- 自定义渲染器 Start -->
      <FindpageRender
        v-for="item in content"
        :key="item.id"
        :item="item"
        :callingCardInfo="callingCardInfo"
        :selectBrand="selectBrand"
      ></FindpageRender>
      <!-- 自定义渲染器 End -->
    </scroll-view>
  </view>
</template>

<script>
import { waitForUserInfo, asyncdDelay, isObject, getQrCodeContent } from '@/utils/tools'
import { showLoading, hideLoading } from '@/utils/loading'

// 暂时放在分包加载，体积超了
import FindpageRender from '@/root-components/findpage-render'

export default {
  components: { FindpageRender },
  data() {
    return {
      content: [],
      selectBrand: '',
      // 名片信息
      callingCardInfo: {}
    }
  },
  methods: {
    // 获取名片信息和优惠宝用户信息
    async getBizcard() {
      try {
        const { status, data, message } = await this.$http('callingCard/getBizcard')
        if (!status) {
          uni.showToast({ title: message || '名片信息获取失败', icon: 'none' })
          return
        }
        if (data) {
          this.callingCardInfo = data
        }
      } catch (error) {
        console.error('名片获取', error)
      }
    },
    // 初始化套餐方案实例
    async initInstance(query) {
      this.selectBrand = query?.brand || 'brand_oppein'
      this.content = []
      const { status, data } = await this.$http(
        'pricePackage/getCustomPageInfo',
        {
          pageType: query?.pageType || 'discovery_page',
          brand: this.selectBrand,
          belongClassify: query?.belongClassify || '',
          status: query?.status || ''
        },
        {
          loading: '正在加载...'
        }
      )
      if (!status) {
        return
      }
      this.content = JSON.parse(data?.content || '[]')
      showLoading('正在加载...')
      await asyncdDelay(500)
      hideLoading()
    }
  },
  async onLoad(query) {
    if (query?.scene) {
      const sceneData = await getQrCodeContent(query.scene)
      if (isObject(sceneData)) {
        Object.entries(sceneData).forEach(([key, value]) => {
          query[key] = value
        })
      }
    }
    await waitForUserInfo()
    // 初始化页面实例
    await this.initInstance(query)
    // 获取名片
    this.getBizcard()
  }
}
</script>

<style scope lang="scss"></style>
