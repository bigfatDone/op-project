<template>
  <div
    class="processing-task-prev-record"
    v-loading="isLoading"
    v-if="!isLoading && lastComment"
  >
    <div class="processing-task-prev-record__title">处理记录</div>
    <div class="processing-task-prev-record__content">
<!--   TODO 产品需求更变删除：https://www.tapd.cn/23181131/bugtrace/bugs/view/1123181131001051854   <comment-content-item label="当前" :value="lastComment.activityName" />-->
      <comment-content-item
        label="处理情况"
        :value="lastComment.type | getTypeLabel"
      />
      <comment-content-item label="审批意见" :value="lastComment.comment" />
    </div>
  </div>
</template>
<script>
/**
 * @description 处理待办任务显示上一步审核信息组件，
 * @props instId<String> 流程实例id
 * @example <processing-task-prev-record instId="xxx" />
 * */
import { getLabelInOptions } from '@/helper/tool'
import ProcessInstanceApi from '@/api/processInstance'
import CommentContentItem from './CommentContentItem'
import { COMMENT_TYPE } from '../enum'
export default {
  name: 'processing-task-prev-record',
  components: { CommentContentItem },
  props: {
    instId: String,
  },
  filters: {
    getTypeLabel: type => {
      return getLabelInOptions(type, COMMENT_TYPE)
    },
  },
  data() {
    return {
      lastComment: '',
      isLoading: false,
    }
  },
  mounted() {
    this.getLastComment()
  },
  methods: {
    async getLastComment() {
      if (!this.instId) return
      this.isLoading = true
      if (this.list && this.list.length) return
      const { status, data } = await ProcessInstanceApi.lastComment({
        processInstanceId: this.instId,
      }).finally(() => this.isLoading = false)
      if (status) {
        this.lastComment = data
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.processing-task-prev-record {
  margin-bottom: 1em;
  padding: 0 1em;
  &__title {
    height: 40px;
    line-height: 40px;
    text-align: left;
    font-weight: 600;
    border-bottom: 1px solid #eee;
    font-size: 14px;
    margin-bottom: 10px;
  }
  &__content {
    font-size: 12px;
    background-color: #f5f5f5;
    padding: 0 12px;
    border-radius: 6px;
    overflow: hidden;
  }
}
</style>
