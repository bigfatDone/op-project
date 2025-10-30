<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="infoDelivery">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item v-if="!isMarket" label="所属事业部">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassifyId"
              :updateClassify="updateClassify"
              classifyType="infoManage"
            />
          </el-form-item>
          <el-form-item label="信息类型">
            <el-select
              v-model="formParams.infoType"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in classifyInfoTypeList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="!isMarket" label="发布部门">
            <op-org-selector
              v-model="formParams.publishDepartmentId"
            ></op-org-selector>
          </el-form-item>
          <el-form-item v-if="!isMarket" label="信息明细状态">
            <el-select
              v-model="formParams.infoStatus"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in infoStatusList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item v-if="!isMarket" label="签署状态">
            <el-select
              v-model="formParams.flowStatus"
              placeholder="全部"
              clearable
            >
              <el-option
                v-for="item in flowStatusList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="发布时间">
            <el-date-picker
              value-format="timestamp"
              v-model="formParams.infoPublishDt"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
            >
            </el-date-picker>
          </el-form-item>
          <el-form-item>
            <el-input
              style="width: 300px"
              v-model="formParams.keyword"
              placeholder="请输入标题名称/商场名称/编号关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-input
              v-if="!isMarket"
              style="width: 300px"
              v-model="formParams.signerKey"
              placeholder="请输入待签署人姓名/待签署人手机号码关键词搜索"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-input
              v-if="!isMarket"
              style="width: 300px"
              v-model="formParams.orgNo"
              placeholder="请输入商场组织编码"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              v-if="!isMarket && hasPermission('infoDetails_export')"
              type="primary"
              @click="exportInfoDetail"
              >导出</el-button
            >
            <el-button
              :disabled="!Boolean(selectList.length)"
              type="primary"
              @click="batchCancel"
              >批量废弃</el-button
            >
          </el-form-item>
        </el-form>
        <op-table :data="tableData" @selection-change="handleSelectionChange">
          <op-column
            v-for="column in tableHeader"
            :key="column.key"
            :type="column.type"
            :width="column.width"
            :template="column.template"
            :min-width="column.minWidth"
            :label="column.name"
            :prop="column.key"
            :showTooltip="column.showTooltip"
            :fixed="column.fixed"
          >
            <template slot-scope="scope">
              <span
                :class="{
                  orangeColor: scope.row[column.key] === 'PUBLISHED',
                  greenColor: scope.row[column.key] === 'NOT_PUBLISH_YET'
                }"
                v-if="column.type === 'infoDeliveryDicColor'"
                >{{ infoDeliveryDic[scope.row[column.key]] }}</span
              >
              <span v-else-if="column.type === 'title'">
                <el-tooltip effect="dark" placement="top">
                  <div slot="content">
                    <el-tag v-if="isMarket" style="margin-right: 5px">{{
                      scope.row.readStatus ? "已读" : "未读"
                    }}</el-tag>
                    <span> {{ scope.row[column.key] }}</span>
                  </div>
                  <span
                    ><el-tag v-if="isMarket" style="margin-right: 5px">{{
                      scope.row.readStatus ? "已读" : "未读"
                    }}</el-tag>
                    {{ scope.row[column.key] }}</span
                  >
                </el-tooltip>
              </span>
              <span v-else-if="column.type === 'receiveRange'">
                <el-tooltip class="item" effect="dark" placement="top">
                  <div slot="content">
                    <el-tag
                      v-for="item in getReceiveRange(scope.row[column.key])"
                      :key="item"
                      class="elTag"
                      >{{ item }}</el-tag
                    >
                  </div>
                  <div>
                    <el-tag
                      v-for="item in getReceiveRange(scope.row[column.key])"
                      :key="item"
                      class="elTag"
                      >{{ item }}</el-tag
                    >
                    <span></span>
                  </div>
                </el-tooltip>
              </span>
              <span v-else-if="column.type === 'readStatus'">
                <el-tag>{{ scope.row.readStatus ? "已读" : "未读" }}</el-tag>
              </span>
              <span v-else>{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" :width="isMarket ? 100 : 300">
            <template slot-scope="scope">
              <el-button
                v-if="!isMarket"
                type="text"
                @click="viewInfoDelivery(scope.row)"
                >关联信息</el-button
              >
              <el-button type="text" @click="viewInfoDetail(scope.row)"
                >查看</el-button
              >
              <el-button
                v-if="
                  !isMarket &&
                    hasPermission('infoDetails_cancel') &&
                    scope.row.infoStatus === '正常'
                "
                type="text"
                @click="cancelInfoDetail(scope.row)"
                >废弃</el-button
              >
              <el-button
                v-if="!isMarket && scope.row.flowStatus !== '无需签署'"
                type="text"
                @click="viewSignProcess(scope.row)"
                >签署进度</el-button
              >
              <el-button
                v-if="!isMarket && scope.row.flowStatus === '签署中'"
                type="text"
                @click="copySignUrl(scope.row)"
                >复制签署链接</el-button
              >
            </template>
          </op-column>
        </op-table>
      </el-main>
      <el-footer>
        <el-pagination
          @size-change="searchList()"
          @current-change="searchList()"
          :current-page.sync="formParams.pageNo"
          :page-sizes="[10, 20, 50, 100, 200, 300]"
          :page-size.sync="formParams.pageSize"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          class="pagination"
        ></el-pagination>
      </el-footer>
    </el-container>
    <signProcess ref="signProcess"></signProcess>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  getCurrentInstance,
  computed,
  onMounted
} from "vue-demi";
import classifySelector from "../components/classifySelector";
import signProcess from "@/views/infoFeedbackManage/components/signProcess";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import { saveAs } from "file-saver";
import moment from "moment";
import electronicSignature from "@/api/electronicSignature";
import { Message } from "element-ui";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import Permission from "@/mixins/permission";

