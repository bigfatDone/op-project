<template>
  <div class="op-mobile-wall-list">
    <div v-for="(item, index) in value" :key="index" class="list" :style="{ width: `${uploadSize}px`, height: `${uploadSize}px` }">
      <div v-loading="item.uploading" class="item-view" element-loading-text="上传中" element-loading-spinner="el-icon-loading">
        <img
          v-if="fileUploadBase.judgSuffix(item) === 'IMG'"
          :key="index"
          class="item-img"
          :src="fileUploadBase.handleSrc(item, { compress: true })"
          @click="handlePreviewImg(item)"
        />
        <div v-else-if="fileUploadBase.judgSuffix(item) === 'VIDEO'" class="item-video" @click="handlePreviewFile(item, 'video')">
          <svg-icon icon-class="video"></svg-icon>
        </div>
        <div v-else-if="fileUploadBase.judgSuffix(fileUploadBase.handleSrc(item)) !== 'VIDEO'" class="item-file" @click="handlePreviewFile(item, 'file')">
          <svg-icon icon-class="file"></svg-icon>
        </div>
      </div>
      <template v-if="!item.uploading">
        <div class="item-name" @click.stop="handleFileNameClick(item, index)">
          <div class="op-nowrap op-pointer">{{ fileUploadBase.handleName(item) }}</div>
        </div>
        <div class="item-btn-group">
          <div v-if="isCanDelete(item)" class="delete" @click="deleteFile(index)">
            <svg-icon icon-class="close" class="icons"></svg-icon>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>
<script>
import { ImagePreview } from 'vant'
import { baseUrlInst } from '~pkg/request-server'
import PreviewPopup from './preview/index'
export default {
  name: 'OpWallListItem',
  props: {
    // 文件list
    value: { type: Array, default: () => [] },
    // 配置项
    fileUploadBase: {
      type: Object,
      default: () => {
        return {}
      }
    },
    // size
    uploadSize: { type: String, default: '108px' },
    // 是否可删除
    isDelete: { type: Boolean, default: false },
    // 是否显示下载按钮
    isDownload: { type: Boolean, default: false },
    // 文件名称点击回调
    onFileNameClick: {
      type: [Function, null],
      default: null
    }
  },
  data() {
    return {
      showViewer: false,
      viewerIndex: 0
    }
  },
  computed: {
    imgList() {
      return (this.value || []).filter((item) => this.fileUploadBase.judgSuffix(item) === 'IMG')
    },
    hasOnFileNameClickFunction() {
      return this.onFileNameClick && typeof this.onFileNameClick === 'function'
    }
  },
  methods: {
    isCanDelete(item) {
      if (item.hasOwnProperty('isDelete')) {
        return item.isDelete
      }
      return this.isDelete
    },
    // 预览图片
    handlePreviewImg(item) {
      const index = this.imgList.findIndex((i) => i.ossKey === item.ossKey)
      ImagePreview({
        images: this.imgList.map((img) => (img.url.indexOf('http') !== -1 ? img.url : `${baseUrlInst.getBaseUrl().cdnPath}${img.path}`)),
        startPosition: index
      })
    },
    // 预览附件
    handlePreviewFile(item, type) {
      let _url = type === 'file' ? this.fileUploadBase.openPreview(item, false) : this.fileUploadBase.handleSrc(item)
      const _name = this.fileUploadBase.handleName(item)
      PreviewPopup({
        url: _url,
        fileName: _name,
        type
      })
    },
    // 删除
    deleteFile(index) {
      let newValue = this.value
      const currentFile = newValue[index]
      newValue.splice(index, 1)
      this.$emit('onRemove', currentFile, newValue)
      this.$emit('input', newValue)
    },
    handleFileNameClick(item, index) {
      if (this.hasOnFileNameClickFunction) {
        this.onFileNameClick(this.value[index], index)
      }
    }
  }
}
</script>

<style lang="postcss" scope>
.op-mobile-wall-list {
  line-height: 1.4em;
  display: inline-block;
  .list {
    display: inline-block;
    vertical-align: top;
    margin-right: 10px;
    margin-bottom: 10px;
    padding: 5px;
    box-sizing: border-box;
    border: 1px dashed #c0ccda;
    background-color: #fbfdff;
    border-radius: 6px;
    text-align: center;
    position: relative;
    cursor: pointer;
    overflow: hidden;
  }
  .item-view {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
  }
  .item-file {
    font-size: 30px;
  }
  .item-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 4px;
  }
  .item-video {
    font-size: 30px;
  }
  .item-btn-group {
    position: absolute;
    top: 0px;
    right: 0px;
    .delete {
      font-size: 16px;
      .icons {
        background-color: rgba(0, 0, 0, 0.5);
        border-radius: 50%;
      }
    }
  }
  .item-name {
    bottom: 0px;
    padding: 0 5px;
    position: absolute;
    left: 0px;
    right: 0px;
    background-color: rgba(0, 0, 0, 0.5);
    color: #ffffff;
    font-size: 12px;
    white-space: nowrap;
    text-overflow: ellipsis;
    overflow: hidden;
  }
}
</style>
