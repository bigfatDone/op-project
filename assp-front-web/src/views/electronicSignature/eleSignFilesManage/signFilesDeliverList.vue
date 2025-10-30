<template>
  <div v-loading.fullscreen.lock="fullscreenLoading" class="filesDeliver">
    <el-container>
      <el-main>
        <el-form class="searchForm" ref="form" :inline="true">
          <el-form-item label="所属事业部" v-if="!isMarket">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :updateClassify="updateClassify"
            />
          </el-form-item>
          <el-form-item label="资料类型">
            <el-select v-model="formParams.type" placeholder="全部" clearable>
              <el-option
                v-for="item in eleTemplateTypeList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="状态" v-if="!isMarket">
            <el-select v-model="formParams.status" placeholder="全部" clearable>
              <el-option
                v-for="item in dataStatusList"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <el-form-item label="更新时间" v-if="!isMarket">
            <el-date-picker
              value-format="timestamp"
              v-model="formParams.publishDt"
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
              placeholder="签署资料发布ID/签署资料发布名称关键字"
              clearable
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="searchList">搜索</el-button>
            <el-button
              v-if="!isMarket && hasPermission('signFilesDeliverExport')"
              type="primary"
              @click="exportFilesDeliver"
              >导出</el-button
            >
            <el-button
              v-if="!isMarket && hasPermission('signFilesDeliverCreate')"
              type="primary"
              icon="el-icon-plus"
              @click="createFilesDeliver"
              >创建发布</el-button
            >
          </el-form-item>
        </el-form>
        <op-table :data="tableData">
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
          >
            <template slot-scope="scope">
              <span :class="column.className">{{ scope.row[column.key] }}</span>
            </template>
          </op-column>
          <op-column fixed="right" label="操作" width="250">
            <template slot-scope="scope">
              <template v-if="!isMarket">
                <el-button
                  type="text"
                  @click="editFilesDeliver(scope.row, 'signFilesApplyDetail')"
                  >签署资料申请明细</el-button
                >
                <el-button
                  v-if="hasPermission('signFilesDeliverEdit')"
                  type="text"
                  @click="editFilesDeliver(scope.row, 'signFilesDeliverEdit')"
                  >编辑</el-button
                >
                <el-popconfirm
                  title="是否变更状态？"
                  @confirm="changeStatus(scope.row)"
                  v-if="hasPermission('signFilesDeliverStatus')"
                >
                  <el-button
                    type="text"
                    slot="reference"
                    style="margin-left: 10px"
                    >{{
                      scope.row.status === "已上线" ? "下线" : "上线"
                    }}</el-button
                  >
                </el-popconfirm>

                <el-popconfirm
                  title="删除后该资料将无法再使用！"
                  @confirm="deleteFilesDeliver(scope.row)"
                  v-if="hasPermission('signFilesDeliverDelete')"
                >
                  <el-button
                    type="text"
                    slot="reference"
                    style="margin-left: 10px"
                    >删除</el-button
                  >
                </el-popconfirm>
              </template>
              <template v-else>
                <el-button type="text" @click="toStart(scope.row)"
                  >发起申请</el-button
                >
                <el-button type="text" @click="toViewApplyDetail(scope.row)"
                  >查看已发起的申请</el-button
                >
              </template>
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
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import projectMixins from "../mixins/index";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import electronicSignature from "@/api/electronicSignature";
import { saveAs } from "file-saver";
import moment from "moment";
import Permission from "@/mixins/permission";
import { Message } from "element-ui";