export default defineComponent({
  name: "infoDelivery",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector,
    signProcess
  },
  watch: {
    "formParams.belongMarketClassifyId": {
      handler: function(val) {
        this.changeClassify();
        this.getClassifyInfoTypeList(val);
      }
    }
  },
  setup(props) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const { $refs } = proxyGetCurrentInstance();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassifyId: "",
      infoType: "",
      publishStatus: "",
      publishDepartmentId: [],
      infoStatus: "",
      flowStatus: "",
      infoPublishDt: "",
      infoPublishBeginDt: "",
      infoPublishEndDt: "",
      keyword: "",
      infoId: "",
      pageNo: 1,
      pageSize: 20,
      sendStatus: "SUCCESS",
      signerKey: "",
      orgNo: "",
      orderDescs: [
        {
          col: "publish_dt",
          desc: true
        }
      ]
    });
    const tableData = ref([]);
    const total = ref(0);
    const groupTableHeader = [
      { width: 50, type: "selection", fixed: "left" },
      { name: "序号", width: 50, type: "index" },
      {
        name: "标题",
        key: "title",
        type: "title",
        width: 200
      },
      { name: "编号", key: "id", width: 150 },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 150 },
      { name: "商场组织编码", key: "orgNo", width: 100 },
      { name: "商场名称", key: "orgName", width: 100 },
      { name: "所属经销部", key: "belongSalesDepartment", width: 100 },
      { name: "所属部门", key: "belongDepartment", width: 100 },
      { name: "所属线别", key: "belongLine", width: 100 },
      { name: "是否已读", key: "readStatus", type: "readStatus", width: 100 },
      { name: "信息明细状态", key: "infoStatus", width: 100 },
      { name: "确认时间", key: "feedbackDt", width: 140 },
      {
        name: "回执内容",
        key: "feedbackMessage",
        showTooltip: true,
        width: 200
      },
      { name: "待签署人", key: "signer", width: 100 },
      { name: "待签署人手机号码", key: "signerMobile", width: 120 },
      { name: "签署状态", key: "flowStatus", width: 100 },
      { name: "签署时间", key: "flowEndDt", width: 140 },
      {
        name: "信息类型",
        key: "infoType",
        width: 100
      },
      {
        name: "发布部门",
        key: "publishDepartment",
        width: 150,
        showTooltip: true
      },
      {
        name: "接收范围",
        key: "receiveRange",
        type: "receiveRange",
        width: 200
      },
      { name: "发布时间", key: "publishDt", width: 140 }
    ];
    const marketTableHeader = [
      { name: "序号", width: 50, type: "index" },
      {
        name: "标题",
        key: "title",
        type: "title",
        width: 200
      },
      { name: "编号", key: "id", width: 150 },
      { name: "确认时间", key: "feedbackDt", width: 140 },
      {
        name: "回执内容",
        key: "feedbackMessage",
        showTooltip: true,
        width: 200
      },
      { name: "待签署人", key: "signer", width: 100 },
      { name: "待签署人手机号码", key: "signerMobile", width: 120 },
      { name: "签署状态", key: "flowStatus", width: 100 },
      { name: "签署时间", key: "flowEndDt", width: 140 },
      {
        name: "信息类型",
        key: "infoType",
        width: 100
      },
      {
        name: "发布部门",
        key: "publishDepartment",
        width: 150,
        showTooltip: true
      },
      {
        name: "接收范围",
        key: "receiveRange",
        type: "receiveRange",
        width: 200
      },
      { name: "发布时间", key: "publishDt", width: 140 }
    ];
    const viewAuthority = ref(true);
    const isMarket = computed(() => {
      // 如果路由参数 type 为 'agent'，则直接返回 true
      if (route.params.type === 'agent') {
        return true;
      }
      // 否则按原逻辑判断
      return user.attributes.departmentType.toLowerCase() !== "oppein";
    });
    const tableHeader = computed(() => {
      if (isMarket.value) {
        return marketTableHeader;
      } else {
        return groupTableHeader;
      }
    });
    const selectList = ref([]);

    const changeClassify = () => {
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (key === "publishDepartmentId") {
          formParams.value[key] = [];
        } else if (
          ![
            "pageSize",
            "belongMarketClassifyId",
            "orderDescs",
            "sendStatus"
          ].includes(key)
        ) {
          formParams.value[key] = "";
        }
      }
      searchList();
    };
    const updateClassify = (marketClassify, userType, isDefaultShow) => {
      if (!marketClassify.length) {
        viewAuthority.value = false;
        return;
      }
      // 非超管监听事业线会促发查询
      if (isDefaultShow) {
        searchList();
      }
    };
    const getAjaxParams = () => {
      if (route.query.infoId) {
        formParams.value.infoId = route.query.infoId;
      }
      const ajaxParams = Object.assign({}, formParams.value);
      if (ajaxParams.infoPublishDt) {
        ajaxParams.infoPublishBeginDt = ajaxParams.infoPublishDt[0];
        ajaxParams.infoPublishEndDt =
          ajaxParams.infoPublishDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      if (!ajaxParams.infoPublishBeginDt) {
        delete ajaxParams.infoPublishBeginDt;
      }
      if (!ajaxParams.infoPublishEndDt) {
        delete ajaxParams.infoPublishEndDt;
      }
      ajaxParams.publishDepartmentId = ajaxParams.publishDepartmentId.join(",");
      delete ajaxParams.infoPublishDt;
      if (isMarket.value) {
        ajaxParams.infoStatus = "NORMAL";
      }
      return ajaxParams;
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      let ajaxFn = "getInfoDetailsList";
      if (isMarket.value) {
        ajaxFn = "getMarketInfoDetailsList";
        localStorage.setItem(
          "infoDetailsParams",
          JSON.stringify(formParams.value)
        );
      }
      infoFeedbackManage[ajaxFn](ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.infoType = projectMixins.data().infoDeliveryDic[
                item.infoType
              ];
              if (item.feedbackDt) {
                item.feedbackDt = moment(item.feedbackDt).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
              item.publishDt = moment(item.publishDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.infoStatus = vm.proxy.getListName(
                vm.proxy.infoStatusList,
                item.infoStatus,
                "value",
                "label"
              );
              item.flowStatus = vm.proxy.getListName(
                vm.proxy.AllFlowStatusList,
                item.flowStatus,
                "value",
                "label"
              );
              if (item.flowEndDt) {
                item.flowEndDt = moment(item.flowEndDt).format(
                  "YYYY-MM-DD HH:mm:ss"
                );
              }
            });
            tableData.value = res.data.records;
            total.value = res.data.total;
          }
        })
        .finally(() => {
          fullscreenLoading.value = false;
        })
        .catch(() => {
          fullscreenLoading.value = false;
        });
    };
    const editInfoDelivery = row => {
      router.push({
        name: "editInfoDelivery",
        query: {
          id: row.id
        }
      });
    };
    const viewInfoDelivery = row => {
      router.push({
        name: "viewInfoDelivery",
        query: {
          businessId: row.relaInfoId
        }
      });
    };
    const viewInfoDetail = row => {
      router.push({
        name: "viewInfoDetails",
        query: {
          id: row.id,
          readStatus: row.readStatus,
          confirmStatus: Boolean(row.feedbackDt)
        }
      });
    };
    const exportInfoDetail = () => {
      const ajaxParams = getAjaxParams();
      infoFeedbackManage.exportInfoDetailsList(ajaxParams).then(res => {
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          "信息明细.xlsx"
        );
      });
    };
    const getReceiveRange = data => {
      let receiveRangeList = [];
      if (data) {
        const currentData = JSON.parse(data);
        for (let key in currentData) {
          if (currentData[key].length) {
            currentData[key].forEach(item => {
              receiveRangeList.push(item.label || item.name || item.orgName);
            });
          }
        }
      }
      return receiveRangeList;
    };
    const cancelInfoDetail = row => {
      vm.proxy
        .$confirm(`发起废弃后，经销商不显示此条"${row.title}"数据`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          fullscreenLoading.value = true;
          infoFeedbackManage
            .discardInfoDetails({
              id: row.id
            })
            .then(res => {
              fullscreenLoading.value = false;
              if (res.status) {
                Message.success(`此条"${row.title}"数据已废弃`);
                row.infoStatus = "已废弃";
              }
            });
        });
    };
    const viewSignProcess = row => {
      fullscreenLoading.value = true;
      infoFeedbackManage
        .infoDetailsSignProcess({
          id: row.id
        })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            $refs.signProcess.showDialog(res.data);
          }
        });
    };
    const batchCancel = () => {
      const cancelId = [];
      selectList.value.forEach(item => {
        if (item.infoStatus === "正常") {
          cancelId.push(item.id);
        }
      });
      if (!cancelId.length) {
        Message("此明细已经废弃，不可重复废弃 ！");
        return;
      }
      fullscreenLoading.value = true;
      infoFeedbackManage
        .batchDiscardInfoDetails({
          idList: cancelId
        })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            Message.success(`批量废弃成功`);
            searchList();
          }
        });
    };
    const handleSelectionChange = val => {
      selectList.value = val;
    };
    const getSignUrl = row => {
      return new Promise((resolve, reject) => {
        fullscreenLoading.value = true;
        let ajaxUrl = "getInfoUrl";
        infoFeedbackManage[ajaxUrl]({ id: row.id }).then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            resolve(res.data);
          } else {
            Message("正在生成签署链接，请稍后再试");
          }
        });
      });
    };
    const copySignUrl = async row => {
      const signUrl = await getSignUrl(row);
      vm.proxy.$copyText(signUrl).then(() => {
        Message.success("复制签署链接成功");
      });
    };
    onMounted(() => {
      if (isMarket.value) {
        vm.proxy.getClassifyInfoTypeList("", true);
        if (localStorage.getItem("infoDetailsParams")) {
          formParams.value = JSON.parse(
            localStorage.getItem("infoDetailsParams")
          );
        }
        searchList();
      }
    });
    return {
      fullscreenLoading,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      isMarket,
      selectList,
      changeClassify,
      updateClassify,
      searchList,
      editInfoDelivery,
      viewInfoDelivery,
      viewInfoDetail,
      exportInfoDetail,
      getReceiveRange,
      cancelInfoDetail,
      viewSignProcess,
      batchCancel,
      handleSelectionChange,
      copySignUrl
    };
  }
});
</script>

<style lang="scss" scoped>
.infoDelivery {
  .orangeColor {
    color: #f59a23;
  }
  .greenColor {
    color: #02830f;
  }
  .elTag {
    margin-right: 5px;
  }
}
</style>
