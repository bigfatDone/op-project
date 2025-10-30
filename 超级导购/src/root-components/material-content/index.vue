<template>
  <view class="op-components__material-content">
    <div class="container">
      <template v-if="h5Content">
        <HtmlJsonParse :content="h5Content"></HtmlJsonParse>
      </template>
      <template v-if="h5Url">
        <web-view :src="h5Url" />
      </template>
      <div v-else class="op-font-28 op-color-666">
        <view v-if="content.isJSON">
          <view v-if="content.content && content.content.length">
            <view v-for="(item, index) in content.content" :key="index">
              <template v-if="(item.type === 'imageWithUrl' || item.type === 'images') && item.images && item.images.length">
                <sl-image-custom
                  width="100%"
                  v-for="(iitem, iindex) in item.images"
                  mode="widthFix"
                  :src="iitem.url"
                  :previewImages="previewImages"
                  :isPreview="true"
                  :watermark="true"
                  :watermarkImage="mpCodeUrl"
                  :key="iindex"
                ></sl-image-custom>
              </template>
              <view v-if="item.type === 'video' && item.video && item.video.length">
                <sl-video
                  videoWidth="750rpx"
                  v-for="(vitem, vindex) in item.video"
                  :isShow="true"
                  :src="vitem.url"
                  :key="vindex"
                ></sl-video>
              </view>
              <template v-if="item.type === 'context'">
                <view
                  class="material-content-text"
                  v-for="(citem, cindex) in item.context"
                  :key="cindex"
                  @longpress="$copyText(citem, '详情')"
                >
                  <text :decode="true" :user-select="false">{{ citem }}</text>
                </view>
              </template>
            </view>
          </view>
          <view v-if="content.loopImageList && content.loopImageList.length">
            <view v-for="(item, index) in content.loopImageList" :key="index">
              <sl-image-custom
                v-if="isImage(item.ossKey)"
                width="100%"
                mode="widthFix"
                isPreview
                :watermark="true"
                :previewImages="previewImages"
                :src="handlePathV2(item.ossKey)"
              ></sl-image-custom>
              <video v-if="isVideo(item.ossKey)" :src="handlePathV2(item.ossKey)" style="width: 100%; height: 560rpx"></video>
            </view>
          </view>
        </view>
      </div>
    </div>
  </view>
</template>
<script>
/**
 * 素材content解析组件
 */

