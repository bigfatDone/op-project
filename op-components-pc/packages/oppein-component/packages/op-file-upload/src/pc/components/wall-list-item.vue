<template>
  <div class="op-wall-list-item">
    <div v-for="(item, index) of previewList" :key="index" class="list" :style="{ width: `${uploadSize}px`, height: `${uploadSize}px` }">
      <div class="item-list-group">
        <img
          v-if="fileUploadBase.judgSuffix(item) === 'IMG'"
          class="item-img"
          :src="
            fileUploadBase.handleSrc(item, {
              compress: true
            })
          "
        />
        <video v-else-if="fileUploadBase.judgSuffix(item) === 'VIDEO'" :src="fileUploadBase.handleSrc(item)" class="item-video" controls="true">
          您的浏览器不支持视频播放
        </video>
        <i
          v-else-if="fileUploadBase.judgSuffix(item) !== 'VIDEO'"
          :style="{ 'font-size': `${uploadSize / 4}px` }"
          :class="['iconfont', 'item-icon', fileUploadBase.getFileIcon(item)]"
        ></i>
      </div>
      <div class="item-name" @click="handleFileNameClick(item, index)">
        <el-tooltip effect="dark" :content="`${fileUploadBase.handleName(item)}${hasOnFileNameClickFunction ? '' : '(点击名称可下载)'}`" placement="top">
          <div class="op-nowrap op-pointer">{{ fileUploadBase.handleName(item) }}</div>
        </el-tooltip>
      </div>
      <div class="item-btn-group">
        <i class="el-icon-zoom-in zoom-in" @click="previewFile(index)"></i>
        <i v-if="isCanDownload(item)" class="el-icon-download download" @click="handleDownload(item)"></i>
        <i v-if="isCanDelete(item)" class="el-icon-delete delete" @click="deleteFile(index)"></i>
      </div>
    </div>
    <div></div>

    <!-- 图片预览 -->
    <OpFilePCPreview
      v-if="showViewer"
      :initial-index="viewerIndex"
      :file-upload-base="fileUploadBase"
      :url-list="urlList"
      :file-list="previewList"
      :on-close="closeViewer"
    ></OpFilePCPreview>
  </div>
</template>
<script>
import OpFilePCPreview from '~pkg/op-file-pc-preview'
export default {
  name: 'OpWallListItem',

  components: { OpFilePCPreview },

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
      viewerIndex: 0,
      text: []
    }
  },
  computed: {
    previewList() {
      // console.log('wall-list-item.vue', JSON.stringify(this.value, null, 8))
      const list = (this.value || []).map((item) => {
        return { ...item }
      })
      this.$forceUpdate()
      return list
    },
    urlList() {
      return this.previewList.reduce((cur, next) => {
        const _newItem = { ...next }
        cur.push(this.fileUploadBase.handleSrc(_newItem))
        return cur
      }, [])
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
    isCanDownload(item) {
      if (item.hasOwnProperty('isDownload')) {
        return item.isDownload
      }
      return this.isDownload
    },
    // 预览
    previewFile(index) {
      this.showViewer = true
      this.viewerIndex = index
    },
    // 删除
    deleteFile(index) {
      let newValue = this.value
      const currentFile = newValue[index]
      newValue.splice(index, 1)
      this.$emit('onRemove', currentFile, newValue)
      this.$emit('input', newValue)
    },
    // 下载
    handleDownload(item) {
      if (this.isCanDownload(item)) {
        this.$emit('ossDownLoad', item)
      }
    },
    handleFileNameClick(item, index) {
      if (this.hasOnFileNameClickFunction) {
        this.onFileNameClick(this.value[index], index)
      } else if (this.isCanDownload(item)) {
        this.$emit('ossDownLoad', item)
      }
    },
    // 关闭图片预览
    closeViewer() {
      this.showViewer = false
    }
  }
}
</script>

<style lang="postcss" scoped>
.op-wall-list-item {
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
  .item-list-group {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
  }
  .item-img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 4px;
  }
  .item-btn-group {
    position: absolute;
    top: 0;
    right: 0;
    left: 0;
    padding: 8px 5px;
    display: flex;
    justify-content: space-evenly;
    background-color: rgba(0, 0, 0, 0.5);
    .delete,
    .zoom-in,
    .download {
      font-size: 18px;
    }
    .delete {
      color: #fff;
      margin-left: 8px;
    }
    .zoom-in {
      color: #fff;
    }
    .download {
      color: #fff;
      margin-left: 8px;
    }
  }
  .item-icon {
    line-height: 100px;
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
  /* img-preview 组件下的IMAGE、VIDEO适配 */
  .img-container,
  .item-video {
    width: 100%;
    height: 100%;
  }
}
</style>
