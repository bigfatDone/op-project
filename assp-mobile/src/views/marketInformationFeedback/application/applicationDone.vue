<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title" v-if="detail">{{
          (detail && detail.processDefinitionName) || detail.processInstanceName
        }}</span>
      </HeaderBar>
    </van-sticky>
    <div class="page-content" v-if="detail || $route.query.taskId">
      <form-content
        :formDetail="detail"
        :task-id="$route.query.taskId"
        :inst-id="instId"
        type="H5"
        readOnly
        @onLoadDetail="onLoadDetail"
      />
      <processing-task-prev-record
        v-if="detail"
        :instId="(detail && detail.processDefinitionId) || instId"
      />
      <van-goods-action>
        <van-goods-action-button
          type="info"
          text="返回"
          color="#ff771c"
          @click="$router.back()"
        />
      </van-goods-action>
    </div>
  </div>
</template>

<script>
import { Sticky, GoodsAction, Button, GoodsActionButton } from "vant";
import Vue from "vue";
import req from "@/request";
Vue.use(GoodsAction);
Vue.use(Button);
Vue.use(GoodsActionButton);
Vue.use(Sticky);
export default {
  name: "applicationDone",
  data() {
    return {
      businessKey: null,
      instId: null,
      taskId: null,
      detail: null,
      flowKey: null
    };
  },
  mounted() {
    this.businessKey = this.$route.query.businessKey;
    this.instId = this.$route.query.instId;
    this.flowKey = this.$route.query.flowKey;
    this.taskId = this.$route.query.taskId;
    if (this.$route.query.id) {
      this.fetchProcessInstanceDetail();
    }
  },
  methods: {
    // 获取详情，避免再次调用接口获取
    onLoadDetail(detail) {
      this.detail = detail;
      this.$forceUpdate();
    },
    async fetchProcessInstanceDetail() {
      const { status, data } = await req
        .get(
          `${window.apiageway}/comprehensive/activityInstance/processInstanceDetail`,
          {
            id: this.$route.query.id,
            clientType: "H5"
          }
        )
        .then(res => res.data);
      if (status) {
        this.detail = data;
        console.log(this.detail);
      }
    },
    async fetchData() {
      const { status, data } = await req
        .post(`${window.apiageway}/comprehensive/activityInstance/taskDetail`, {
          businessKey: this.$route.query.businessKey,
          taskId: this.$route.query.taskId
        })
        .then(res => res.data);
      if (status) {
        this.detail = data;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  background-color: #ffffff;
  min-height: 100vh;
  &-content {
    position: relative;
    padding: 10px 10px 60px;
    .btn-area {
      position: fixed;
      bottom: 0;
      left: 0;
    }
  }
}
.flow-action {
  position: fixed;
  bottom: 0;
  left: 0;
}
.task-content {
  ::v-deep .form-content__container {
    box-sizing: border-box;
    padding: 0 1em;
  }
}
::v-deep {
  .common-words .el-tag {
    margin-bottom: 5px !important;
  }
  .van-goods-action {
    padding: 0 10px;
  }
  .van-goods-action-button--last {
    margin: 15px 5px;
  }
  .van-button__content {
    background-color: white;
    border: solid 1px #ff771c;
    color: #ff771c;
  }
}

::v-deep {
  .form-content__header {
    display: none;
  }
  .form-content__container {
    margin-top: 0;
  }
  div[model-name="item.subscribe_count"] .inputs {
    text-align: right;
    color: #333333;
    width: 100%;
  }
}
</style>
