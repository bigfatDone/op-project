<template>
  <div class="task-flow-detail">
    <form-content v-if="(instId && !taskId) || taskDetail"
                  v-bind="diffProps"
                  :type="platform"
                  :readOnly="!taskId"></form-content>
    <div style="height: 40px;" v-else></div>
    <flow-record v-if="instId" :instId="instId" :type="platform"></flow-record>
    <flow-diagram :instId="instId"
                  v-if="taskDetail || instId"
                  :style="{marginBottom: flowActionHeight + 'px'}"></flow-diagram>
    <template v-if="readOnly || !this.taskDetail">
      <el-button icon="el-icon-arrow-left" class="back-button" @click="$router.back()" type="text">返回</el-button>
    </template>
    <template v-else>
      <flow-action
        ref="flowAction"
        v-if="taskDetail"
        :taskId="taskId"
        :instId="instId"
        :buttonList="buttonList"
        :activityId="taskDetail.activityId"
        :nextActivityNodeList="nextActivityNodeList"
        @handle-success="customBack"
        @handle-back="customBack"
        @show-action="showAction"
      ></flow-action>
    </template>
    <el-backtop target=".task-flow-detail" style="z-index: 99999999999" :bottom="flowActionHeight"></el-backtop>
  </div>
</template>

<script>
import { Task } from '@/api';
import Mixin from '../mixin';
import WXAuth from "@/views/mixins/WXAuth";
import {getClientType} from "@/helper/env";

export default {
  name: 'flow-task-detail',
  mixins: [Mixin, WXAuth],
  data() {
    return {
      taskId: '',
      instId: '',
      taskDetail: '',
      buttonList: [],
      nextActivityNodeList: [],
      readOnly: false,
      isLoading: false,
      diffProps: {},
      flowActionHeight: 270
    };
  },
  async mounted() {
    this.instId = this.$route.query.instId || null;
    this.taskId = this.$route.query.taskId || null;
    this.flowActionHeight = !this.taskId ? 50 : 270;
    if (this.instId && this.taskId) {
      this.isLoading = true
      const loading = this.$loading()
      this.taskDetail = await this.$request()
        .get(Task.task, {
          id: this.taskId,
          type: getClientType(),
        })
        .then(res => res.data)
        .finally( () => {
          this.isLoading = false
          loading.close()
        });
      this.instId = this.taskDetail.processInstanceId
      if (this.taskDetail && this.taskDetail.buttonList) {
        this.buttonList = this.taskDetail.buttonList || [];
      }
      if (this.taskDetail && this.taskDetail.nextActivityNodeList) {
        this.nextActivityNodeList = this.taskDetail.nextActivityNodeList || []
      }
      this.diffProps = { taskId: this.taskId };
    } else {
      this.diffProps = { instId: this.instId };
    }
    this.$forceUpdate()
  },
  methods: {
    onError(message) {
      console.log(arguments);
      this.__Error(message);
    },
    back() {
      this.$router.pop();
    },
    showAction(open) {
      this.flowActionHeight = open ? 270 : 100;
    }
  },
};
</script>

<style lang="scss" scoped>
.task-flow-detail {
  height: 100vh;
  overflow-y: auto;
  overflow-x: hidden;
  box-sizing: border-box;
  position: relative;
  text-align: left;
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
      position: fixed;
      bottom: 0;
      left: 0;
    }
  }
  .back-button{
    position: absolute;
    top: 10px;
    left: 5px;
  }
}
@media screen and (max-width: 1024px) {
  ::v-deep .flow-diagram__container{
    display: none;
  }
  ::v-deep .form-content__header .title{
    display: inline-block ;
    margin-left: 20px !important;
    margin-right: 20px !important;
  }
}
</style>
