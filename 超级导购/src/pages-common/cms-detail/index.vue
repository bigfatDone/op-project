<template>
  <view class="safe-padding-bottom detail-content">
    <!-- 处理素材模块组件 兼容各种平台过来的数据结构🤮 -->
    <MaterialContentCms ref="materialContentRef" v-if="detail.id" :materialDetail="detail"></MaterialContentCms>
  </view>
</template>
<script>
import { handlePath } from '@/utils/tools.js'
import { Alert } from '@/utils/dialog'

import MaterialContentCms from '@/root-components/material-content-cms'

export default {
  components: { MaterialContentCms },
  data() {
    return {
      // cms详情ID
      cmsDetailId: '',
      // 素材详情
      detail: null,
      biType: ''
    }
  },
  methods: {
    handlePath(path = '', process) {
      return handlePath(path, process, true)
    },
    // 获取CMS文章详情展示
    async getCmsQueryCommonInfoById(cmsDetailId) {
      if (!cmsDetailId) {
        Alert('文章不存在', () => {
          this.$back()
        })
        return
      }
      try {
        const { status, data } = await this.$http('home/cmsQueryCommonInfoById', { id: cmsDetailId }, { hasToast: false })
        if (!status) {
          return
        }

        if (data?.title) {
          uni.setNavigationBarTitle({
            title: data.title
          })
        }
        this.detail = data || {}
      } catch (error) {
        console.error('getCmsQueryCommonInfoById error', error)
      }
    },
    // 去下载页
    toDownload() {
      this.$refs.materialContentRef.toDownload()
    }
  },
  onLoad(query) {
    this.cmsDetailId = query?.id
    this.biType = query.biType || 'cms-detail'
    this.getCmsQueryCommonInfoById(this.cmsDetailId)
  }
}
</script>
<style lang="scss" scoped></style>
