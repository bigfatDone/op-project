<template>
  <view>
    <view v-if="listType === 'text'">
      <view class="op-m-b-base op-color-999 op-font-sm" v-if="fileList.length === 0">暂未上传文件...</view>
      <view v-for="(file, index) in fileList" :key="index" class="op-m-b-base op-flex op-flex-y-center">
        <view class="op-flex-1 op-flex op-flex-column">
          <view class="op-flex-1 op-flex op-flex-y-center">
            <div class="file-icon op-m-r-sm">
              <sl-image
                v-if="checkSuffix(file.suffix, ['png', 'jpg', 'jpeg', 'gif'])"
                width="160rpx"
                height="160rpx"
                :src="file.url"
                :isPreview="true"
                :isPrivate="isPrivate"
                :previewImages="fileList.map((x) => x.url)"
              ></sl-image>
              <!-- <span class="iconfont icon-file-image" v-else-if="checkSuffix(file.suffix,['png', 'jpg', 'jpeg', 'gif'])"></span> -->
              <span class="iconfont icon-file-video" v-else-if="checkSuffix(file.suffix, ['avi', 'mp4'])"></span>
              <span class="iconfont icon-file-word" v-else-if="checkSuffix(file.suffix, ['doc', 'docx'])"></span>
              <span class="iconfont icon-file-excel" v-else-if="checkSuffix(file.suffix, ['xls', 'xlsx'])"></span>
              <span class="iconfont icon-file-ppt" v-else-if="checkSuffix(file.suffix, ['ppt', 'pptx'])"></span>
              <span class="iconfont icon-file-pdf" v-else-if="checkSuffix(file.suffix, ['pdf'])"></span>
              <span class="iconfont icon-file-txt" v-else-if="checkSuffix(file.suffix, ['txt'])"></span>
              <span class="iconfont icon-file-unknown" v-else></span>
            </div>
            <view class="op-flex-1">
              <text class="op-color-666 op-font-base" style="word-break: break-all">{{ file.name || `文件${index + 1}` }}</text>
            </view>
          </view>
          <view
            v-if="showDate && file && file.uploadDt"
            :style="{ textAlign: checkSuffix(file.suffix, ['png', 'jpg', 'jpeg', 'gif']) ? 'center' : 'left' }"
            style="font-weight: 300; font-size: 20rpx; color: #666666; padding-top: 6rpx"
          >
            更新时间： {{ file.uploadDt }}
          </view>
        </view>
        <view class="op-nowrap" v-if="!disabled">
          <view v-if="file.status === 'uploading'" class="op-flex op-flex-y-center">
            <u-loading-icon size="22" mode="circle" color="#999999" />
            <text class="op-color-999 op-font-sm">上传中</text>
          </view>
          <view v-else-if="file.status === 'failed'" class="op-flex op-flex-y-center">
            <u-icon name="close-circle" color="#999999" size="25" />
            <text class="op-color-999 op-font-sm">{{ item.message || '上传失败' }}</text>
          </view>
          <view v-else class="op-flex op-flex-y-center" @click="handleDelete({ index })">
            <u-icon name="trash" size="16" color="#999999"></u-icon>
            <text class="op-font-sm">删除</text>
          </view>
        </view>
        <view v-else class="op-flex op-flex-y-center">
          <view @click="onPreviewFile(file)" class="op-p-r-20" v-if="showFileName">
            <sl-icon name="liulan" size="19"></sl-icon>
          </view>
          <view @click="previewFile(file.url)">
            <sl-icon name="xiazai" size="19"></sl-icon>
          </view>
        </view>
      </view>
    </view>
    <view v-else-if="listType === 'custom'" class="custom-list op-flex op-flex-start op-flex-wrap" style="gap: 4rpx">
      <view v-for="(file, index) in fileList" :key="index" class="custom-list-item custom-preview-wrap op-m-b-base">
        <view>
          <view :style="{ width: judgSuffix(file.suffix) === 'VIDEO' || accept === 'video' ? '320rpx' : '160rpx', 'min-height': '160rpx' }">
            <view v-if="judgSuffix(file.suffix) === 'IMG'">
              <sl-image
                width="160rpx"
                height="160rpx"
                :src="file.url"
                :isPreview="true"
                :isPrivate="isPrivate"
                :previewImages="fileList.map((x) => x.url)"
              ></sl-image>
              <view
                v-if="showDate && file && file.uploadDt"
                style="font-weight: 300; font-size: 20rpx; color: #666666; text-align: center; padding-top: 6rpx"
              >
                {{ file.uploadDt }}
              </view>
            </view>
            <view v-else-if="judgSuffix(file.suffix) === 'VIDEO'">
              <video
                :style="{
                  width: judgSuffix(file.suffix) === 'VIDEO' || accept === 'video' ? '320rpx' : '160rpx',
                  height: '160rpx'
                }"
                :show-center-play-btn="true"
                :show-play-btn="true"
                :show-fullscreen-btn="true"
                :autoplay="false"
                object-fit="contain"
                :controls="true"
                :src="handlePath(file.url)"
              ></video>
              <view
                v-if="showDate && file && file.uploadDt"
                style="font-weight: 300; font-size: 20rpx; color: #666666; text-align: center; padding-top: 6rpx"
              >
                {{ file.uploadDt }}
              </view>
            </view>
            <view class="op-flex-xy-center op-flex-column" :style="{ height: '160rpx' }" v-else>
              <span class="iconfont icon-file-word" v-if="checkSuffix(file.suffix, ['doc', 'docx'])"></span>
              <span class="iconfont icon-file-excel" v-else-if="checkSuffix(file.suffix, ['xls', 'xlsx'])"></span>
              <span class="iconfont icon-file-ppt" v-else-if="checkSuffix(file.suffix, ['ppt', 'pptx'])"></span>
              <span class="iconfont icon-file-pdf" v-else-if="checkSuffix(file.suffix, ['pdf'])"></span>
              <span class="iconfont icon-file-txt" v-else-if="checkSuffix(file.suffix, ['txt'])"></span>
              <span class="iconfont icon-yiwen" v-else></span>
              <view style="font-size: 20rpx; color: #666666; text-align: center; padding-top: 6rpx; line-height: 1">{{ file.name }}</view>
              <view
                v-if="showDate && file && file.uploadDt"
                style="font-weight: 300; font-size: 20rpx; color: #666666; text-align: center; padding-top: 6rpx"
              >
                {{ file.uploadDt }}
              </view>
            </view>
            <view class="op-p-x-base" :class="{ 'op-p-b-base': !showDate }" v-if="!disabled">
              <view v-if="file.status === 'uploading'" class="op-flex op-flex-xy-center">
                <u-loading-icon size="18" mode="circle" color="#999999" />
                <text class="op-color-999 op-font-sm op-m-l-10">上传中</text>
              </view>
              <view v-else-if="file.status === 'failed'" class="op-flex op-flex-xy-center">
                <u-icon name="close-circle" color="#999999" size="25" />
                <text class="op-color-999 op-font-sm">{{ item.message || '上传失败' }}</text>
              </view>
              <view v-else class="op-flex op-flex-end" @click="handleDelete({ index })">
                <u-icon name="trash" size="16" color="#999999"></u-icon>
                <text class="op-font-sm">删除</text>
              </view>
            </view>
            <view v-else :class="{ 'op-p-x-base op-p-b-base op-flex op-flex-end': showDownload || showFileName }">
              <view @click="onPreviewFile(file)" class="op-p-r-20" v-if="showFileName">
                <sl-icon name="liulan" size="19"></sl-icon>
              </view>
              <view @click="previewFile(file.url)" v-if="showDownload">
                <sl-icon name="xiazai" size="19"></sl-icon>
              </view>
            </view>
          </view>
          <!-- <view class="op-nowrap custom-list-name">
            {{ file.name || `文件${index + 1}` }}
          </view> -->
        </view>
      </view>
    </view>
    <template v-if="!disabled || listType !== 'text'">
      <u-upload
        :fileList="fileShowList"
        :maxCount="maxCount"
        :disabled="disabled"
        :deletable="deletable"
        multiple
        :accept="accept"
        :capture="capture"
        :maxSize="maxSize"
        :maxDuration="maxDuration"
        :previewImage="listType === 'previewImage'"
        :width="width"
        :height="height"
        :customStyle="customStyle"
        :uploadText="uploadText"
        :showFileName="showFileName"
        @oversize="oversize"
        @afterRead="afterRead"
        @delete="handleDelete"
        @onPreviewFile="onPreviewFile"
      >
        <template v-if="!disabled">
          <view v-if="$slots.default || $slots.$default">
            <slot />
          </view>
          <view
            v-else
            class="u-upload__button op-flex op-flex-xy-center"
            :hover-class="!disabled ? 'u-upload__button--hover' : ''"
            hover-stay-time="150"
            :class="[disabled && 'u-upload__button--disabled']"
            :style="[
              {
                width: $u.addUnit(width),
                height: $u.addUnit(height)
              },
              customButtonStyleValue
            ]"
          >
            <u-icon :name="uploadIcon" size="26" :color="uploadIconColor"></u-icon>
            <text v-if="uploadText" class="u-upload__button__text">{{ uploadText }}</text>
          </view>
        </template>
      </u-upload>
      <view class="upload-tips" v-if="tipsText">
        {{ tipsText }}
      </view>
    </template>

    <view class="error-tips" v-if="failFileMessages.length > 0">
      <text class="error-text">上传失败信息：</text>
      <text class="error-item" v-for="err in failFileMessages" :key="JSON.stringify(err)">
        {{ (err && err.mergeText) || JSON.stringify(err) }}
      </text>
    </view>
  </view>
