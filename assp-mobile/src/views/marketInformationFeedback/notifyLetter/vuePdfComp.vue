<template>
  <div>
    <div class="pdf-container" :style="{ height: `${pdfHeight}px` }">
      <div class="pdf-toolbar">
        <div class="toolbar-left">
          <el-button-group>
            <el-button size="mini" @click="prevPage" :disabled="pdfParams.pageNum <= 1">
              <i class="el-icon-arrow-left"></i>
            </el-button>
            <el-button size="mini" @click="nextPage" :disabled="pdfParams.pageNum >= pdfParams.totalPageNum">
              <i class="el-icon-arrow-right"></i>
            </el-button>
          </el-button-group>
          <span class="page-info">{{ pdfParams.pageNum }} / {{ pdfParams.totalPageNum }}</span>
        </div>
        <div class="toolbar-right">
          <el-button-group>
            <el-button size="mini" @click="zoomOut" :disabled="scale <= 0.5">
              <i class="el-icon-zoom-out"></i>
            </el-button>
            <el-button size="mini" @click="zoomIn" :disabled="scale >= 2">
              <i class="el-icon-zoom-in"></i>
            </el-button>
          </el-button-group>
        </div>
      </div>
      <div class="pdf-viewer">
        <vuePdfJs        
          :src="pdfUrl"
          :page="pdfParams.pageNum"
          :scale="scale"
          @num-pages="pdfParams.totalPageNum = $event"
          @page-loaded="pageLoaded"
          :style="{ transform: `scale(${scale})`, transformOrigin: 'center center', width: '90%', height: 'calc(90% - 100px)' }"
        ></vuePdfJs>
      </div>
    </div>
  </div>
</template>
<script>
import vuePdfJs from "vue-pdf";
export default {
  name: "vuePdfComp",
  props: ["pdfUrl", "pdfHeight"],
  components: {
    vuePdfJs
  },  
  data() {
    return {
      scale: 1,
      pdfParams: {
        pageNum: 1,
        totalPageNum: 0,
        url: "",
        height: 0
      }
    };
  },
  methods: {
    prevPage() {
      if (this.pdfParams.pageNum > 1) {
        this.pdfParams.pageNum--;
      }
    },
    nextPage() {
      if (this.pdfParams.pageNum < this.pdfParams.totalPageNum) {
        this.pdfParams.pageNum++;
      }
    },
    zoomIn() {
      if (this.scale < 2) {
        this.scale = Number((this.scale + 0.1).toFixed(1));
      }
    },
    zoomOut() {
      if (this.scale > 0.5) {
        this.scale = Number((this.scale - 0.1).toFixed(1));
      }
    },
    pageLoaded() {
      // 页面加载完成后强制更新视图
      this.$forceUpdate();
    }
  }
};
</script>

<style lang="scss" scoped>
.pdf-container {
  display: flex;
  flex-direction: column;
  height: calc(100vh - 45px);
}

.pdf-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px;
  background-color: #f5f7fa;
  border-bottom: 1px solid #dcdfe6;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
}

.page-info {
  margin-left: 10px;
  color: #606266;
}

.pdf-viewer {
  flex: 1;
  overflow: scroll;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: calc(100vh - 100px);
  position: relative;
}

::v-deep .el-dialog__body {
  padding: unset !important;
}

::v-deep .el-button-group {
  margin-right: 10px;
}

::v-deep .el-button {
  padding: 5px 10px;
}

::v-deep .vue-pdf-embed {
  width: 100%;
  height: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
}

::v-deep canvas {
  width: 100% !important;
  height: auto !important;
  aspect-ratio: auto !important;
  object-fit: contain;
}
</style>