import {
  handlePath,
  handlePathV2,
  isJSON,
  isArray,
  getStrUrl,
  isObject,
  objectToQuery,
  removeURLParameter,
  getQrCodeCreate,
  isImage,
  isVideo
} from '@/utils/tools.js'
import { IMAGE_SUFFIX, VIDEO_SUFFIX } from '@/utils/_var'
import { getCurrentPageParam } from '@/utils/uniapi'
import env from '@/utils/env'
import { extractRichtextVideoUrls } from '@/root-components/static/template-parser-utils'
import HtmlJsonParse from '@/root-components/html-json-parse'
export default {
  components: { HtmlJsonParse },
  props: {
    // 素材内容
    materialDetail: {
      type: [String, Object, Array],
      default: null
    },
    // 分享数据
    shareData: {
      type: Object,
      default: null
    },
    biType: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      ossProcess: 'x-oss-process=image/resize,w_512',
      content: {
        isJSON: false,
        content: ''
      },
      // H5嵌入处理
      h5Content: '',
      // H5url处理
      h5Url: '',
      // 所有预览图片的集合
      previewImages: [],
      mpCodeUrl: '',
      showDownload: false
    }
  },
  computed: {
    marketClassify() {
      const pageParam = getCurrentPageParam() || {}
      return pageParam?.marketClassify
    }
  },
  async mounted() {
    await this.initMaterial()
    await this.initMpCodeUrl()
    this.handleAllImageVideo()
  },
  methods: {
    isImage,
    isVideo,
    initMaterial() {
      if (!this.materialDetail.id) {
        return
      }
      // 因为分享的原因公众号的文章也要在这时显示，而判断是公众号文章的字段存在extendInfo里，需要先拿出来判断是不是公众号文章
      const extendInfo = this.materialDetail.extendInfo || ''
      const extendInfoObj = extendInfo && JSON.parse(extendInfo)
      if (extendInfoObj.navigateType && extendInfoObj.navigateType === 'H5') {
        if (extendInfoObj?.h5Content) {
          this.h5Content = this.handleContent(extendInfoObj.h5Content)
        } else if (extendInfoObj?.h5url || extendInfoObj?.jumpHref) {
          const _h5url = extendInfoObj?.h5url || extendInfoObj?.jumpHref
          this.judga720Url(_h5url)
          return
        }
      } else {
        const materialContent = this.materialDetail.content || extendInfo
        if (isJSON(materialContent)) {
          let content = JSON.parse(materialContent)
          const oneClass = content?.oneClass
          const contentVideo = content?.video
          if (oneClass) {
            content = Object.keys(content.oneClass).reduce(
              (prev, next) => {
                const attachmentFiles = oneClass[next]?.value?.attachmentFiles || []
                const context = oneClass[next]?.value?.context || ''
                const files = attachmentFiles.reduce(
                  (prev1, next1) => {
                    const suffix = next1.url && next1.url.split('.').pop().toLocaleUpperCase()
                    if (IMAGE_SUFFIX.includes(suffix)) {
                      prev1.images.push({ url: next1.url })
                      if (!this.previewImages.includes(next1.url)) {
                        this.previewImages.push(next1.url)
                      }
                    }
                    if (VIDEO_SUFFIX.includes(suffix)) {
                      prev1.video.push({ url: next1.url })
                    }
                    return prev1
                  },
                  { images: [], video: [] }
                )
                prev.images.push(...files.images)
                prev.video.push(...files.video)
                prev.context.push(context)
                return prev
              },
              { images: [], video: [], context: [] }
            )
            const { images, video, context } = content
            content = [
              { type: 'images', images },
              { type: 'video', video },
              { type: 'context', context }
            ]
          } else if (contentVideo) {
            content = [{ type: 'video', video: contentVideo ? [{ url: this.handlePath(contentVideo) }] : [] }]
          }
          if (isObject(content) && content.h5Content) {
            this.h5Content = this.handleContent(content.h5Content)
          } else if (isObject(content) && content.jumpHref) {
            this.judga720Url(content.jumpHref)
          } else {
            this.content = {
              isJSON: true
            }
            if (content.loopImageList) {
              this.content.loopImageList = content.loopImageList
            } else {
              content.forEach((item) => {
                if (!item.type) {
                  if (item.image && isJSON(item.image)) {
                    item.type = 'images'
                    item.images = JSON.parse(item.image).map((iitem) => {
                      iitem.url = this.handlePath(iitem.url, 1024)
                      return iitem
                    })
                  }
                  if (item.video && isJSON(item.video)) {
                    item.type = 'video'
                    item.video = JSON.parse(item.video).map((iitem) => {
                      iitem.url = this.handlePath(iitem.url, 1024)
                      return iitem
                    })
                  }
                } else if (item?.type === 'onlytext') {
                  item.type = 'context'
                  item.context = [item.content]
                }
              })
              this.content.content = content
            }
            console.log('this.content', this.content)
          }
        } else {
          this.h5Content = this.handleContent(materialContent)
        }
        if (!this.h5Content) {
          this.showDownload = true
          this.$emit('showDownload')
        }
        if (this.content.isJSON) {
          if (this.content.loopImageList) {
            const contentList = this.content?.loopImageList || []
            contentList.forEach((item) => {
              if (!this.previewImages.includes(item.ossKey) && isImage(item.ossKey)) {
                this.previewImages.push(item.ossKey)
              }
            })
          } else {
            const contentList = this.content?.content || []
            contentList.forEach((item1) => {
              const images = item1?.images || []
              images.forEach((item2) => {
                if (!this.previewImages.includes(item2.url)) {
                  this.previewImages.push(item2.url)
                }
              })
            })
          }
        }
      }

      if (this.materialDetail?.name) {
        uni.setNavigationBarTitle({
          title: this.materialDetail?.name
        })
      }
    },
    judga720Url(url) {
      const _url = url.includes('?') ? `${url}&marketClassify=${this.marketClassify}` : `${url}?marketClassify=${this.marketClassify}`
      if (url.includes('www.1pano.com')) {
        const h5params = objectToQuery({
          fromApplication: 'sale-tool',
          pageUrl: encodeURIComponent(_url),
          marketClassify: this.marketClassify
        })
        const tmp = `${env.aiUrl}/public/#/pages/public/720?${h5params}`
        const page = encodeURIComponent(tmp)
        this.$jumpTo({
          name: 'h5',
          type: 'redirectTo',
          params: {
            page,
            showHeader: 'yes',
            title: this?.caseDetail?.name || '案例',
            opCollectId: 'sale-tool-page-h5-VRzhanting'
          }
        })
      } else {
        this.h5Url = url
      }
    },
    handlePath(path = '', process) {
      return handlePath(path, process, true)
    },
    handlePathV2(path, size = 1024) {
      return handlePathV2({ path, process: size, ossIsPro: false, ossIsCdn: true })
    },
    handleContent(str) {
      if (!str) {
        return str
      }
      let _str = str
      // 讲图片的压缩配置去掉
      _str = _str.replace(/<img [^>]*src=['"]([^'"]+)[^>]*>/gi, function (match, capture) {
        return match.replace(capture, removeURLParameter(capture))
      })
      _str = _str.replace('661px', '100%') || ''
      _str = _str.replace(/<img.*?(?:>|\/>)/g, (matchStr) => {
        return matchStr.replace(/\height.*?\;/g, 'height:auto;')
      })
      _str = _str.replace(/<img src=\"\/\//g, '<img mode="widthFix" src="https://')
      _str = _str.replace(/<img/g, '<img style="width:100%;height:auto;display:flex"')
      _str = _str.replace(/<p class="op-align-center"/g, '<p style="text-align: center;"')
      _str = _str.replace(
        /<video class="ql-video" width="100%" style="width:100%/g,
        '<video class="ql-video" width="100%" style="width:100%;height:225px;display:block'
      )
      _str = _str.replace(
        /<section style="display: inline-block;vertical-align: middle;width: 50%;/g,
        '<section style="display: inline-block;vertical-align: middle;width: 100%;'
      )
      // 去掉视频号标签，避免解析出错
      _str = _str.replace(/<mp-common-videosnap ([\s\S]*?)<\/mp-common-videosnap>/g, '')
      _str = _str.replace(/<a /g, '<div ')
      _str = _str.replace(/\/a>/g, 'div>')
      // 如果是连续的配置 可能会存在图片打不开的情况
      _str = _str.replaceAll('/noimgwechat_game_small', '')
      return _str
    },
    // 处理所有图片、视频
    handleAllImageVideo() {
      if (!this.showDownload) {
        this.$storage.removeItem('downloadIV')
        this.$storage.removeItem('downloadIVMpCodeUrl')
        this.$storage.removeItem('downloadIVMpOptions')
        return
      }
      const urlArr = []
      let content = this.content?.content || this.content?.loopImageList
      if (this.materialDetail?.url) {
        urlArr.push(this.materialDetail?.url)
      }
      if (!isArray(content)) {
        const dataList = getStrUrl(content) || []
        content = [
          {
            images: dataList.map((item) => {
              return { url: item }
            })
          }
        ]
      }
      if (this.content.loopImageList) {
        content.forEach((item) => {
          urlArr.push(item.ossKey)
        })
      } else {
        content.forEach((item) => {
          item.images &&
            item.images.forEach((iitem) => {
              iitem.url && urlArr.push(iitem.url)
            })
          item.video &&
            item.video.forEach((vitem) => {
              vitem.url && urlArr.push(vitem.url)
            })
        })
      }
      const videoList = extractRichtextVideoUrls(this.h5Content)
      this.$storage.setItem('downloadIV', [...new Set([...urlArr, ...videoList])])
      this.$storage.setItem('downloadIVMpCodeUrl', this.mpCodeUrl)
      const _options = getCurrentPageParam() || {}
      _options.businessType = ''
      _options.marketClassify = this.marketClassify
      _options.shareData = this.shareData
      if (this.biType) {
        _options.biType = this.biType
      }
      this.$storage.setItem('downloadIVMpOptions', _options)
    },
    // 去下载页
    toDownload() {
      this.handleAllImageVideo()
      this.$jumpTo({
        name: 'download-image-video',
        params: {
          marketClassify: this.marketClassify
        }
      })
    },
    // 初始化小程序二维码
    async initMpCodeUrl() {
      if (!this.shareData) {
        return
      }
      const qrcodeRes = await getQrCodeCreate(this.shareData)
      if (qrcodeRes.qrcodeUrl) {
        this.mpCodeUrl = qrcodeRes.qrcodeUrl
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.op-components__material-content {
  padding-bottom: 35px;
  .material-content-text {
    font-size: 26rpx;
    font-weight: 400;
    padding: 12rpx 24rpx;
    color: #333;
    background-color: #fff;
  }
}
</style>
