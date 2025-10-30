<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">招商管理</span>
      </HeaderBar>
    </van-sticky>
    <div class="page_header">
      <div
        class="page_header_content"
        @click="jump('add')"
        v-if="hasPermission('intentionCustomerManage_add_app') || hasPower"
      >
        <img src="./img/add.png" class="card-icon" />
        <div class="page_header_content_title">
          新增客户
        </div>
      </div>
      <div class="page_header_content" @click="jump('customerManagement')">
        <img src="./img/zhaoshan.png" class="card-icon" />
        <div class="page_header_content_title">
          我的客户管理
        </div>
      </div>
    </div>
    <div class="page_content">
      <div class="page_content_header">
        <div class="page_content_header_title">我的待办</div>
      </div>
      <div v-if="list.length">
        <van-pull-refresh
          v-model="refreshing"
          success-text="刷新成功"
          @refresh="onRefresh"
        >
          <van-list
            style="min-height: calc(100vh - 144px)"
            v-model="loading"
            :finished="finished"
            :immediate-check="false"
            finished-text="没有更多了"
            @load="onLoad"
          >
            <div
              class="list-item"
              v-for="(item, index) in list"
              :key="index"
              @click="onItem(item, index)"
            >
              <div class="list-item__title">
                {{ item.name }}
              </div>
              <div class="list-item__cell">
                <div class="list-item__cell-label">流程名称：</div>
                <div class="list-item__cell-value">
                  {{ item.processDefinitionName }}
                </div>
              </div>
              <div class="list-item__cell">
                <div class="list-item__cell-label">当前节点：</div>
                <div class="list-item__cell-value">
                  {{ item.groupTaskName }}
                </div>
              </div>
              <div class="list-item__cell">
                <div class="list-item__cell-label">申请人：</div>
                <div class="list-item__cell-value">
                  {{ item.starterUserName }}
                  <span v-if="item.createTime">{{ item.createTime }}</span>
                  <span v-else>{{
                    item.startTime | dateformat("yyyy-MM-dd HH:mm:ss")
                  }}</span>
                </div>
              </div>
            </div>
          </van-list>
        </van-pull-refresh>
      </div>
      <div v-else class="noList">暂无待办</div>
    </div>
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import marketSubsidy from "@/api/marketSubsidy.js";
import process from "@/api/process.js";
import useUserInfo from "@/hooks/useUserInfo";
import { Toast, Sticky } from "vant";
import investment from "@/api/investment.js";
import Permission from "@/mixins/permission.js";