export default defineComponent({
  name: "filesDeliver",
  mixins: [projectMixins, Permission],
  components: {
    classifySelector
  },
  watch: {
    "formParams.belongMarketClassify": {
      handler: function(val) {
        this.changeClassify();
      }
    }
  },
  setup(props, { emit }) {
    const vm = getCurrentInstance();
    const router = useRouter();
    const route = useRoute();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const fullscreenLoading = ref(false);
    const formParams = ref({
      belongMarketClassify: "",
      type: null,
      status: null,
      publishDt: "",
      updateStartTime: "",
      updateEndTime: "",
      keyword: "",
      pageNo: 1,
      pageSize: 20,
      orderDescs: [
        {
          col: "last_update_dt",
          desc: true
        }
      ]
    });
    const tableData = ref([]);
    const total = ref(0);
    const gruopTableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "资料发布ID", key: "id", width: 150 },
      {
        name: "资料发布名称",
        key: "name",
        width: 200,
        showTooltip: true,
        template: (h, props) => {
          return h(
            "el-link",
            {
              props: {
                type: "primary",
                size: "small"
              },
              style: {
                fontSize: "12px"
              },
              on: {
                click: () => {
                  editFilesDeliver(props.row, "signFilesDeliverView");
                }
              }
            },
            [props.row.name]
          );
        }
      },
      { name: "所属事业部", key: "belongMarketClassifyName", width: 140 },
      { name: "资料类型", key: "type", width: 100 },
      {
        name: "状态",
        key: "status",
        width: 100
      },
      { name: "更新人", key: "lastUpdator", width: 140 },
      {
        name: "更新时间",
        key: "lastUpdateDt",
        width: 200
      },
      { name: "创建人", key: "creator", width: 140 },
      {
        name: "创建时间",
        key: "createDt",
        width: 200
      }
    ];
    const marketTableHeader = [
      { name: "序号", width: 50, type: "index" },
      { name: "签署资料发布ID", key: "id" },
      {
        name: "签署资料发布名称",
        key: "name",
        showTooltip: true
      },
      { name: "所属事业部", key: "belongMarketClassifyName" },
      { name: "签署资料类型", key: "type" },
      {
        name: "要求说明",
        key: "requiredDesc",
        showTooltip: true
      },
      {
        name: "更新时间",
        key: "lastUpdateDt"
      }
    ];
    const tableHeader = computed(() => {
      return isMarket.value ? marketTableHeader : gruopTableHeader;
    });
    const viewAuthority = ref(true);
    const isMarket = computed(() => {
      return user.attributes.departmentType.toLowerCase() !== "oppein";
    });

    const changeClassify = () => {
      if (isMarket.value) {
        return;
      }
      for (let key in formParams.value) {
        if (key === "pageNo") {
          formParams.value[key] = 1;
        } else if (
          !["pageSize", "belongMarketClassify", "orderDescs"].includes(key)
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
      const ajaxParams = Object.assign({}, formParams.value);
      if (ajaxParams.publishDt) {
        ajaxParams.updateStartTime = ajaxParams.publishDt[0];
        ajaxParams.updateEndTime =
          ajaxParams.publishDt[1] + 24 * 60 * 60 * 1000 - 1;
      }
      if (!ajaxParams.updateStartTime) {
        delete ajaxParams.updateStartTime;
      }
      if (!ajaxParams.updateEndTime) {
        delete ajaxParams.updateEndTime;
      }
      delete ajaxParams.publishDt;
      if (isMarket.value) {
        delete ajaxParams.status;
        delete ajaxParams.belongMarketClassify;
      }
      return ajaxParams;
    };
    const searchList = () => {
      if (!viewAuthority.value) {
        return;
      }
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      let ajaxFn = "dataReleaseList";
      if (isMarket.value) {
        ajaxFn = "dataReleasePageByAuthList";
        localStorage.setItem(
          "signFilesDeliverListParams",
          JSON.stringify(ajaxParams)
        );
      }
      electronicSignature[ajaxFn](ajaxParams)
        .then(res => {
          if (res.status) {
            res.data.records.forEach(item => {
              item.type = vm.proxy.getListName(
                vm.proxy.templateTypeList,
                item.type,
                "value",
                "label"
              );
              item.status = vm.proxy.getListName(
                vm.proxy.dataStatusList,
                item.status,
                "value",
                "label"
              );
              item.lastUpdateDt = moment(item.lastUpdateDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
              item.createDt = moment(item.createDt).format(
                "YYYY-MM-DD HH:mm:ss"
              );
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
    const editFilesDeliver = (row, routerName) => {
      const copyRow = JSON.parse(JSON.stringify(row));
      copyRow.type = vm.proxy.getListKey(
        vm.proxy.templateTypeList,
        copyRow.type,
        "value",
        "label"
      );
      if (routerName === "signFilesApplyDetail") {
        router.push({
          name: routerName,
          query: {
            id: copyRow.id
          }
        });
      } else {
        router.push({
          name: routerName,
          query: {
            businessId: copyRow.id,
            data: JSON.stringify(copyRow)
          }
        });
      }
    };
    const createFilesDeliver = () => {
      router.push({
        name: "signFilesDeliverCreate"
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
    const deleteFilesDeliver = row => {
      fullscreenLoading.value = true;
      electronicSignature
        .deleteDataRelease({
          id: row.id
        })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            Message.success(`您已成功删除该模板！`);
            searchList();
          }
        });
    };
    const changeStatus = row => {
      fullscreenLoading.value = true;
      electronicSignature
        .switchStatus({
          id: row.id,
          status: row.status === "已上线" ? "DOWN" : "UP"
        })
        .then(res => {
          fullscreenLoading.value = false;
          if (res.status) {
            Message.success(`变更状态成功！`);
            searchList();
          }
        });
    };
    const toSignFilesDetail = row => {
      router.push({
        name: "signFilesDetail",
        query: {
          id: row.id
        }
      });
    };
    const exportFilesDeliver = () => {
      fullscreenLoading.value = true;
      const ajaxParams = getAjaxParams();
      delete ajaxParams.pageNo;
      delete ajaxParams.pageSize;
      electronicSignature.reportEleTemalatePub(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        const folderName = `电子签发布导出文档(${moment(
          new Date().getTime()
        ).format("YYYY-MM-DD")})`;
        saveAs(
          new Blob([res], { type: "application/vnd.ms-excel" }),
          `${folderName}.xlsx`
        );
      });
    };
    const toStart = row => {
      row.type = vm.proxy.getListKey(
        vm.proxy.templateTypeList,
        row.type,
        "value",
        "label"
      );
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
        user.attributes.orgId +
        "&orgBelongMarketClassify=" +
        row.belongMarketClassify;
      vm.proxy.$http.get(url).then(response => {
        const res = response.data;
        if (res.status) {
          let queryOb = {};
          queryOb["user"] = user;
          queryOb["row"] = row;
          queryOb["org"] = res.data[0];
          sessionStorage.setItem(
            "flowQueryOb",
            Base64.encode(JSON.stringify(queryOb))
          );
          router.push({
            name: "flowStart",
            query: {
              flowKey: "ZLSJSQ",
              type: "eleSign",
              routeName: route.name
            }
          });
        }
      });
    };
    const toViewApplyDetail = row => {
      emit("handleViewApplyDetail", row);
    };
    onMounted(() => {
      if (
        isMarket.value &&
        localStorage.getItem("signFilesDeliverListParams")
      ) {
        formParams.value = JSON.parse(
          localStorage.getItem("signFilesDeliverListParams")
        );
        searchList();
      } else if (isMarket.value) {
        searchList();
      }
    });
    return {
      fullscreenLoading,
      user,
      formParams,
      tableData,
      total,
      tableHeader,
      viewAuthority,
      isMarket,
      changeClassify,
      updateClassify,
      searchList,
      editFilesDeliver,
      createFilesDeliver,
      getReceiveRange,
      deleteFilesDeliver,
      toSignFilesDetail,
      exportFilesDeliver,
      changeStatus,
      toStart,
      toViewApplyDetail
    };
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      if (
        ["signFilesDeliverCreate", "signFilesDeliverEdit"].includes(from.name)
      ) {
        vm.searchList();
      }
    });
  }
});
</script>

<style lang="scss" scoped>
.filesDeliver {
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
