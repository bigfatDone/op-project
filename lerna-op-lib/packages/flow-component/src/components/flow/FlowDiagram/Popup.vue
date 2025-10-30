<template>
  <div
    class="popup"
    :style="{
      ...positionHorizontal,
      ...positionVertical,
      zIndex: 99999,
    }"
    @mouseleave="handleMouseOut"
  >
    <div class="title">
      <div>节点：{{ currentArea && currentArea.taskName }}</div>
      <div>{{ currentArea && currentArea.type | statusText }}</div>
    </div>
    <template v-if="currentArea && currentArea.assigneeInfoList">
      <div class="popup-list">
        <el-descriptions
          v-for="(item, index) in currentArea.assigneeInfoList"
          :key="index"
          class="popup-list"
          :ref="`popupList_${index}`"
          title=""
          direction="vertical"
          :column="4"
          border
        >
          <el-descriptions-item :label="item.assignee ? '处理人' : '候选人'">{{
            item.assignee || item.candidate
          }}</el-descriptions-item>
          <el-descriptions-item label="操作类型">{{ item.type | statusText }}</el-descriptions-item>
          <el-descriptions-item label="时间" :span="3">
            <span class="value">开始：{{ item.startTime | dataFilter }}</span
            ><br />
            <span class="value">结束：{{ item.endTime | dataFilter }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="处理意见">{{ item.comment || '暂无' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </template>
    <div class="popup-list" v-else>暂无处理信息</div>
  </div>
</template>

<script>
import dataFilter from '@/helper/date'
import StatusType from './constant'
export default {
  name: 'Popup',
  props: {
    positionHorizontal: [Object, Number],
    positionVertical: [Object, Number],
    currentArea: {
      type: Object,
      default: () => {
        return {}
      },
    },
  },
  filters: {
    dataFilter,
    statusText: function (status) {
      return StatusType[status]
    },
  },
  methods: {
    handleMouseOut() {
      this.$emit('popup-out')
    },
  },
}
</script>

<style lang="scss" scoped>
@import '@/assets/css/element-variables.scss';
/*定义滚动条高宽及背景
 高宽分别对应横竖滚动条的尺寸*/
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
  background-color: #ededed;
}
/*定义滚动条轨道
 内阴影+圆角*/
::-webkit-scrollbar-track {
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.1);
  border-radius: 10px;
  background-color: #f5f5f5;
}
/*定义滑块
 内阴影+圆角*/
::-webkit-scrollbar-thumb {
  border-radius: 10px;
  -webkit-box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.1);
  background-color: mix(#ffffff, $--color-primary, 50%);
}
.popup {
  background: $--color-primary;
  box-shadow: 5px 5px 60px mix(#ffffff, $--color-primary, 80%), -5px -5px 60px $--color-secondary;
  position: absolute;
  width: 360px;
  border-radius: 6px;
  overflow: hidden;
  font-size: 12px;
  text-align: left;
  color: #333;
  .popup-list {
    padding: 0;
    min-height: 40px;
    max-height: 60vh;
    overflow-y: auto;
  }

  .popup-list + .popup-list {
    border-top: dashed 1px #ededed;
  }

  .value {
    font-weight: 500;
    text-align: left;
    color: #666666;
    font-size: 12px;
  }

  .title {
    height: 18px;
    line-height: 23px;
    margin: 0;
    background-color: $--color-primary;
    padding: 0 5px 5px;
    color: #ffffff;
  }
}
@keyframes fade-in {
  0% {
    opacity: 0;
  }
  40% {
    opacity: 0.5;
  }
  60%,
  80% {
    opacity: 0.8;
  }
  100% {
    opacity: 1;
  }
}
@-webkit-keyframes fade-in {
  /*针对webkit内核*/
  0% {
    opacity: 0;
  }
  40%,
  60% {
    opacity: 0.5;
  }
  100% {
    opacity: 1;
  }
}
</style>