Vue.use(Sticky);
export default defineComponent({
  mixins: [Permission],
  setup(props, { emit }) {
    const router = useRouter();
    const { userId, account } = useUserInfo();
    const list = ref([]);
    const refreshing = ref(false);
    const loading = ref(false);
    const finished = ref(false);
    const hasPower = ref(false);
    const pageInfo = ref({
      pageNo: 1,
      pageSize: 10
    });
    function jump(type) {
      if (type === "add") {
        router.push({
          name: "groupInvestmentAddInvestmentCustment",
          query: {
            type: "add",
            title: "新增意向客户"
          }
        });
      } else if (type === "customerManagement") {
        router.push({
          name: "groupInvestmentManagement"
        });
      }
    }
    async function onRefresh() {
      pageInfo.value.pageNo = 1;
      await onLoad();
      refreshing.value = false;
    }
    async function onLoad() {
      if (pageInfo.value.pageNo == 1) list.value = [];
      loading.value = true;
      const params = {
        processInstanceParam: {
          tenantId: {
            value: ["ASSP"],
            queryType: "IN"
          },
          modelKey: {
            value: ["ZSJMSHLC", "ZSZZSHLC", "ZSJXSZRLC"],
            queryType: "IN"
          },
          status: {
            value: ["APPLYING", "REJECT"],
            queryType: "IN"
          },
          groupUserId: {
            value: [userId.value],
            queryType: "LIKE"
          }
        },
        formTableParam: [],
        pageSize: pageInfo.value.pageSize,
        pageNo: pageInfo.value.pageNo
      };
      const res = await marketSubsidy.pageFindActiveByESAndAuth(params);
      const listObj = res.data.records;
      list.value = list.value.concat(listObj);
      if (res.data.pages == res.data.current || !res.data.records.length) {
        //数据全部加载完成
        finished.value = true;
      } else {
        finished.value = false;
        pageInfo.value.pageNo += 1;
      }
      loading.value = false;
    }
    async function getList() {
      const params = {
        pageBean: { page: 1, pageSize: 20, showTotal: "true" },
        querys: [
          {
            property: "TYPE_ID_",
            value: "investment_flow",
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ]
      };
      await process.getTodoByPagination(params, res => {
        if (res.data.rows)
          list.value = res.data.rows.map(item => {
            item.name = item.subject;
            item.processDefinitionName = item.procDefName;
            item.starterUserName = item.creator;
            return item;
          });
      });
    }
    function onItem(item) {
      if (item.dataType == "10") {
        Toast(
          "因需要创建UC商场，请在企微微信-PC端或登录ASSP系统-待办任务里打开！"
        );
      } else {
        router.push({
          path: "/flowTask",
          query: {
            taskId: item.groupTaskId,
            instId: item.id
          }
        });
      }
    }
    async function hasInvestmentSpecialist() {
      const res = await investment.hasInvestmentSpecialist({
        staffNo: account.value
      });
      if (res.status) {
        hasPower.value = res.data;
      }
    }
    onMounted(async () => {
      await hasInvestmentSpecialist();
      await getList();
      await onLoad();
    });
    return {
      list,
      loading,
      hasPower,
      refreshing,
      finished,
      jump,
      onRefresh,
      onLoad,
      onItem
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  &_header {
    display: flex;
    padding-bottom: 35px;
    height: calc(100% - 46px);
    overflow: scroll;
    justify-content: center;
    &_content {
      text-align: center;
      padding-top: 50px;
      width: 50%;
      img {
        width: 90px;
      }
      &_title {
        padding-top: 5px;
        text-align: center;
      }
    }
    &_content:first-child {
      padding-top: 42px;
    }
  }
  &_content {
    margin: 0px 15px;
    &_header {
      height: 25px;
      line-height: 25px;
      padding: 10px 0px 5px 0px;
      border-bottom: 1px solid #dedede;
      &_title {
        font-size: 16px;
        font-weight: bold;
        width: fit-content;
        padding-right: 5px;
        padding-bottom: 5px;
        border-bottom: 2px solid;
        color: #ff771c;
      }
    }
  }
  .list-item {
    margin: 0 6px 12px 6px;
    background-color: #ffffff;
    padding: 10px;
    box-sizing: border-box;
    position: relative;
    box-shadow: 1px 2px 5px #00000059;
    border-radius: 5px;
    line-height: 1.8;
    .van-icon-todo-list {
      left: 4px;
    }
    &__title {
      font-size: 14px;
      font-weight: 600;
      color: #333333;
      line-height: 22.5px;
      padding-bottom: 5px;
      white-space: nowrap;
      text-overflow: ellipsis;
      overflow: hidden;
    }
    &__cell {
      display: flex;
      line-height: 20px;
      color: #666666;
      padding-left: 5px;
      &-label {
        width: 68px;
      }
      &-value {
        flex: 1;
        text-align: left;
        padding-right: 10px;
      }
    }
    &__status {
      width: 80px;
      color: var(--primary-color);
      text-align: right;
      position: absolute;
      right: 15px;
      top: 45px;
    }
    &__time {
      padding-top: 8px;
    }
  }
  .list-item:first-child {
    margin-top: 12px;
  }
  .noList {
    padding: 10px;
    text-align: center;
    color: #666;
  }
}
</style>
