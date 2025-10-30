<template>
  <div class="task-flow-detail">
    <form-content v-if="taskDetail"
                  v-bind="diffProps"
                  :type="platform"
                  :readOnly="true" />
    <flow-record :instId="taskDetail.processInstanceId"
                 v-if="taskDetail"
                 :type="platform" />
    <flow-diagram :instId="taskDetail.processInstanceId"
                  v-if="taskDetail" />
    <template v-if="!this.taskDetail || type=='TO_READ'">
      <el-button icon="el-icon-arrow-left"
                 class="back-button"
                 @click="$router.back()"
                 type="text">返回</el-button>
    </template>
    <template v-else>
      <flow-action
        v-if="taskDetail"
        :taskId="taskDetail.taskId"
        :instId="taskDetail.processInstanceId"
        :toReadId="toreadId"
        :buttonList="buttonList"
        :activityId="taskDetail.activityId"
        :nextActivityNodeList="nextActivityNodeList"
        @handle-success="customBack"
        @handle-back="customBack" />
    </template>
    <div v-if="message" class="warning-message">{{message}}</div>
    <el-backtop target=".task-flow-detail" style="z-index: 2000" :bottom="flowActionHeight"></el-backtop>
  </div>
</template>

<script>
import { Task } from '@/api';
import Mixin from '../mixin';
import WXAuth from "@/views/mixins/WXAuth";

export default {
  name: 'toread-task-detail',
  mixins: [Mixin, WXAuth],
  data() {
    return {
      toreadId: '',
      taskDetail: '',
      type: null,
      buttonList: [],
      nextActivityNodeList: [],
      isLoading: false,
      diffProps: {},
      message: null,
      flowActionHeight: 260,
    };
  },
  async mounted() {
    const { toreadId, type} = this.$route.query;
    this.toreadId = toreadId;
    this.type = type;
    this.flowActionHeight = type=='TO_READ' ? 50 : 270
    this.isLoading = true
    const loading = this.$loading();
    this.taskDetail = await this.$request()
      .get(Task.toReadTaskDetail, {
        id: toreadId,
        type: 'PC',
      })
      .then(res => {
        if (!res.status) {
          this.message = "数据异常，请联系管理员！"
        }
        return res.data
      })
      .catch(e => {
        console.log(e)
      })
      .finally( () => {
        this.isLoading = false
        loading.close()
      });
    if (this.taskDetail && this.taskDetail.buttonList) {
      this.buttonList = this.taskDetail.buttonList || [];
    }
    if (this.taskDetail && this.taskDetail.nextActivityNodeList) {
      this.nextActivityNodeList = this.taskDetail.nextActivityNodeList || []
    }
    this.diffProps = this.type === 'TO_READ'? {instId: this.taskDetail.processInstanceId} : { taskId: this.taskDetail.taskId };
    this.$forceUpdate()
  },
  methods: {
    onError(message) {
      this.__Error(message);
    },
    back() {
      this.$router.back();
    },
  },
};
</script>

<style lang="scss" scoped>
@import "../detail.css";
.task-flow-detail {
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
  position: relative;
  text-align: left;
  .warning-message{
    text-align: center;
    line-height: 240px;
    color: #666666;
  }
  ::v-deep {
    // 表单内边距
    .form-content__container {
      padding: 0 10px;
    }
    .flow-diagram__container {
      height: auto !important;
      padding: 10px;
      img {
        width: 100%;
        height: auto;
      }
    }
    // 操作按钮
    .flow-action{
      position: sticky;
      bottom: 0;
      left: 0;
    }
  }
}
@media screen and (max-width: 1024px) {
  ::v-deep .flow-diagram__container{
    display: none;
  }
  ::v-deep .form-content__header .title{
    display: inline-block ;
    margin-left: 30px !important;
  }
}
</style>
