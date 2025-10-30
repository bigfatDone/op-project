<template>
  <div class="flow-diagram" ref="root" v-if="diagram">
    <div class="flow-diagram__title" @click="openPreview">
      流程图
      <span :class="{ 'loading-text': loading }"
        >（{{ loading ? '流程图加载中，请稍后点击放大预览' : '点击放大预览' }}）</span
      >
    </div>
    <div class="preview-img">
      <img :src="diagram" alt="流程图" @click="openPreview" />
    </div>

    <el-dialog
      :visible.sync="dialogVisible"
      top="0"
      class="preview-dialog"
      append-to-body
      fullscreen
      title="预览流程图"
    >
      <div
        class="preview-dialog-diagram"
        ref="diagram"
        :style="{
          height: diagramHeight,
          width: diagramWidth,
          position: 'relative',
        }"
      >
        <img :src="diagram" alt="流程图" usemap="#diagramImg" style="position: relative" />
        <div
          v-for="(item, idx) in extendGraphInfo"
          :key="idx"
          :ref="`extendGraphInfoItem_${idx}`"
          @mouseenter="mouseenter($event, idx)"
          :style="{
            width: item.width + 'px',
            height: item.height + 'px',
            position: 'absolute',
            top: item.y + 'px',
            left: item.x - 25 + 'px',
            borderRadius: '3px',
            cursor: 'pointer',
          }"
        >
          <Popup
            @popup-out="handlePopupMouseOut()"
            v-if="item.activityId === activityId"
            class="popup-item"
            :position-horizontal="positionHorizontal"
            :position-vertical="positionVertical"
            :current-area="item"
          />
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<script>
import ProcessInstanceApi from '@/api/processInstance'
import Popup from './Popup'
export default {
  props: ['instId'],
  name: 'flow-diagram',
  components: { Popup },
  data() {
    return {
      diagram: '',
      dialogVisible: false,
      extendGraphInfo: [],
      activityId: '',
      currentAreaIndex: -1,
      diagramHeight: 0,
      diagramWidth: 0,
      loading: false,
    }
  },
  computed: {
    // positionHorizontal() {
    //   // 没有元素 不计算
    //   if (!this.currentArea && this.currentAreaIndex < 0) return 0
    //   // 右边距小于popup元素宽的是时候，展示在左侧
    //   let width = this.$refs.root.getBoundingClientRect().width
    //   let domRight = width - this.getElementPositionByRef('left')
    //   if (domRight < 160) {
    //     return {
    //       right: domRight + 20 + 'px',
    //     }
    //   }
    //   // 当前组件左边距离
    //   let rootLeft = this.$refs.root.getBoundingClientRect().left
    //   // 当前元素左边距离
    //   let domLeft = this.getElementPositionByRef('left')
    //   // 如果当前元素左边距离小于popup窗口宽，popup显示在当前元素右侧 TODO 右边距离暂时忽略
    //   if (domLeft - rootLeft < 160 || this.currentAreaIndex <= 1) {
    //     return {
    //       left: this.currentArea.x + this.currentArea.width - 20 + 'px',
    //     }
    //   }
    //   // 默认展示当前元素左边
    //   return {
    //     left:
    //       this.currentArea &&
    //       this.currentArea.x - this.currentArea.width - 250 + 'px',
    //   }
    // },
    // positionVertical() {
    //   if (!this.currentArea) return {}
    //   let diagramHeight = this.$refs.root.getBoundingClientRect().height
    //   const assigneeInfoListCount =
    //     this.currentArea?.assigneeInfoList?.length || 0
    //   const popupHeight = assigneeInfoListCount * 60 + 28 + 20
    //   let style = {}
    //   if (popupHeight > diagramHeight - 30) {
    //     style = {
    //       bottom: diagramHeight - this.getElementPositionByRef('height') + 'px',
    //     }
    //   } else {
    //     style = {
    //       top: this.currentArea && this.currentArea.y - 50 + 'px',
    //     }
    //   }
    //   return style
    // },
  },
  methods: {
    getElementPositionByRef(position = 'left') {
      let dom = this.$refs['extendGraphInfoItem_' + this.currentAreaIndex]
      if (!position) return dom && dom[0] && dom[0].getBoundingClientRect()
      let domLeft = (dom && dom[0] && dom[0].getBoundingClientRect()[position]) || -1
      return domLeft
    },
    handlePopupMouseOut() {
      this.activityId = ''
      this.currentAreaIndex = -1
    },
    positionVertical() {
      return {}
    },
    positionHorizontal() {
      return {}
    },
    mouseenter(e, index) {
      if (e.type === 'mouseenter') {
        this.currentAreaIndex = index
        this.activityId = index === -1 ? '' : this.extendGraphInfo[index].activityId
      }
    },
    async getDiagram() {
      const { status, data } = await ProcessInstanceApi.trace({
        processInstanceId: this.instId,
      })
      if (status && data) {
        this.diagram = data
      }
    },
    // 流程实例流程图扩展信息获取
    async getExtendGraphInfoByProcessInstanceId() {
      this.loading = true
      const { status, data } = await ProcessInstanceApi.getExtendGraphInfoByProcessInstanceId({
        processInstanceId: this.instId,
      }).finally(() => {
        this.loading = false
      })
      if (status && data) {
        this.extendGraphInfo = data.info || []
        this.diagramHeight = data.height + 'px'
        this.diagramWidth = data.width + 'px'
      }
    },
    openPreview() {
      if (!this.loading) {
        this.dialogVisible = true
      }
    },
  },
  mounted() {
    this.getDiagram()
    this.getExtendGraphInfoByProcessInstanceId()
  },
}
</script>
<style lang="scss">
.preview-img {
  img {
    max-width: 100%;
    height: auto;
  }
}
.preview-dialog {
  height: 100vh;
  overflow: hidden;
  display: flex;
  justify-content: center;
  align-items: center;
  box-sizing: border-box;
  .el-dialog {
    margin: 0;
    border-radius: 12px;
    box-sizing: border-box;
  }
  .el-dialog__body {
    height: 80vh;
    overflow: auto;
  }
  .popup-item {
    z-index: 5000;
  }
  &-diagram {
    margin: 50px 0 75px;
    img {
      width: 100%;
      height: 100%;
    }
  }

  @media screen and (max-width: 500px) {
    .el-dialog {
      width: 100% !important;
      height: 100vh;
      border-radius: 0;
      padding: 0;
      margin: 0;
      background-color: #000;
      .el-dialog__headerbtn .el-dialog__close {
        font-size: 24px;
        color: #fff;
      }
      .el-dialog__body {
        margin: 0;
        padding: 0;
        display: flex;
        align-items: center;
      }
      img {
        //width: 100%;
        object-fit: contain;
        height: 100%;
        background-color: #fff;
      }
    }
  }
}
</style>
<style lang="scss" scoped>
@import '@/styles/mixins.scss';
.flow-diagram {
  width: 100%;
  position: relative;
  z-index: 9;
  overflow-x: auto;
  margin-bottom: 2em;
  &__title {
    @include flow-component-title;
    cursor: pointer;
    span {
      font-size: 8px;
      color: #999999;
      font-weight: 400;
    }
    .loading-text {
      font-size: 12px;
      color: red;
      padding-left: 1em;
    }
  }
  &__container {
    margin: 50px 0 75px;
    position: relative;
    img {
      width: 100%;
      height: 100%;
    }
  }
}
</style>
