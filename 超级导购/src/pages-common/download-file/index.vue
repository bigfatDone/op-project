<!--
 * @Author: 周旭炽 zxuchi@163.com
 * @Date: 2024-04-11 16:12:56
 * @LastEditors: 周旭炽 zxuchi@163.com
 * @LastEditTime: 2025-10-10 10:33:27
 * @FilePath: \sale-tool-frontend\src\pages-common\download-file\index.vue
-->
<template>
  <view class="main">
    <div v-if="isExistFile">已生成下载任务 请查收您浏览器文件下载进度</div>
  </view>
</template>

<script>
import env from '@/utils/env'

export default {
  data() {
    return {
      userId: '',
      fileId: '',
      fileName: '',
      isExistFile: false
    }
  },
  methods: {
    async download() {
      uni.request({
        url: `${process.env.VUE_APP_API_GATEWAY}/mcs/anonymous/file/download`,
        responseType: 'arraybuffer', //这里记得设置响应数据格式
        header: {
          AppCode: env.appCode,
          SubAppCode: env.subAppCode
        },
        data: {
          userId: this.userId,
          fileId: this.fileId
        },
        success: (response) => {
          if (!response) {
            uni.showToast({
              title: '下载失败',
              duration: 2000
            })
          }
          this.isExistFile = true
          //fileData是后端返回的文件流
          const fileData = response.data
          //创建blob数据流，并用a标签来下载
          const blob = new Blob([fileData])
          const url = window.URL.createObjectURL(blob)
          this.createDownloadLink(url)
        },
        fail: (err) => {
          console.log(err)
        }
      })
    },
    // 创建下载链接
    createDownloadLink(fileUrl) {
      return fetch(fileUrl).then((res) =>
        res.blob().then((blob) => {
          const a = document.createElement('a')
          const url = window.URL.createObjectURL(blob)
          a.href = url
          a.download = this.fileName
          a.click()
          window.URL.revokeObjectURL(url)
          return true
        })
      )
    }
  },
  async onLoad(query) {
    this.userId = query.userId
    this.fileId = query.fileId
    this.fileName = query.fileName
    if (this.fileId) {
      if (!query.userId || !query.fileId) {
        return
      }
      this.download()
    } else if (query.filePath) {
      this.isExistFile = true
      if (query.filePath.includes('http')) {
        let filePath = decodeURIComponent(query.filePath)

        // 拼接私有库文件签名参数
        if (query['security-token']) {
          filePath = `${filePath}&security-token=${encodeURIComponent(query['security-token'])}`
        }
        if (query['Signature']) {
          filePath = `${filePath}&Signature=${encodeURIComponent(query['Signature'])}`
        }

        this.createDownloadLink(filePath)
      } else {
        this.createDownloadLink(`${env.ossCdnUrl}/${query.filePath}`)
      }
    }
  }
}
</script>
<style lang="scss" scoped>
.main {
  padding: 30px;
  width: 100vw;
  min-height: 100vh;
  font-size: 18px;
}
</style>
