<template>
  <!-- 发票信息 -->
  <scroll-view scroll-y class="op-height-100 op-p-y-sm">
    <view class="card-panel op-p-x-lg op-p-y-sm" style="background: #fff">
      <div class="content-panel">
        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">发票号码</view>
            <view class="content op-flex-1">
              <view @longpress="$copyText(einvoiceInfo.serialNumber || '无')">{{ einvoiceInfo.serialNumber || '无' }}</view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" />

        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">销售方名称</view>
            <view class="content op-flex-1">
              <view @longpress="$copyText(einvoiceInfo.salePartyName || '无')">{{ einvoiceInfo.salePartyName || '无' }}</view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" />

        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">购买方名称</view>
            <view class="content op-flex-1">
              <view @longpress="$copyText(einvoiceInfo.buyPartyName || '无')">{{ einvoiceInfo.buyPartyName || '无' }}</view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" />

        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">价税合计</view>
            <view class="content op-flex-1">
              <view @longpress="$copyText(einvoiceInfo.amountTaxSum || '无')">{{ einvoiceInfo.amountTaxSum || '无' }}</view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" />

        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">备注</view>
            <view class="content op-flex-1">
              <view @longpress="$copyText(einvoiceInfo.remark || '无')">{{ einvoiceInfo.remark || '无' }}</view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" />

        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">开票时间</view>
            <view class="content op-flex-1">
              <view @longpress="$copyText(einvoiceInfo.invoiceDt ? formatDate(einvoiceInfo.invoiceDt, 'yyyy-MM-dd HH:mm:ss') : '无')">
                {{ einvoiceInfo.invoiceDt || '无' }}
              </view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" />

        <view class="cell">
          <view class="op-flex-between op-flex-y-center">
            <view class="label op-nowrap">发票状态</view>
            <view class="content op-flex-1">
              <view @longpress="$copyText(einvoiceInfo.status || '无')">{{ einvoiceInfo.status || '无' }}</view>
            </view>
          </view>
        </view>
        <u-line color="#EAEAEA" />

        <view class="cell">
          <view class="">
            <view class="label op-nowrap">附件</view>
            <view class="content op-flex-1">
              <view v-if="einvoiceInfo.attachments">
                <view class="attItem" v-for="(attItem, attIndex) in einvoiceInfo.attachments" :key="attIndex" style="padding: 10px 10px">
                  <view style="padding-top: 8px; padding-bottom: 6px">
                    <view style="text-align: left; width: 240px" @longpress="$copyText(attItem.name || '无')">
                      {{ attItem.name || '无' }}
                    </view>
                  </view>
                  <view class="btn">
                    <div class="preview" @click="onPreviewButton(attItem)">预览电子发票</div>
                    <div class="preview" @click="onShareButton(attItem)">转发电子发票</div>
                  </view>
                </view>
              </view>
              <div class="content" v-else>无</div>
            </view>
          </view>
        </view>
      </div>
    </view>
    <view style="height: 20rpx"></view>
  </scroll-view>
