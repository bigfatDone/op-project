<template>
  <div class="list_content">
    <HeaderBar>
      <span slot="title">安装反馈记录</span>
    </HeaderBar>
    <van-tabs @click="changeReportPecord" class="list-pecord-height">
      <van-tab title="全部"></van-tab>
      <van-tab title="我的草稿"></van-tab>
    </van-tabs>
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
          v-for="item of listData"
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
                <span>{{ item.title }}</span>
              </div>
            </div>
            <div class="middle interval">
              <div></div>
              <div class="time">{{ item.createDt }}</div>
            </div>
            <div class="bottom interval">
              <div class="order-no">
                {{ item.id + "-" + item.productionOrderContractNo }}
                <span
                  class="el-icon-document-copy"
                  style="padding-left: 2px;"
                  @click.stop="
                    copyTtitle(item.id + '-' + item.productionOrderContractNo)
                  "
                ></span>
              </div>
            </div>
          </template>
        </div>

        <div v-if="listData.length === 0">
          <van-empty description="暂无数据" />
        </div>
      </van-list>
    </van-pull-refresh>
  </div>
</template>
<script>
import { defineComponent, ref, onActivated } from "vue-demi";
import { useRouter } from "@/hooks/useVueApi";
import useUserInfo from "@/hooks/useUserInfo";
import workflowApi from "@/api/miopFlowCenter";
import qualityFeedback from "@/api/qualityFeedback";
import { getFlowCenterParams } from "@/helper";
import { BASES, LIST_ACCOUNT_TYPE } from "./constract/dict";
import elementDate from "element-ui/lib/utils/date";
import { useClipboard } from "@vueuse/core";
import { Toast } from "vant";
export default defineComponent({
  setup() {
    const router = useRouter();
    const { copy } = useClipboard();
    const { userId, isAgent, isOppein, userName } = useUserInfo();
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
      const params = {
        rolePlatformType: "ASSP",
        processInstanceParam: {
          modelKey: {
            value: ["AZFKLC"],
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

      /** 经销商逻辑 */
      if (isAgent.value) {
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
        params.formTableParam = [
          getFlowCenterParams("dyfo_installation_feedback", formParams)
        ];
      }

      /** 集团逻辑 */
      if (isOppein.value) {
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
      if (reportRecordType.value == 0) {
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
          modelKeyList: ["AZFKLC"],
          pageSize: pagination.value.pageSize,
          pageNo: pagination.value.page
        };
        resData = await qualityFeedback.getDraftPageFindByCriteria(params);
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
            name: "qualityFeedbackTaskOld",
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
            name: "qualityFeedbackDetailOld",
            query: {
              instId: item.id
            }
          });
          return;
        }
      } else {
        router.push({
          name: "qualityFeedbackStartOld",
          query: {
            flowKey: item.modelKey,
            businessKey: item.businessKey,
            draftId: item.id
          }
        });
      }
    }

    function changeReportPecord(index) {
      reportRecordType.value = index;
      onRefresh();
    }

    function copyTtitle(title) {
      copy(title);
      Toast("复制单号成功");
    }

    onActivated(() => {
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
      toDetail
    };
  }
});
</script>
<style lang="scss" scoped>
@import "@/assets/css/element-variables.scss";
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
      color: $--color-primary;
      border: 1px solid $--color-primary;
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
    }
    .interval {
      padding: 4px 4px;
    }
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
