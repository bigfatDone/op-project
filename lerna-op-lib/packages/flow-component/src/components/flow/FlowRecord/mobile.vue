<template>
  <div class="flow-record">
    <div class="flow-record__title" v-if="!hiddenTitle">处理记录</div>
    <div class="flow-record__container">
      <div class="flow-record__item" v-for="(item, index) in listComment" :key="item.id">
        <div class="title">
          <span class="num">{{ listLength - index }}</span>
          <span class="text" :class="{ active: index === 0 }">{{ item.activityName }}</span>
        </div>
        <div class="user">
          <span>审核人：{{ item.assignee }}</span>
        </div>
        <div class="user" v-if="!hiddenAssignee">
          <span>处理人：{{ item.candidate }}</span>
        </div>
        <div class="comment" v-if="!hiddenComment">
          <span>{{ item.comment }}</span>
        </div>
        <div class="action-info">
          <span class="time">操作时间：{{ dataFilter(item.time) }}</span>
          <!-- <span>{{ item.userName }}</span> -->
        </div>
      </div>
    </div>
  </div>
</template>
<script>
import dataFilter from '@/helper/date'
import ProcessInstanceApi from '@/api/processInstance'
import PropsMixins from './mixins/props'
export default {
  mixins: [PropsMixins],
  name: 'flow-record',
  data() {
    return {
      listComment: [],
    }
  },
  methods: {
    async getCommentList() {
      if (this.list && this.list.length) return
      const { status, data } = await ProcessInstanceApi.listComment({
        processInstanceId: this.instId,
      })
      if (status) {
        this.listComment = data
      }
    },
    dataFilter: dataFilter,
  },
  computed: {
    listLength() {
      return this.listComment.length
    },
  },
  created() {
    this.listComment = this.list || []
  },
  mounted() {
    this.getCommentList()
  },
}
</script>
<style lang="scss" scoped>
@import '@/styles/mixins.scss';
.flow-record {
  font-size: 12px;
  &__title {
    @include flow-component-title;
  }
  &__container {
    padding: 0 1em;
  }
  &__item {
    background-color: #efefef;
    margin-bottom: 8px;
    padding: 6px 8px;
    .title {
      font-weight: 600;
      .active {
        color: red;
      }
      .num {
        display: inline-block;
        width: 16px;
        height: 16px;
        border-radius: 50%;
        background-color: #d6d6d6;
        text-align: center;
        line-height: 16px;
      }
      .text {
        padding-left: 6px;
      }
    }
    .user {
      margin: 6px 0;
    }
    .comment {
      margin: 6px 0;
      color: #666;
    }
    .action-info {
      display: flex;
      color: #888;
      .time {
        flex: 1;
      }
    }
  }
}
</style>
