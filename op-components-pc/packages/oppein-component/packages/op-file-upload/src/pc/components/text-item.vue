<template>
  <div class="op-text-item">
    <div v-for="(item, index) in value" :key="index" class="list">
      <i :class="['iconfont', 'item-icon', fileUploadBase.getFileIcon(item)]" @click="previewFile(index)"></i>
      <span class="item-name" @click="previewFile(index)">{{ fileUploadBase.handleName(item) }}</span>
      <el-progress v-if="showprogress(item)" :percentage="percentage(item.percentage)" :color="showColor(item)"></el-progress>
      <div class="item-tight">
        <i v-if="isPreview" class="el-icon-zoom-in zoom-in" @click="previewFile(index)"></i>
        <i v-if="isDownload" class="el-icon-download download" @click="handleDownload(item)"></i>
        <i v-if="isPause && !item.isPause && item.checkpointId" class="el-icon-video-pause pause" @click="handlePause(item)"></i>
        <i v-if="isPause && item.isPause && item.checkpointId" class="el-icon-video-play play" @click="handleRecover(item)"></i>
        <i v-if="isDelete" class="el-icon-delete delete" @click="deleteFile(index)"></i>
      </div>
    </div>
    <!-- 图片预览 -->
    <OpFilePCPreview
      v-if="showViewer"
      :initial-index="viewerIndex"
      :file-upload-base="fileUploadBase"
      :url-list="handleSrcList()"
      :file-list="value"
      :on-close="closeViewer"
    ></OpFilePCPreview>
  </div>
</template>
<script>
import OpFilePCPreview from '~pkg/op-file-pc-preview'
export default {
  name: 'TextItem',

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
    // 是否可删除
    isDelete: { type: Boolean, default: false },
    // 是否显示下载按钮
    isDownload: { type: Boolean, default: false },
    // 是否显示暂停
    isPause: { type: Boolean, default: false },
    // 是否显示预览
    isPreview: { type: Boolean, default: true }
  },

  data() {
    return {
      showViewer: false,
      viewerIndex: 0
    }
  },

  created() {},

  methods: {
    percentage(p) {
      return Number(((p || 0) * 100).toFixed(0))
    },
    // 预览
    previewFile(index) {
      if (!this.isPreview) return
      this.showViewer = true
      this.viewerIndex = index
    },
    deleteFile(index) {
      const currentFile = this.value[index]
      this.value.splice(index, 1)
      this.$emit('input', this.value)
      this.$forceUpdate()
      this.$emit('onRemove', currentFile, this.value)
    },
    // 下载
    handleDownload(item) {
      this.$emit('ossDownLoad', item)
    },
    // 暂停
    handlePause(item) {
      this.$emit('handlePause', item)
      this.$set(item, 'isPause', true)
    },
    // 恢复
    handleRecover(item) {
      this.$emit('handleRecover', item)
      this.$set(item, 'isPause', false)
    },
    // 处理当前数据scrList
    handleSrcList() {
      return this.value.reduce((cur, next) => {
        cur.push(this.fileUploadBase.handleSrc(next))
        return cur
      }, [])
    },
    // 关闭图片预览
    closeViewer() {
      this.showViewer = false
    },
    showprogress(item) {
      return item.uploadId
    },
    showColor(item) {
      let color = item.isPause ? '#e6a23c' : '#1989fa'
      return color
    }
  }
}
</script>

<style lang="postcss">
.op-text-item {
  .list {
    vertical-align: top;
    margin-right: 10px;
    padding: 5px 0;
    box-sizing: border-box;
    text-align: left;
    position: relative;
    cursor: pointer;
  }
  .item-tight {
    position: absolute;
    top: 5px;
    right: 5px;
    .delete {
      color: #ff3b30;
      margin-left: 8px;
    }
    .zoom-in,
    .download,
    .play,
    .pause {
      color: #fc9153;
    }
    .download,
    .play,
    .pause {
      margin-left: 8px;
    }
  }
  .item-icon {
    color: #fc9153;
    margin-right: 5px;
  }
  .item-name {
    color: #333333;
    font-size: 15px;
  }
}
</style>