</template>

<script>
import { Confirm, Alert, Toast } from '@/utils/dialog'
import { uploadMultipleImage as uploadFilePublic, uploadErrorCollector } from '@/libs/alioss/uploadFilePublic'
import { uploadMultipleImage as uploadFileSpecial } from '@/libs/alioss/uploadFileSpecial'
import { handlePath, getFileviewPath } from '@/utils/tools'
import { IMAGE_SUFFIX, VIDEO_SUFFIX } from '@/utils/_var'

// 参考 https://uviewui.com/components/upload.html
const uploadMultipleImage = function (isPrivate) {
  return isPrivate ? uploadFileSpecial : uploadFilePublic
}
export default {
  props: {
    // 接受的文件类型, 可选值为all media image file video （默认 'image' ）
    // accept	接受的文件类型，file只支持H5（只有微信小程序才支持把accept配置为all、media）
    accept: {
      type: String,
      default: 'image'
    },
    // 图片或视频拾取模式，当accept为image类型时设置capture可选额外camera可以直接调起摄像头（默认 ['album', 'camera'] ）
    capture: {
      type: [String, Array],
      default: () => ['album', 'camera']
    },
    // 当accept为video时生效，拍摄视频最长拍摄时间，单位秒
    maxDuration: {
      type: Number,
      default: 60
    },
    // 是否开启图片多选，部分安卓机型不支持 （默认 false ）
    // multiple: {
    //   type: Boolean,
    //   default: false
    // },
    // 是否展示删除按钮（默认 true ）
    deletable: {
      type: Boolean,
      default: true
    },
    // 是否禁用（默认 false ）
    disabled: {
      type: Boolean,
      default: false
    },
    // 附件是否上传到私有库
    isPrivate: {
      type: Boolean,
      default: false
    },
    // 最大上传数量（默认 52 ）
    maxCount: {
      type: [String, Number],
      default: 10
    },
    // 文件大小限制，单位为byte
    maxSize: {
      type: [String, Number],
      default: Number.MAX_VALUE
    },
    // 显示已上传的文件列表
    value: {
      type: Array,
      default: () => []
    },

    // 上传区域的提示文字
    uploadText: {
      type: String,
      default: ''
    },
    // 内部预览图片区域和选择图片按钮的区域宽度（默认 80 ）
    width: {
      type: [String, Number],
      default: 80
    },
    // 内部预览图片区域和选择图片按钮的区域高度（默认 80 ）
    height: {
      type: [String, Number],
      default: 80
    },
    // 组件的样式，对象形式
    customStyle: {
      type: Object,
      default: () => ({})
    },
    // 上传区域的图标，只能内置图标
    uploadIcon: {
      type: String,
      default: 'camera-fill'
    },
    // 上传区域的图标的颜色，默认
    uploadIconColor: {
      type: String,
      default: '#D3D4D6'
    },

    // 预览模式：previewImage:预览图片, text:文件名列表, ''空字符串为不显示预览
    listType: {
      type: String,
      default: 'previewImage'
    },
    showDate: {
      type: Boolean,
      default: false
    },
    // 逻辑删除（墓碑状态）键值对：
    tombstonedKeyValue: {
      type: Array,
      // 如果需要逻辑删除，传入键值对例如['deleted', 1]则删除自动返回正确的值，默认判断为有id时启用逻辑删除。如需要更换主键，传入第三个参数。
      default: () => []
    },
    tipsText: {
      type: String,
      default: ''
    },
    showFileName: {
      type: Boolean,
      default: false
    },
    showDownload: {
      type: Boolean,
      default: true
    },
    uploadBefore: {
      type: Function,
      default: () => {}
    },
    customButtonStyle: {
      type: Object,
      default: () => ({})
    }
  },
  data() {
    return {
      // ossImgConfig: 'x-oss-process=image/resize,w_216',
      failFile: [], // 显示的fileList
      fileList: [], // 显示的fileList
      realList: [] // 真实的list
    }
  },
  computed: {
    fileShowList() {
      return this.fileList
    },
    failFileMessages() {
      const rs = []
      this.failFile.forEach((f) => {
        if (!rs.includes(f.err)) {
          rs.push(f.err)
        }
      })
      return rs
    },
    customButtonStyleValue() {
      return this.customButtonStyle || {}
    }
  },
  watch: {
    // 监听文件列表的变化，重新整理内部数据
    value: {
      immediate: true,
      handler() {
        this.formatFileList()
      }
    }
  },
  methods: {
    // 隐藏上传按钮时，开放手动触发上传方法
    startUpload() {
      this.$refs.myUpload.chooseFile()
    },
    handlePath,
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
    },
    onPreviewFile(item) {
      if (item.url && this.showFileName) {
        const previewUrl = getFileviewPath({ url: item.url })
        this.$jumpTo({
          name: 'h5',
          params: {
            page: encodeURIComponent(previewUrl)
          }
        })
      } else {
        return
      }
    },
    async previewFile(fileLink) {
      if (!fileLink) {
        return false
      }
      if (this.showFileName) {
        Alert(
          `请复制链接到浏览器下载 ${fileLink}`,
          () => {
            this.$copyText(fileLink)
          },
          '复制链接'
        )
        return
      }
      let previewFile = true

      const tmp = fileLink.split('/')
      const downloadedFileName = tmp[tmp.length - 1]
      if (!this.checkSuffix(downloadedFileName, ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'pdf'])) {
        // await this.downloadedFileConfirm(downloadedFileName)
        previewFile = false
        Alert(
          `微信不支持下载，请复制链接到浏览器下载 ${fileLink}`,
          () => {
            this.$copyText(fileLink)
          },
          '复制链接'
        )
        return
      }

      uni.showLoading()
      // 单次下载允许的最大文件为 200MB
      wx.downloadFile({
        url: fileLink, // 地址已打码，自己换个其他的地址（"https://www.xxxxx.com/file/测试通知.pdf"）
        success: function (res) {
          uni.hideLoading()
          if (res.statusCode !== 200) {
            return false
          }
          const Path = res.tempFilePath //返回的文件临时地址，用于后面打开本地预览所用
          if (previewFile) {
            wx.openDocument({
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
          uni.hideLoading()
          console.error(err, 'wx.downloadFile fail err')
          Toast('下载失败')
        }
      })
    },
    // 根据文件后缀判断属于什么类型
    // 目前只判断了视频、图片类型
    judgSuffix(suffix) {
      if (!suffix) {
        return ''
      }
      const fileExt = suffix.toLocaleUpperCase()
      const imgType = IMAGE_SUFFIX
      const videpType = VIDEO_SUFFIX
      let type = ''
      if (imgType.indexOf(fileExt) > -1) {
        type = 'IMG'
      } else if (videpType.indexOf(fileExt) > -1) {
        type = 'VIDEO'
      } else {
        type = fileExt
      }
      return type
    },
    checkSuffix(suffix = '', list = []) {
      let tmp = suffix.toLocaleLowerCase()
      if (tmp.includes('.')) {
        tmp = tmp.split('.')[1]
        if (tmp.includes('?')) {
          tmp = tmp.split('?')[0]
        }
      }
      return list.includes(tmp)
    },
    formatFileList() {
      this.realList = this.value.map((x) => {
        if (!this.isPrivate) {
          if (x.ossKey) {
            x.url = handlePath(x.ossKey)
          } else if (x.path) {
            x.url = handlePath(x.path)
          }
        }
        return x
      })
      this.fileList = this.realList.filter((x) => {
        if (this.tombstonedKeyValue.length >= 2) {
          const [key, value] = this.tombstonedKeyValue
          return x[key] !== value
        } else {
          return true
        }
      })
    },
    // 删除图片
    handleDelete(event) {
      Confirm({
        title: '提示',
        content: '您确定要删除此项吗？',
        confirm: () => {
          const file = this.fileList[event.index]
          if (this.tombstonedKeyValue.length >= 2) {
            // 存在逻辑删除逻辑
            const [key, value, idName] = this.tombstonedKeyValue
            const id = file[idName || 'id']
            if (id) {
              // 判断是否需要逻辑删除
              const index = this.realList.findIndex((x) => x[idName || 'id'] === id)
              this.realList[index][key] = value
            } else {
              const index = this.realList.findIndex((x) => x.url === file.url)
              this.realList.splice(index, 1)
            }
          } else {
            this.realList.splice(event.index, 1)
          }
          this.fileList.splice(event.index, 1)
          this.$emit('input', this.realList)
          this.$emit('changeImg', this.realList)
          this.$emit('delete', event)
          this.$emit('on-remove', event)
          // 抛出全部已删除事件 用于隐藏上传框。
          if (this.fileList.length === 0) {
            this.$emit('all-deleted', event)
          }
        }
      })
    },
    async oversize(file, lists, name) {
      const msg = `上传文件不能超过${Math.floor(this.maxSize / 1024 / 1024)}M`
      Toast(msg)
      uploadErrorCollector(file, { msg })
    },
    // 新增图片
    async afterRead(event, error) {
      // 拦截上传
      if (this.uploadBefore && typeof this.uploadBefore === 'function') {
        if (!this.uploadBefore(event)) {
          return false
        }
      }
      // console.log('afterRead error', error)
      // 当设置 mutiple 为 true 时, file 为数组格式，否则为对象格式
      const lists = [].concat(event.file)
      // const fileListLen = this.fileList.length
      lists.forEach((item) => {
        this.fileList.push({
          ...item,
          status: 'uploading',
          message: '上传中'
        })
      })

      if (this.fileList.length) {
        this.$emit('uploading', true)
      }

      const { successList, failList } = await uploadMultipleImage(this.isPrivate)({
        fileList: lists,
        sysPlatform: 'MTDS',
        businessType: 'sale-tool-frontend/files'
      })
      const afterUploadList = this.fileList.filter((x) => !x.status || x.status === 'success')
      if ((failList || []).length) {
        // 上传失败的埋点已封装在每个上传文件中。
        this.failFile = failList
        // 失败个数>0
        failList.forEach((x, i) => {
          console.error('upload error', i, x)
          let message = '上传失败'
          if (x.type === 'video' && x.duration > this.maxDuration) {
            message = '视频过长'
          }
          afterUploadList.push({
            ...x,
            status: 'failed',
            message
          })
        })
      }
      successList.forEach((x, i) => {
        const successFile = {
          ...x,
          suffix: x.ossKey ? x.ossKey.split('.')[1] : x.suffix,
          status: 'success',
          message: ''
        }
        afterUploadList.push(successFile)
        this.realList.push(successFile)
      })
      this.fileList = afterUploadList
      this.$emit('input', this.realList)
      this.$emit('changeImg', this.realList)
      this.$emit('on-uploaded', this.realList)
      this.$emit('fail-file', this.failFile)
      this.$emit('uploading', false)
    }
  }
}
</script>
<style lang="scss" scoped>
$u-upload-button-width: 80px !default;
$u-upload-button-height: $u-upload-button-width;
$u-upload-button-bgColor: rgb(244, 245, 247) !default;
$u-upload-button-border-radius: 2px !default;
// $u-upload-botton-margin: 0 8px 8px 0 !default;
$u-upload-botton-margin: 0 8px 8px 0 !default;
$u-upload-text-font-size: 11px !default;
$u-upload-text-color: $u-tips-color !default;
$u-upload-text-margin-top: 2px !default;
$u-upload-hover-bgColor: rgb(230, 231, 233) !default;
$u-upload-disabled-opacity: 0.5 !default;
.u-upload__button {
  width: $u-upload-button-width;
  height: $u-upload-button-height;
  background-color: $u-upload-button-bgColor;
  border-radius: $u-upload-button-border-radius;
  margin: $u-upload-botton-margin;
  /* #ifndef APP-NVUE */
  box-sizing: border-box;
  /* #endif */

  &__text {
    font-size: $u-upload-text-font-size;
    color: $u-upload-text-color;
    margin-top: $u-upload-text-margin-top;
  }

  &--hover {
    background-color: $u-upload-hover-bgColor;
  }

  &--disabled {
    opacity: $u-upload-disabled-opacity;
  }
}
.custom-preview-wrap {
  display: inline-block;
  border: 1px solid rgb(235, 236, 238);
}

.custom-list-item {
  overflow: hidden;
  background: rgb(244, 245, 246);
  position: relative;
  border-radius: 10rpx;
  display: flex;
  align-items: start;
  justify-content: center;
}
.custom-list-name {
  font-size: 20rpx;
  font-weight: 400;
  background: rgba($color: #000000, $alpha: 0.5);
  color: #fff;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}
.upload-tips {
  background: #ecf4ff;
  color: #547ce0;
  font-size: 22rpx;
  font-weight: 400;
  padding: 12rpx;
}
.error-tips {
  background: $u-type-error-light;
  color: $u-type-error;
  font-size: 22rpx;
  font-weight: 400;
  padding: 12rpx;
  .error-item {
    display: inline-block;
    margin-right: 8rpx;
  }
}
</style>
