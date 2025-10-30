<template>
  <div class="list_content">
    <van-sticky>
      <HeaderBar>
        <span slot="title">安装反馈记录</span>
      </HeaderBar>
      <van-tabs
        v-model="reportRecordType"
        @click="changeReportPecord"
        class="list-pecord-height"
      >
        <van-tab title="安装质量反馈"></van-tab>
        <van-tab title="我的草稿"></van-tab>
        <van-tab title="申请遗留"></van-tab>
        <van-tab title="申请改制"></van-tab>
      </van-tabs>
    </van-sticky>
    <div class="search-container" v-if="reportRecordType == 0">
      <template v-if="isAgent">
        <van-field
          style="width: 55%;"
          placeholder="请选择日期范围"
          :value="dateStr"
          clearable
          readonly
          @click="showDate = true"
        />
        <van-field
          style="width: 45%;"
          clearable
          v-model="formDataParams.orderNo"
          placeholder="请输入单号模糊查询"
        />
        <van-field
          clearable
          style="width: 80%; margin-top: 10px; "
          v-model="formDataParams.productionOrderContractNo"
          placeholder="请输入工厂合同自编号模糊查询"
        />
      </template>

      <template v-if="isOppein">
        <el-select
          v-model="listSearchType"
          style="margin-right: 4px; width: 50%"
        >
          <el-option
            v-for="item in LIST_ACCOUNT_TYPE"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>

        <el-select v-model="formDataParams.bases" style="width:45%">
          <el-option
            v-for="item in BASES"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          >
          </el-option>
        </el-select>

        <van-field
          style="width: 80%; margin-top: 10px;"
          placeholder="请选择日期范围"
          :value="dateStr"
          clearable
          readonly
          @click="showDate = true"
        />
        <van-field
          clearable
          style="width: 80%; margin-top: 10px; "
          v-model="formDataParams.phenom_desc"
          placeholder="请输入现象一级-二级模糊查询"
        />
      </template>

      <van-button
        type="primary"
        color="#ff976a"
        style="padding: 8px; height: 32px; margin-left: 10px; margin-top:10px;"
        @click="onRefresh"
        >查询</van-button
      >

      <!-- 弹出层 -->
      <van-calendar
        v-model="showDate"
        type="range"
        :max-date="maxDate"
        :min-date="minDate"
        @confirm="onDateConfirm"
      />
    </div>
    <van-pull-refresh
      class="list-container"
      v-model="refreshing"
      @refresh="onRefresh"
    >
      <van-list
        v-model="loading"
        :finished="finished"
        finished-text="没有更多了"
        :immediate-check="false"
        @load="onLoad"
      >
        <div
          v-for="(item, index) of listData"
          :key="item.id"
          class="card"
          @click="toDetail(item)"
        >
          <template
            v-if="reportRecordType == 0 && item.dyfo_installation_feedback"
          >
            <div class="top">
              <div>
                <span class="part-category">{{
                  item.dyfo_installation_feedback.product_type_name
                }}</span>
                <span>{{ item.dyfo_installation_feedback.part_name }}</span>
              </div>
              <div v-if="item.groupTaskAliasName || item.groupTaskName">
                <span v-show="item.isMyTask" class="my-task">待办</span>
                <span class="node">{{
                  item.groupTaskAliasName || item.groupTaskName
                }}</span>
              </div>
            </div>
            <div class="middle">
              <div>{{ item.dyfo_installation_feedback.phenom_desc }}</div>
              <div class="time">{{ item.startTime }}</div>
            </div>
            <div class="bottom">
              <div class="order-no">
                {{
                  item.dyfo_installation_feedback.order_no +
                    "-" +
                    item.dyfo_installation_feedback.production_order_contract_no
                }}
                <span
                  class="el-icon-document-copy"
                  style="padding-left: 2px;"
                  @click.stop="
                    copyTtitle(
                      item.dyfo_installation_feedback.order_no +
                        '-' +
                        item.dyfo_installation_feedback
                          .production_order_contract_no
                    )
                  "
                ></span>
              </div>
            </div>
          </template>
          <template v-if="reportRecordType == 1">
            <div class="top interval">
              <div>
                <span v-if="item.draftType === 'SPECIAL_APPLY'">申请遗留</span>
                <span v-else-if="item.draftType === 'GAIZ'">申请改制</span>
                <span v-else>安装质量反馈</span>
              </div>
              <div class="time">{{ item.createDt }}</div>
            </div>
            <div class="middle interval">
              <div class="order-no">
                {{ item.id }}
                <span
                  class="el-icon-document-copy"
                  style="padding-left: 2px;"
                  @click.stop="copyTtitle(item.id)"
                ></span>
              </div>
              <div class="btn" @click.stop="deleteDraf(item, index)">
                删除草稿
              </div>
            </div>
          </template>
          <template v-if="reportRecordType == 2">
            <div class="top interval">
              <div class="system-color">
                <span class="ellipsis">{{ item.groupUserName }}</span>
                <span>{{ showStatusName(item.status) }}</span>
              </div>
              <div class="time">{{ item.startTime }}</div>
            </div>
            <div class="middle interval">
              <div>{{ item.name }}</div>
              <!-- <div class="btn" @click.stop="addContent(item)">
                补充内容
              </div> -->
            </div>
            <div class="bottom interval">
              <div class="order-no">
                {{
                  item.id +
                    "-" +
                    item.dyfo_special_apply.production_order_contract_no
                }}
                <span
                  class="el-icon-document-copy"
                  style="padding-left: 2px;"
                  @click.stop="
                    copyTtitle(
                      item.id +
                        '-' +
                        item.dyfo_special_apply.production_order_contract_no
                    )
                  "
                ></span>
              </div>
            </div>
          </template>
          <template v-if="reportRecordType == 3">
            <div class="top interval">
              <div class="system-color">
                <span class="ellipsis">{{ item.groupUserName }}</span>
                <span>{{ showStatusName(item.status) }}</span>
              </div>
              <div class="time">{{ item.startTime }}</div>
            </div>
            <div class="middle interval">
              <div>{{ item.name }}</div>
              <!-- <div class="btn" @click.stop="addContent(item)">
                补充内容
              </div> -->
            </div>
            <div class="bottom interval">
              <div class="order-no">
                {{
                  item.id +
                    "-" +
                    item.dyfo_gaiz_apply_ba.production_order_contract_no
                }}
                <span
                  class="el-icon-document-copy"
                  style="padding-left: 2px;"
                  @click.stop="
                    copyTtitle(
                      item.id +
                        '-' +
                        item.dyfo_gaiz_apply_ba.production_order_contract_no
                    )
                  "
                ></span>
              </div>
            </div>
            <div class="bottom view-container" v-if="item.status === 'END'">
              <div class="view-btn" @click.stop="viewProductionProgress(item)">
                查看生产进度
              </div>
            </div>
          </template>
        </div>

        <div v-if="listData.length === 0">
          <van-empty description="暂无数据" />
        </div>
      </van-list>
    </van-pull-refresh>
    <popupProcess :isShow.sync="isShowPopup" :orderSelfId="orderSelfId" />
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, onMounted } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import useUserInfo from "@/hooks/useUserInfo";
import workflowApi from "@/api/miopFlowCenter";
import qualityFeedback from "@/api/qualityFeedback";
import { getFlowCenterParams } from "@/helper";
import { BASES, LIST_ACCOUNT_TYPE, STATUS_LIST } from "./constract/dict";
import elementDate from "element-ui/lib/utils/date";
import { useClipboard } from "@vueuse/core";
import { Toast, Dialog, Sticky } from "vant";
import popupProcess from "./components/popupProcess.vue";
Vue.use(Sticky);
export default defineComponent({
  components: {
    popupProcess
  },
  setup() {
    const router = useRouter();
    const { copy } = useClipboard();
    const { userId, isAgent, isOppein, userName } = useUserInfo();
    const isShowPopup = ref(false);
    const orderSelfId = ref("");
    /**
     * 搜索参数
     */
    const reportRecordType = ref(0);

    // 日期选择
    const showDate = ref(false);
    const dateStr = ref("");
    const dateRange = ref([]);
    // 限制最小日期为上一年的1月1日
    const minDate = new Date(
      new Date().setFullYear(new Date().getFullYear() - 2)
    );
    const maxDate = new Date(
      new Date().setFullYear(new Date().getFullYear() + 1)
    );
    function onDateConfirm(date) {
      const [start, end] = date;
      // 转成时间戳传入dateRange
      dateRange.value = [start.getTime(), end.getTime()];
      // 转成yyyy-mm-dd格式传入dateStr
      dateStr.value = `${start.getFullYear()}-${start.getMonth() +
        1}-${start.getDate()} 至 ${end.getFullYear()}-${end.getMonth() +
        1}-${end.getDate()}`;
      showDate.value = false;
    }

    // 我的列表属性
    const listSearchType = ref("");

    // 参数
    const searchParams = ref({
      id: "",
      name: "",
      status: ""
    });
    const formDataParams = ref({
      orderNo: "",
      productionOrderContractNo: "",
      phenom_desc: "",
      bases: ""
    });

    /**
     * 搜索相关逻辑
     */
    const refreshing = ref(false);
    const loading = ref(false);
    const finished = ref(true);
    const listData = ref([]);

    const pagination = ref({
      page: 1,
      pageSize: 20,
      total: 0
    });

    // 处理工作流接口所需的参数
    function handleParams(config = {}) {
      const modelKeyList = ["AZFKLC", "", "YLSQLC", "SQGZLC"];
      const params = {
        rolePlatformType: reportRecordType.value == 3 ? "AZGL" : "ASSP",
        processInstanceParam: {
          modelKey: {
            value: [modelKeyList[reportRecordType.value]],
            queryType: "IN"
          }
        }
      };
      if (searchParams.value.id) {
        params.processInstanceParam.id = {
          value: [searchParams.value.id],
          queryType: "EQ"
        };
      }
      if (searchParams.value.name) {
        params.processInstanceParam.name = {
          value: [searchParams.value.name],
          queryType: "LIKE"
        };
      }

      /** 经销商逻辑 || 遗留问题判断申请*/
      if (
        isAgent.value ||
        reportRecordType.value == 2 ||
        reportRecordType.value == 3
      ) {
        let formParams = {
          like: {}
        };
        params.processInstanceParam.starterUserId = {
          value: [userId.value],
          queryType: "EQ"
        };
        if (dateRange.value.length > 0) {
          params.processInstanceParam.startTime = {
            value: [dateRange.value[0], dateRange.value[1]],
            queryType: "BETWEEN"
          };
        }
        if (formDataParams.value.orderNo) {
          formParams.like.order_no = formDataParams.value.orderNo;
        }
        if (formDataParams.value.productionOrderContractNo) {
          formParams.like.production_order_contract_no =
            formDataParams.value.productionOrderContractNo;
        }
        let tableName =
          reportRecordType.value == 3
            ? "dyfo_gaiz_apply_ba"
            : "dyfo_installation_feedback";
        params.formTableParam = [getFlowCenterParams(tableName, formParams)];
      }

      /** 集团逻辑 && 安装反馈 */
      if (isOppein.value && reportRecordType.value == 0) {
        let formParams = {
          eq: {},
          like: {}
        };
        if (formDataParams.value.bases) {
          formParams.eq.bases = formDataParams.value.bases;
        }
        if (formDataParams.value.phenom_desc) {
          formParams.like.phenom_desc = formDataParams.value.phenom_desc;
        }
        if (dateRange.value.length > 0) {
          params.processInstanceParam.startTime = {
            value: [dateRange.value[0], dateRange.value[1]],
            queryType: "BETWEEN"
          };
        }
        if (listSearchType.value === "myCreate") {
          params.processInstanceParam.starterUserId = {
            value: [userId.value],
            queryType: "EQ"
          };
        }
        if (listSearchType.value === "myTask") {
          params.processInstanceParam.groupUserId = {
            value: [userId.value],
            queryType: "LIKE"
          };
        }
        params.formTableParam = [
          getFlowCenterParams("dyfo_installation_feedback", formParams)
        ];
        if (listSearchType.value === "myDone") {
          params.formTableParam.push(
            getFlowCenterParams(
              "dyfo_installation_feedback",
              {
                prob_handler: userName.value,
                prob_improv_person_name: userName.value,
                closed_loop_prob_handler: userName.value
              },
              "OR"
            )
          );
        }
      }

      if (!config.noPage) {
        params.pageSize = pagination.value.pageSize;
        params.pageNo = pagination.value.page;
      }
      return params;
    }

    async function search() {
      let resData;
      let _data;
      loading.value = true;
      if (
        reportRecordType.value == 0 ||
        reportRecordType.value == 2 ||
        reportRecordType.value == 3
      ) {
        const params = handleParams();
        resData = await workflowApi.getProcessInstanceNoAuth(params);
        _data = resData.records.map(item => {
          item.startTime = elementDate.format(
            item.startTime,
            "yyyy-MM-dd HH:mm:ss"
          );
          item.isMyTask = item.groupUserId.indexOf(userId.value) > -1;
          return item;
        });
      } else {
        const params = {
          creatorId: userId.value,
          pageSize: pagination.value.pageSize,
          pageNo: pagination.value.page,
          orderDescs: [{ col: "create_dt", desc: true }]
        };
        resData = await qualityFeedback.pageFindByDraftCriteria(params);
        _data = resData.records.map(item => {
          item.createDt = elementDate.format(
            item.createDt,
            "yyyy-MM-dd HH:mm:ss"
          );
          return item;
        });
      }
      listData.value = listData.value.concat(_data);
      loading.value = false;
      const { size, records } = resData;
      if (records.length < size) {
        finished.value = true;
      } else {
        finished.value = false;
      }
    }
    async function onRefresh() {
      refreshing.value = false;
      listData.value = [];
      pagination.value.page = 1;
      finished.value = false;
      await search();
    }
    async function onLoad() {
      pagination.value.page += 1;
      await search();
    }

    /**
     * 跳转到详情页
     */
    function toDetail(item) {
      if (reportRecordType.value == 0) {
        const currentTaskUser = item.groupUserId.indexOf(userId.value) > -1;
        if (currentTaskUser) {
          router.push({
            name: "qualityFeedbackTask",
            query: {
              taskId: item.groupTaskId,
              instId: item.id
            }
          });
          return;
        }
        if (item.status === "END" || !currentTaskUser) {
          // TODO: 要去到详情页
          router.push({
            name: "qualityFeedbackDetail",
            query: {
              instId: item.id
            }
          });
          return;
        }
      } else if (
        item.groupUserId && item.groupUserId.indexOf(userId.value) != -1 &&
        reportRecordType.value == 3
      ) {
        router.push({
          path: "/flowTask",
          query: {
            taskId: item.groupTaskId,
            instId: item.id,
            type: "mobile"
          }
        });
      } else if (reportRecordType.value == 2 || reportRecordType.value == 3) {
        router.push({
          name: "qualityFeedbackDetail",
          query: {
            instId: item.id
          }
        });
      } else if (item.draftType === "GAIZ") {
        router.push({
          name: "changeSizeStart",
          query: {
            draftId: item.id
          }
        });
      } else {
        router.push({
          name: "qualityFeedbackMyStart",
          query: {
            pageType: item.draftType,
            draftId: item.id
          }
        });
      }
    }

    function addContent(item) {
      router.push({
        name: "qualityFeedbackReplenishTask",
        query: {
          instId: item.id,
          businessKey: item.businessKey
        }
      });
    }
    function changeReportPecord(index) {
      reportRecordType.value = index;
      sessionStorage.setItem("reportRecordType", index);
      onRefresh();
    }

    function copyTtitle(title) {
      copy(title);
      Toast("复制单号成功");
    }

    function showStatusName(status) {
      let peek = STATUS_LIST.find(i => i.value == status);
      return peek ? peek.label : "";
    }

    function deleteDraf(item, idx) {
      Dialog.confirm({
        title: "系统提示",
        message: "删除后不可恢复，确定继续操作？"
      }).then(async () => {
        const isLoading = Toast.loading({
          duration: 0,
          message: "正在加载..."
        });
        const res = await qualityFeedback
          .deleteDraft({ id: item.id })
          .finally(() => isLoading.clear());
        if (res.status) {
          listData.value.splice(idx, 1);
          Toast.success("删除草稿成功");
        }
      });
    }
    function viewProductionProgress(item) {
      isShowPopup.value = true;
      orderSelfId.value = item.dyfo_gaiz_apply_ba.mtds_order_id;
    }
    onMounted(() => {
      const _reportRecordType = sessionStorage.getItem("reportRecordType");
      if (_reportRecordType) {
        reportRecordType.value = Number(_reportRecordType);
      }
      onRefresh();
    });
    return {
      isAgent,
      isOppein,
      reportRecordType,

      showDate,
      minDate,
      maxDate,
      dateStr,
      dateRange,
      onDateConfirm,
      changeReportPecord,
      copyTtitle,
      showStatusName,
      deleteDraf,

      BASES,

      LIST_ACCOUNT_TYPE,
      listSearchType,

      formDataParams,

      refreshing,
      loading,
      finished,
      onLoad,
      onRefresh,
      listData,
      toDetail,
      addContent,
      viewProductionProgress,
      isShowPopup,
      orderSelfId
    };
  }
});
</script>
<style lang="scss" scoped>
.search-container {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  padding: 4px;
}
.list-pecord-height {
  border-bottom: 1px solid #eee;
}
.list-container {
  padding: 10px;
  .card {
    font-size: 14px;
    color: #666;
    padding: 6px;
    margin-bottom: 10px;
    box-shadow: 0 0 6px #ccc;
    border-radius: 5px;
    .top,
    .middle,
    .bottom {
      padding: 8px 4px;
    }
    .top,
    .middle {
      display: flex;
      justify-content: space-between;
    }
    .time {
      margin-left: 20px;
      flex-shrink: 0;
    }
    .part-category {
      padding: 2px 10px;
      margin-right: 10px;
      font-size: 14px;
      background-color: #fff;
      border-radius: 5px;
      color: var(--primary-color);
      border: 1px solid var(--primary-color);
      cursor: pointer;
    }
    .node {
      background-color: #efefef;
      padding: 2px 6px;
    }
    .my-task {
      color: var(--primary-color);
      margin-right: 4px;
    }
    .order-no {
      font-size: 12px;
      word-break: break-all;
      line-height: 23px;
    }
    .interval {
      padding: 4px 4px;
    }
    .btn {
      right: 10px;
      background-color: var(--primary-color);
      border-radius: 5px;
      padding: 2px 8px 0px;
      color: white;
      line-height: 22px;
      width: 60px;
      height: 26px;
      text-align: center;
      flex-grow: 0;
      flex-shrink: 0;
    }
    .view-container {
      display: flex;
      justify-content: flex-end;
      padding-top: 0px;
    }
    .view-btn {
      background-color: var(--primary-color);
      border-radius: 5px;
      padding: 4px 8px;
      color: white;
      font-size: 12px;
      width: 75px;
      text-align: center;
    }
  }
  .system-color {
    color: var(--primary-color);
  }
  .ellipsis {
    line-height: 13px;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    line-height: 20px;
  }
}
</style>
<style scoped>
.list_content >>> .van-tabs__line {
  background-color: rgb(253, 138, 44);
  width: 7em;
  border-radius: 2px;
}
.list_content >>> .van-tab--active {
  color: rgb(253, 138, 44);
}
</style>