</template>
<script>
import { formatDate } from '@/utils/tools'
import { Confirm } from '@/utils/dialog'
export default {
  data() {
    return {
      einvoiceInfo: ''
    }
  },
  computed: {},
  methods: {
    formatDate,

    async getEinvoiceInfo() {
      if (!this.einvoiceId) {
        //this.$Toast('发票信息不存在')
        return
      }
      const { status, data } = await this.$http('finance/selectEinvoiceDetail', {
        id: this.einvoiceId
      })
      if (!status) {
        //this.$Toast('发票信息获取失败')
        return
      }
      this.einvoiceInfo = data
      //console.log('this.einvoiceInfo=', this.einvoiceInfo)
    },

    /* 转发文件 */
    async onShareButton(item) {
      if (!item.url) {
        return false
      }
      var previewFile = true
      const tmp = item.ossKey.split('/')
      const downloadedFileName = tmp[tmp.length - 1]
      if (!this.checkSuffix(downloadedFileName, ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf'])) {
        await this.downloadedFileConfirm(downloadedFileName)
        previewFile = false
      }

      uni.downloadFile({
        url: item.url, // 地址已打码，自己换个其他的地址（"https://www.xxxxx.com/file/测试通知.pdf"）
        success: function (res) {
          if (res.statusCode !== 200) {
            return false
          }
          const Path = res.tempFilePath //返回的文件临时地址，用于后面打开本地预览所用
          if (previewFile) {
            uni.shareFileMessage({
              filePath: Path,
              fileName: item.name,
              success() {
                console.log('转发文档成功')
              },
              fail: console.error
            })
          } else {
            wx.getFileSystemManager().saveFile({
              tempFilePath: Path,
              //wx.env.USER_DATA_PATH 是微信提供了一个用户文件目录给开发者，开发者对这个目录有完全自由的读写权限
              filePath: `${wx.env.USER_DATA_PATH}/${downloadedFileName}`,
              success(res) {
                //保存图片
                wx.saveImageToPhotosAlbum({
                  filePath: res.savedFilePath,
                  success(res) {
                    Alert('文件下载成功，请自行到文件管理器里面找到后重命名')
                    //这里可以出个弹窗，给用户提醒，让他去文件管理器里面找到后重命名
                  }
                })
              }
            })

            // Toast('文件已保存到文件系统，文件后缀不支持预览')
          }
        },
        fail: function (err) {
          console.error(err, 'wx.downloadFile fail err')
          Toast('下载失败')
        }
      })
    },

    /**
     * 预览附件
     * @param {Object} file 后端返回的文件信息
     */
    async onPreviewButton(item) {
      var fileUrl = ''
      if (!item.url) {
        return
      }
      fileUrl = item.url

      var previewFile = true
      const tmp = item.ossKey.split('/')
      const downloadedFileName = tmp[tmp.length - 1]
      if (!this.checkSuffix(downloadedFileName, ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf'])) {
        await this.downloadedFileConfirm(downloadedFileName)
        previewFile = false
      }

      uni.downloadFile({
        url: fileUrl, // 地址已打码，自己换个其他的地址（"https://www.xxxxx.com/file/测试通知.pdf"）
        success: function (res) {
          if (res.statusCode !== 200) {
            return false
          }
          const Path = res.tempFilePath //返回的文件临时地址，用于后面打开本地预览所用
          if (previewFile) {
            uni.openDocument({
              filePath: Path,
              showMenu: true,
              success: function (res) {
                console.log('打开成功')
              },
              fail: function (err) {
                console.error(err, 'wx.openDocument fail err')
                Toast('打开文件失败')
                // wx.getFileSystemManager()
              }
            })
          } else {
            wx.getFileSystemManager().saveFile({
              tempFilePath: Path,
              //wx.env.USER_DATA_PATH 是微信提供了一个用户文件目录给开发者，开发者对这个目录有完全自由的读写权限
              filePath: `${wx.env.USER_DATA_PATH}/${downloadedFileName}`,
              success(res) {
                //保存图片
                wx.saveImageToPhotosAlbum({
                  filePath: res.savedFilePath,
                  success(res) {
                    Alert('文件下载成功，请自行到文件管理器里面找到后重命名')
                    //这里可以出个弹窗，给用户提醒，让他去文件管理器里面找到后重命名
                  }
                })
              }
            })

            // Toast('文件已保存到文件系统，文件后缀不支持预览')
          }
        },
        fail: function (err) {
          console.error(err, 'wx.downloadFile fail err')
          Toast('下载失败')
        }
      })
    },
    checkSuffix(suffix = '', list = []) {
      let tmp = suffix.toLocaleLowerCase()
      if (tmp.includes('.')) {
        tmp = tmp.split('.')[1]
      }
      return list.includes(tmp)
    },
    downloadedFileConfirm(downloadedFileName) {
      return new Promise((resolve, reject) => {
        Confirm({
          title: '提示',
          content: `此文件[${downloadedFileName}]不支持预览，是否继续下载`,
          confirm: () => {
            resolve()
          },
          cancel: () => {
            reject()
          }
        })
      })
    }
  },
  async onLoad(query) {
    this.einvoiceId = query?.id || ''
    this.getEinvoiceInfo()
  }
}
</script>
<style lang="scss" scoped>
.card-panel {
  position: relative;

  & + .card-panel::before {
    content: '';
    display: block;
    position: absolute;
    left: 24rpx;
    right: 0;
    top: 0;
    height: 1rpx;
    background-color: #edeff5;
  }

  .title-panel {
    height: 74rpx;
    font-size: 28rpx;
    font-family: PingFangSC-Semibold, PingFang SC;
    font-weight: 600;
    color: #333333;
    line-height: 74rpx;
  }
  .collapse-panel {
    font-size: 24rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #93a4d0;
    line-height: 48rpx;
  }
  .cell {
    padding: 20rpx 18rpx 30rpx 18rpx;
    font-size: 26rpx;
    font-family: PingFangSC-Regular, PingFang SC;
    font-weight: 400;
    color: #333333;
    line-height: 44rpx;
    .content {
      word-break: break-all;
      text-align: right;
    }
  }
  .line {
    height: 1rpx;
    background-color: #edeff5;
  }
  .share-panel {
    display: flex;
    justify-content: center;
    height: 40px;
    text-align: center;
    margin-bottom: 20px;
    margin-top: 25px;
  }
  .share-button {
    border-radius: 50rpx;
    background: #3278ff;
    color: #fff;
    border: 1rpx solid #3278ff;
    font-size: 14px;
    font-weight: 500;
    width: 250px;
  }
  .label {
    width: 100px;
    font-size: 15px;
    font-weight: 600;
  }
  .preview {
    width: 128px;
    background: #3278ff;
    border-radius: 20px;
    color: #ffffff;
    text-align: center;
    line-height: 30px;
    font-size: 14px;
  }
  .btn {
    display: flex;
    justify-content: space-around;
    padding-top: 10px;
    padding-bottom: 10px;
  }
}
</style>
