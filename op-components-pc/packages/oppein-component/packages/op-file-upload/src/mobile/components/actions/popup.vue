<template>
  <div class="action-popup">
    <van-popup
      v-model="show"
      v-loading="loading"
      position="bottom"
      close-on-popstate
      :close-on-click-overlay="!loading"
      element-loading-text="文件处理中"
      element-loading-spinner="el-icon-loading"
      @closed="closed"
    >
      <div class="action-popup__container">
        <div v-for="item of actionList" :key="item.type" class="action-popup__item" @click="uploadActions(item.type)">
          <div class="icons-wrap">
            <svg-icon :icon-class="item.svg" class="icon"></svg-icon>
          </div>
          <div class="text">{{ item.label }}</div>
        </div>
      </div>
    </van-popup>
  </div>
</template>
<script>
import { Popup } from 'vant'
import { chooseImage } from '@uni/image'
import { chooseVideo, chooseMedia } from '@uni/video'
import { isH5plus } from '@/helper/env'
import { wxChooseImage } from '@/libs/wxJsApi'
import PlusUplaod from '../../../core/plusUpload'
const appUploader = new PlusUplaod()
export default {
  name: 'ActionPopup',
  components: {
    [Popup.name]: Popup
  },
  props: {
    actionsType: {
      type: Array,
      default: () => ['camera', 'video', 'pickImg', 'pickVideo']
    },
    maxDuration: {
      type: Number,
      default: 15
    },
    acitonContent: {
      type: [Object, null],
      default: null
    }
  },
  data() {
    return {
      show: true,
      loading: false,
      checkWxChooseImage: false,
      maxLength: 9
    }
  },
  computed: {
    actionList() {
      const actionMap = {
        camera: {
          label: '拍照',
          type: 'camera',
          svg: 'takePhoto'
        },
        video: {
          label: '视频录像',
          type: 'video',
          svg: 'takeVideo'
        },
        pickImg: {
          label: '选择图片',
          type: 'pickImg',
          svg: 'album'
        },
        pickVideo: {
          label: '选择视频',
          type: 'pickVideo',
          svg: 'pickVideo'
        },
        pickMedia: {
          label: '选择文件',
          type: 'pickMedia',
          svg: 'filePackage'
        }
      }
      return (this.actionsType || []).reduce((prev, next) => {
        if (actionMap[next]) {
          prev.push(actionMap[next])
        }
        return prev
      }, [])
    }
  },
  methods: {
    async miniProgramAndWebUploader(type) {
      let fileInfo = {}
      if (type === 'camera') {
        fileInfo = await chooseImage({
          count: 1,
          sourceType: ['camera']
        })
      } else if (type === 'video') {
        fileInfo = await chooseVideo({
          count: 1,
          sourceType: ['camera'],
          compressed: true,
          maxDuration: this.maxDuration
        })
      } else if (type === 'pickImg') {
        fileInfo = await chooseImage({
          count: this.maxLength,
          sourceType: ['album']
        })
      } else if (type === 'pickVideo') {
        fileInfo = await chooseVideo({
          count: this.maxLength,
          sourceType: ['album'],
          compressed: true,
          maxDuration: this.maxDuration
        })
      } else if (type === 'pickMedia') {
        fileInfo = await chooseMedia({
          count: this.maxLength,
          sourceType: ['album'],
          compressed: true,
          maxDuration: this.maxDuration
        })
      }
      return fileInfo
    },
    async uploadActions(type) {
      let fileInfo = {}
      /**
       * fileInfo包含必须包含files
       * {files: [File]}
       */
      if (window && window.wx && !this.checkWxChooseImage) {
        // TODO: 配合useWx进行全局控制
        if (window && window.__wxConfig__) {
          this.checkWxChooseImage = true
        }
      }
      try {
        if (isH5plus()) {
          // 选择本地文件的时候，由于没办法监听手机的原生返回，所以这里不触发loading
          if (type === 'pickMedia') {
            fileInfo = await this.miniProgramAndWebUploader(type)
          } else {
            this.loading = true
            fileInfo.files = await appUploader.appCamera(type, 0, this.maxDuration)
          }
        } else if (this.checkWxChooseImage && (type === 'camera' || type === 'pickImg')) {
          // 只有拍照和选择图片才能使用
          // chooseImage校验通过才能调用wx.chooseImage
          let sourceType = ['camera']
          if (type.indexOf('pick') > -1) {
            sourceType = ['album']
          }
          fileInfo.files = await wxChooseImage(this.maxLength, {
            sourceType
          })
        } else {
          fileInfo = await this.miniProgramAndWebUploader(type)
        }
        this.$emit('returnValue', {
          status: true,
          data: fileInfo
        })
        this.loading = false
        this.show = false
      } catch (error) {
        this.$emit('returnValue', {
          status: false,
          data: error
        })
        this.loading = false
        this.show = false
      }
    },
    closed() {
      this.$emit('close')
    }
  }
}
</script>
<style lang="postcss" scope>
.action-popup {
  .loading-mask {
    width: 100%;
    height: 100vh;
    position: relative;
    z-index: 4000;
    opacity: 0.1;
    background-color: transparent;
  }
  &__container {
    padding: 1em 0;
    background-color: #efefef;
    display: flex;
    flex-wrap: wrap;
  }
  &__item {
    width: 25%;
    border-bottom: 1px solid #efefef;
    text-align: center;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    flex-shrink: 1;
    margin-bottom: 14px;
    .text {
      display: inline-block;
      font-size: 12px;
      text-align: center;
      width: 50px;
      margin-top: 4px;
    }
    .icons-wrap {
      width: 48px;
      height: 48px;
      line-height: 48px;
      text-align: center;
      border-radius: 12px;
      background-color: #fff;
      display: inline-block;
      .icon {
        font-size: 22px;
      }
    }
  }
}
</style>
