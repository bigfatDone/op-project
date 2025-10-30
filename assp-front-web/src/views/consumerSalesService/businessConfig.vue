<template>
  <div>
    <div class="custom-tree-container">
      <el-card class="box-card">
        <div
          class="dictionaryIitem"
          :class="{ activeList: item.isActive }"
          v-for="(item, index) in asideList"
          :key="index"
          v-show="!item.isHidden"
          @click="selectAside(item)"
        >
          {{ item.name }}
        </div>
      </el-card>
      <div class="detailsSection" v-if="selectedAside.contentType != 'other'">
        <el-button
          class="exportButton"
          type="primary"
          size="mini"
          @click.stop="addData()"
          v-if="exportBtnAuth"
        >
          +添加
        </el-button>
        <el-button
          class="exportButton"
          type="primary"
          size="mini"
          @click.stop="exportToExcel()"
          v-if="selectedAside.buttonList.includes('export')"
        >
          导出
        </el-button>
        <div
          class="search-container"
          v-if="selectedAside.key === 'azfklcjdshr'"
        >
          <el-row :gutter="10">
            <el-col :span="3">
              <el-select
                v-model="AZFKmarketParams.flowNodeId"
                style="width:100%;"
                placeholder="流程节点"
                clearable
              >
                <el-option
                  :label="option.label"
                  :value="option.value"
                  v-for="(option, index) in flowNodeOptions"
                  :key="index"
                ></el-option>
              </el-select>
            </el-col>
            <el-col :span="3">
              <el-select
                clearable
                v-model="AZFKmarketParams.categoryCode"
                placeholder="一级品类"
              >
                <el-option
                  :label="item.label"
                  :value="item.value"
                  v-for="item in ROOT_category"
                  :key="item.id"
                ></el-option>
              </el-select>
            </el-col>
            <el-col :span="3">
              <el-select
                style="width:100%"
                v-model="AZFKmarketParams.base"
                placeholder="基地"
                clearable
              >
                <el-option
                  :label="option"
                  :value="option"
                  v-for="(option, index) in allBases"
                  :key="index"
                ></el-option>
              </el-select>
            </el-col>
            <el-col :span="3">
              <el-select
                v-model="AZFKmarketParams.responsibility"
                style="width:100%"
                placeholder="责任初判"
                clearable
              >
                <el-option label="商场责" value="market_design"></el-option>
                <el-option label="公司责" value="factory_category"></el-option>
                <el-option
                  label="运损责"
                  value="shipping_damage_category"
                ></el-option>
              </el-select>
            </el-col>
            <el-col :span="3">
              <el-select
                v-model="AZFKmarketParams.status"
                style="width:100%"
                placeholder="状态"
                clearable
              >
                <el-option label="有效" value="EFFECTIVE"></el-option>
                <el-option label="已删除" value="DELETED"></el-option>
              </el-select>
            </el-col>
            <el-col :span="3">
              <el-select
                style="width:100%"
                v-model="AZFKmarketParams.refineType"
                placeholder="改善类型"
                clearable
              >
                <el-option label="制程改善" value="制程改善"></el-option>
                <el-option label="运损改善" value="运损改善"></el-option>
                <el-option label="产品改善" value="产品改善"></el-option>
                <el-option label="工艺改善" value="工艺改善"></el-option>
                <el-option label="软件改善" value="软件改善"></el-option>
              </el-select>
            </el-col>
            <el-col :span="3">
              <el-input
                style="width:100%"
                clearable
                v-model="AZFKmarketParams.assignee"
                placeholder="人员姓名模糊查询"
              ></el-input>
            </el-col>
            <el-col :span="2">
              <el-button
                type="primary"
                @click="
                  search({
                    key: 'azfklcjdshr'
                  })
                "
                >搜索</el-button
              >
            </el-col>
          </el-row>
          <div style="padding: 8px 4px;">
            <span>注意：</span>
            <span>1. 改制相关配置相同条件只配置一行，可配多人；</span>
            <span>2. 问题反馈相关配置相同条件可配多行，一行只配一人。</span>
          </div>
        </div>
        <div
          class="search-container"
          v-if="selectedAside.key === 'azjxsgzfyjspz'"
        >
          <el-row :gutter="10">
            <el-col :span="3">
              <el-select
                v-model="KSGZmarketParams.confStatus"
                style="width:100%"
                placeholder="状态"
                clearable
              >
                <el-option label="有效" value="AVAILABLE"></el-option>
                <el-option label="失效" value="UNAVAILABLE"></el-option>
              </el-select>
            </el-col>
            <el-col :span="4">
              <el-input
                style="width:100%"
                clearable
                v-model="KSGZmarketParams.firCategoryName"
                placeholder="一级品类查询"
              ></el-input>
            </el-col>
            <el-col :span="4">
              <el-input
                style="width:100%"
                clearable
                v-model="KSGZmarketParams.secCategoryName"
                placeholder="二级品类查询"
              ></el-input>
            </el-col>
            <el-col :span="2">
              <el-button
                type="primary"
                @click="
                  search({
                    key: 'azjxsgzfyjspz'
                  })
                "
                >搜索</el-button
              >
            </el-col>
          </el-row>
        </div>
        <div v-loading="loading">
          <div
            v-if="
              !loading &&
                [
                  'azfklcjdshr',
                  'yufdfwsqy',
                  'azwxjspz',
                  'azfkjxsjspz',
                  'azjxsgzfyjspz',
                  'fwqzdy',
                  'sjxbxz'
                ].includes(selectedAside.key)
            "
          >
            <op-table :data="data" :row-style="rowStyle" :stripe="false">
              <op-column
                v-for="(column, index) in asideList.find(
                  item => item.isActive === true
                ).header"
                :key="index"
                :type="column.type"
                :width="column.width"
                :template="column.template"
                :min-width="column.minWidth"
                :label="column.name"
                :prop="column.key"
                :fixed="column.fixed"
              ></op-column>
            </op-table>
            <el-pagination
              v-if="total > 0"
              @size-change="search()"
              @current-change="search()"
              :current-page.sync="marketParams.pageNo"
              :page-sizes="[10, 20, 50, 100, 200, 300]"
              :page-size.sync="marketParams.pageSize"
              :total="total"
              layout="total, sizes, prev, pager, next, jumper"
              class="pagination"
            ></el-pagination>
          </div>
          <div class="treeSection" v-if="selectedAside.contentType === 'tree'">
            <el-tree :data="treeData"></el-tree>
          </div>
        </div>
      </div>
      <div class="detailsSection" v-else>
        <serviceProvider type="nwrypz" v-if="selectedAside.key === 'nwrypz'" />
        <serviceProvider
          type="fwsfwqy"
          v-if="selectedAside.key === 'fwsfwqy'"
        />
        <serviceProviderStatus
          type="fwqzdy"
          v-if="selectedAside.key === 'fwqzdy'"
        />
        <PriceLineLimit type="sjxbxz" v-if="selectedAside.key === 'sjxbxz'" />
      </div>
      <serviceProviderServiceAreaDialog
        :handleType="handleType"
        :dialogVisible.sync="dialogFormVisible"
        :refreshData="search"
        :listData="listData"
        v-if="dialogFormVisible"
      ></serviceProviderServiceAreaDialog>
      <installAuditorDialog
        :flowNodeOptions="flowNodeOptions"
        :allBases="allBases"
        :handleType="handleType"
        :dialogVisible.sync="installAuditorDialogVisible"
        :refreshData="search"
        v-if="installAuditorDialogVisible"
      ></installAuditorDialog>
      <installAcountConfigDialog
        ref="installAcountConfigDialog"
        @updataList="updataList(4)"
      ></installAcountConfigDialog>
      <changeSizeAcountConfig
        ref="changeSizeAcountConfig"
        @updataList="updataList(5)"
      ></changeSizeAcountConfig>
      <acountConfigDialog
        ref="acountConfigDialog"
        @updataList="updataList(8)"
      ></acountConfigDialog>
    </div>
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
import consumerSalesService from "@/api/consumerSalesService";
import { Message, MessageBox } from "element-ui";
import Permission from "@/mixins/permission";
import serviceProviderServiceAreaDialog from "./components/serviceProviderServiceAreaDialog";
import installAuditorDialog from "./components/installAuditorDialog";
import exportExcel from "@/excel/commonExport";
import webexportExcel from "@/excel/webExport.js";
import installAcountConfigDialog from "./components/installAcountConfigDialog";
import acountConfigDialog from "./components/acountConfigDialog";
import changeSizeAcountConfig from "./components/changeSizeAcountConfig.vue";
import { HookFunction } from "@oppein/oppein-component";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import { useRoute } from "@/hooks/useVueApi";
import serviceProvider from "./businessConfigTable/serviceProvider.vue";
import serviceProviderStatus from "./components/serviceProviderStatus.vue";
import PriceLineLimit from "./components/priceLineLimit.vue";

const { useDictData } = HookFunction;
export default defineComponent({
  name: "businessConfig",
  mixins: [Permission],
  components: {
    serviceProvider,
    serviceProviderServiceAreaDialog,
    installAuditorDialog,
    installAcountConfigDialog,
    acountConfigDialog,
    changeSizeAcountConfig,
    serviceProviderStatus,
    PriceLineLimit
  },
  setup(props) {
    const route = useRoute();
    const { $refs } = proxyGetCurrentInstance();
    let dialogFormVisible = ref(false);
    let installAuditorDialogVisible = ref(false);
    const installAcountConfigDialog = ref(null);
    const changeSizeAcountConfig = ref(null);
    const { proxy } = getCurrentInstance();
    const marketParams = ref({
      pageSize: 20,
      pageNo: 1
    });
    const AZFKmarketParams = ref({});
    const KSGZmarketParams = ref({});
    const flowNodeOptions = [
      { label: "问题处理", value: "Activity_1e27fgg" },
      { label: "问题改善", value: "Activity_1n3tvzj" },
      { label: "软件改善", value: "Activity_00ubp6y" },
      { label: "改制点师傅接单", value: "Activity_gaiz_0" },
      { label: "改制点师傅包装", value: "Activity_gaiz_1" },
      { label: "改制点师傅发货", value: "Activity_gaiz_2" },
      { label: "节点兜底人", value: "Activity_gaiz_3" },
      { label: "未接单超时通知人", value: "Activity_gaiz_4" }
    ];
    const allBases = [
      "清远基地",
      "成都基地",
      "无锡基地",
      "天津基地",
      "武汉基地",
      "西安基地",
      "昆明基地"
    ];
    let asideList = ref([
      {
        name: "用于分单-服务商服务区域",
        key: "yufdfwsqy",
        isActive: false,
        isHidden: true,
        contentType: "table",
        header: [
          {
            name: "序号",
            type: "index",
            fixed: "left"
          },
          {
            name: "服务商名称",
            width: 200,
            key: "supplierName",
            fixed: "left"
          },
          { name: "服务商编码", width: 200, key: "supplierCode" },
          { name: "服务区域", key: "regionText" },
          {
            name: "创建时间",
            key: "createDt",
            type: "date"
          },
          {
            name: "创建人",
            width: 200,
            key: "creator"
          },
          {
            name: "操作",
            template: (h, props) => {
              if (
                proxy.hasPermission("businessConfig-edit-button", "ASSP_CS")
              ) {
                return h(
                  "el-button",
                  {
                    props: {
                      type: "text"
                    },
                    on: {
                      click: () => {
                        editServicer(props.row);
                      }
                    }
                  },
                  "编辑"
                );
              }
            },
            fixed: "right",
            width: 100
          }
        ],
        buttonList: ["add", "export"]
      },
      {
        name: "安装反馈-现象一级-二级",
        key: "azfk_xx",
        isActive: false,
        contentType: "tree",
        buttonList: ["export"]
      },
      {
        name: "安装反馈-责任大类一级-二级",
        key: "azfk_zr",
        isActive: false,
        contentType: "tree",
        buttonList: ["export"]
      },
      {
        name: "安装反馈-流程节点审核人",
        key: "azfklcjdshr",
        isActive: false,
        contentType: "table",
        header: [
          { name: "流程节点", key: "flowNodeName" },
          { name: "一级品类", width: 120, key: "categoryNames" },
          { name: "基地", width: 80, key: "base" },
          {
            name: "责任初判",
            width: 100,
            key: "responsibility",
            template: (h, props) => {
              return translateResponsibility(props.row.responsibility);
            }
          },
          { name: "改善类型", width: 100, key: "refineType" },
          { name: "配置人员", width: 120, key: "assignee" },
          { name: "人员工号", width: 100, key: "assigneeNo" },
          { name: "备注", width: 80, key: "remark" },
          {
            name: "状态",
            width: 80,
            key: "status",
            template: (h, props) => {
              return translateStatus(props.row.status);
            }
          },
          { name: "更新人", width: 100, key: "lastUpdator" },
          { name: "更新时间", width: 200, key: "lastUpdateDt", type: "date" },
          {
            name: "操作",
            template: (h, props) => {
              if (
                proxy.hasPermission(
                  "businessConfig-azfklcjdshr-delete-button",
                  "ASSP_CS"
                ) &&
                props.row.status !== "DELETED"
              ) {
                return h(
                  "el-button",
                  {
                    props: {
                      type: "text"
                    },
                    on: {
                      click: () => {
                        deleteInstallFeedbackeList(props.row);
                      }
                    }
                  },
                  "删除"
                );
              }
            },
            width: 100,
            fixed: "right"
          }
        ],
        buttonList: ["add", "export"]
      },
      {
        name: "安装/维修结算配置",
        key: "azwxjspz",
        isActive: false,
        contentType: "table",
        header: [
          {
            name: "操作",
            template: (h, props) => {
              if (
                proxy.hasPermission(
                  "businessConfig-azwxjspz-expire-button",
                  "ASSP_CS"
                ) &&
                props.row.status === "AVAILABLE"
              ) {
                return h(
                  "el-button",
                  {
                    props: {
                      type: "text"
                    },
                    on: {
                      click: () => {
                        handleExpire(props.row);
                      }
                    }
                  },
                  "失效"
                );
              }
            },
            fixed: "left",
            width: 100
          },
          {
            name: "单据类型",
            key: "bpmType",
            template: (h, props) => {
              return translateBpmType(props.row.bpmType);
            }
          },
          { name: "物料名称", key: "materielName", width: 200 },
          {
            name: "是否当年承担",
            key: "currentYear",
            width: "100",
            template: (h, props) => {
              return translateBoolean(props.row.currentYear);
            }
          },
          {
            name: "收益承担部门",
            key: "profitDepartName",
            width: 140
          },
          {
            name: "收益承担部门编码",
            key: "profitDepartCode",
            width: 120
          },
          { name: "承担部门组织", key: "profitOrgName", width: 140 },
          { name: "承担部门组织编码", key: "profitOrgCode", width: 120 },
          {
            name: "状态",
            key: "status",
            template: (h, props) => {
              return translateExpire(props.row.status);
            }
          },
          {
            name: "创建人",
            key: "creator"
          },
          { name: "更新时间", key: "lastUpdateDt", type: "date", width: 140 },
          {
            name: "备注",
            key: "remark",
            width: 200
          },
          {
            name: "失效备注",
            key: "invalidRemark",
            width: 200
          }
        ],
        buttonList: ["add"]
      },
      {
        name: "安装反馈-对经销商结算配置",
        key: "azfkjxsjspz",
        isActive: false,
        contentType: "table",
        header: [
          {
            name: "操作",
            template: (h, props) => {
              if (
                proxy.hasPermission(
                  "businessConfig-azfkjxsjspz-edit-button",
                  "ASSP_CS"
                )
              ) {
                return h(
                  "el-button",
                  {
                    props: {
                      type: "text"
                    },
                    on: {
                      click: () => {
                        changeSizeEdit(props.row);
                      }
                    }
                  },
                  "编辑"
                );
              }
            },
            fixed: "left",
            width: 100
          },
          {
            name: "所属业务",
            key: "businessType"
          },
          {
            name: "业务主体",
            key: "businessEntity",
            width: 150
          },
          {
            name: "生产车间",
            key: "workshopName",
            width: 150
          },
          {
            name: "车间编码",
            key: "workshopCode",
            width: 150
          },
          {
            name: "单据类型",
            key: "bpmType",
            template: (h, props) => {
              return translateBpmType(props.row.bpmType);
            }
          },
          { name: "物料名称", key: "materielName", width: 200 },
          { name: "物料编码", key: "materielCode", width: 200 },
          {
            name: "是否当年承担",
            key: "currentYear",
            width: "100",
            template: (h, props) => {
              return translateBoolean(props.row.currentYear);
            }
          },
          {
            name: "收益承担部门",
            key: "profitDepartName",
            width: 140
          },
          {
            name: "收益承担部门编码",
            key: "profitDepartCode",
            width: 120
          },
          { name: "承担部门组织", key: "profitOrgName", width: 140 },
          { name: "承担部门组织编码", key: "profitOrgCode", width: 120 },
          {
            name: "状态",
            key: "status",
            template: (h, props) => {
              return translateExpire(props.row.status);
            }
          },
          {
            name: "更新人",
            key: "lastUpdator"
          },
          { name: "更新时间", key: "lastUpdateDt", type: "date", width: 140 },
          {
            name: "备注",
            key: "remark",
            width: 200
          }
        ],
        buttonList: ["add"]
      },
      {
        name: "服务商服务区域",
        key: "fwsfwqy",
        isActive: false,
        contentType: "other",
        buttonList: []
      },
      {
        name: "服务商状态对应",
        key: "fwqzdy",
        isActive: false,
        contentType: "other",
        buttonList: []
      },
      {
        name: "内务人员配置",
        key: "nwrypz",
        isActive: false,
        contentType: "other",
        buttonList: []
      },
      {
        name: "安装反馈-经销商改制费用计算配置",
        key: "azjxsgzfyjspz",
        isActive: false,
        contentType: "table",
        header: [
          {
            name: "操作",
            template: (h, props) => {
              if (
                proxy.hasPermission(
                  "businessConfig-azjxsgzfyjspz-expire-button",
                  "ASSP_CS"
                ) &&
                props.row.confStatus === "AVAILABLE"
              ) {
                return h(
                  "el-button",
                  {
                    props: {
                      type: "text"
                    },
                    on: {
                      click: () => {
                        handleCountOperate(props.row);
                      }
                    }
                  },
                  "失效"
                );
              }
            },
            fixed: "left",
            width: 100
          },
          {
            name: "一级品类",
            key: "firCategoryName"
          },
          {
            name: "二级品类",
            key: "secCategoryName"
          },
          {
            name: "厚度(mm毫米)",
            key: "thickness"
          },
          {
            name: "新板改制定价(单位：元/㎡)",
            key: "price"
          },
          {
            name: "状态",
            key: "confStatus",
            template: (h, props) => {
              return translateExpire(props.row.confStatus);
            }
          },
          {
            name: "更新人",
            key: "lastUpdator"
          },
          { name: "更新时间", key: "lastUpdateDt", type: "date", width: 140 },
          {
            name: "备注",
            key: "remark",
            width: 200
          }
        ],
        buttonList: ["add"]
      },
      {
        name: "审价线别限制",
        key: "sjxbxz",
        isActive: false,
        contentType: "other",
        buttonList: []
      }
    ]);
    let total = ref(0);
    let loading = ref(false);
    let data = ref([]);
    let handleType = ref("add");
    let listData = ref({});
    let selectedAside = ref({
      name: "",
      key: "",
      isActive: false,
      contentType: "",
      buttonList: []
    });
    const exportBtnAuth = computed(() => {
      let exportBtnAuthStatus = false;
      const currentAsideList = asideList.value.find(x => x.isActive);
      if (currentAsideList) {
        const btnName = `businessConfig-${currentAsideList.key}-add-button`;
        if (
          proxy.hasPermission(btnName, "ASSP_CS") &&
          selectedAside.value.buttonList.includes("add")
        ) {
          exportBtnAuthStatus = true;
        }
      }
      return exportBtnAuthStatus;
    });
    let treeData = ref([]);
    const { getTreeDictData } = useDictData([
      "ROOT_ASSP_CS_liability_category",
      "ROOT_ASSP_CS_appearance_category"
    ]);
    const { ROOT_category, getDictData } = useDictData(["ROOT_category"]);
    const exportToExcel = () => {
      loading.value = true;
      switch (selectedAside.value.key) {
        case "yufdfwsqy":
          consumerSalesService
            .supplierRegionExport(marketParams.value)
            .then(res => {
              if (res.status === 200) {
                exportExcel(res.data, "用于分单服务商服务区域导出");
              }
            })
            .finally(() => {
              loading.value = false;
            });
          break;
        case "azfklcjdshr":
          consumerSalesService
            .exportInstallFeedbackeList()
            .then(res => {
              if (res.status === 200) {
                exportExcel(res.data, "安装反馈流程节点审核人导出");
              }
            })
            .finally(() => {
              loading.value = false;
            });
          break;
        case "azfk_xx":
          {
            const headLists = [
              {
                name: "名称",
                key: "label"
              },
              {
                name: "值",
                key: "value"
              },
              {
                name: "描述",
                key: "description"
              }
            ];
            webexportExcel(
              treeData.value,
              headLists,
              "安装反馈-现象一级-二级字典"
            );
            setTimeout(() => {
              loading.value = false;
            }, 500);
          }
          break;
        case "azfk_zr":
          {
            {
              const headLists = [
                {
                  name: "名称",
                  key: "label"
                },
                {
                  name: "值",
                  key: "value"
                },
                {
                  name: "描述",
                  key: "description"
                }
              ];
              webexportExcel(
                treeData.value,
                headLists,
                "安装反馈-责任大类一级-二级字典"
              );
              setTimeout(() => {
                loading.value = false;
              }, 500);
            }
          }
          break;
        default:
          break;
      }
    };
    const search = row => {
      loading.value = true;
      total.value = 0;
      if (row === undefined) {
        row = selectedAside.value;
      }
      let flowParams = { ...AZFKmarketParams.value };
      let gaizhiName;
      switch (row.key) {
        case "yufdfwsqy":
          consumerSalesService
            .supplierRegionPage(marketParams.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                data.value = res.data.data.records;
                total.value = res.data.data.total;
              }
            })
            .finally(() => {
              setTimeout(() => {
                loading.value = false;
              }, 500);
            });
          break;
        case "azfklcjdshr":
          getDictData();
          if (
            flowParams.flowNodeId &&
            flowParams.flowNodeId.indexOf("Activity_gaiz") == 0
          ) {
            flowNodeOptions.some(item => {
              if (item.value == flowParams.flowNodeId) {
                gaizhiName = item.label;
                return true;
              }
              return false;
            });
            flowParams.flowNodeId = "Activity_gaiz";
          }
          consumerSalesService
            .getInstallFeedbackeList(flowParams)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                if (gaizhiName) {
                  let allData = [];
                  res.data.data.forEach(item => {
                    if (item.flowNodeName == gaizhiName) allData.push(item);
                  });
                  data.value = allData;
                } else data.value = res.data.data;
              }
            })
            .finally(() => {
              setTimeout(() => {
                loading.value = false;
              }, 500);
            });
          break;
        case "azfk_xx":
          getTreeDictData("ROOT_ASSP_CS_liability_category").then(val => {
            treeData.value = val.value;
            loading.value = false;
          });

          break;
        case "azfk_zr":
          getTreeDictData("ROOT_ASSP_CS_appearance_category").then(val => {
            treeData.value = val.value;
            loading.value = false;
          });
          break;
        case "azwxjspz":
          consumerSalesService
            .getBpmConfList(marketParams.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                data.value = res.data.data.records;
                total.value = res.data.data.total;
              }
            })
            .finally(() => {
              setTimeout(() => {
                loading.value = false;
              }, 500);
            });
          break;
        case "azfkjxsjspz":
          consumerSalesService
            .gaizBpmBusinessConfigGet(marketParams.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                data.value = res.data.data.records;
                total.value = res.data.data.total;
              }
            })
            .finally(() => {
              setTimeout(() => {
                loading.value = false;
              }, 500);
            });
          break;
        case "azjxsgzfyjspz":
          consumerSalesService
            .gaizCostConfigGet({
              ...marketParams.value,
              ...KSGZmarketParams.value,
              orderDescs: [
                {
                  col: "last_update_dt",
                  desc: true
                }
              ]
            })
            .then(res => {
              if (res.status === 200 && res.data.status && res.data.data) {
                data.value = res.data.data.records;
                total.value = res.data.data.total;
              }
            })
            .finally(() => {
              setTimeout(() => {
                loading.value = false;
              }, 500);
            });
          break;
        default:
          break;
      }
    };

    const addData = () => {
      handleType.value = "add";
      switch (selectedAside.value.key) {
        case "yufdfwsqy":
          dialogFormVisible.value = true;
          break;
        case "azfklcjdshr":
          installAuditorDialogVisible.value = true;
          break;
        case "azwxjspz":
          $refs.installAcountConfigDialog.openDialog();
          break;
        case "azfkjxsjspz":
          $refs.changeSizeAcountConfig.openDialog();
          break;
        case "azjxsgzfyjspz":
          $refs.acountConfigDialog.openDialog();
          break;
        default:
          break;
      }
    };

    const editServicer = row => {
      handleType.value = "edit";
      listData.value = row;
      dialogFormVisible.value = true;
    };

    const handleExpire = row => {
      $refs.installAcountConfigDialog.openExpireDialog(row);
    };
    const handleCountOperate = row => {
      $refs.acountConfigDialog.openExpireDialog(row);
    };
    const changeSizeEdit = row => {
      $refs.changeSizeAcountConfig.openDialog(row);
    };

    const selectAside = item => {
      if (item.contentType != "other") {
        marketParams.value = {
          pageSize: 20,
          pageNo: 1
        };
        search(item);
      }
      asideList.value.forEach(listItem => {
        if (listItem === item) {
          listItem.isActive = true;
          selectedAside.value = listItem;
        } else {
          listItem.isActive = false;
        }
      });
    };
    const translateStatus = val => {
      let text = "";
      switch (val) {
        case "EFFECTIVE":
          text = "有效";
          break;
        case "DELETED":
          text = "已删除";
          break;
        default:
          break;
      }
      return text;
    };
    const translateResponsibility = val => {
      let text = "";
      switch (val) {
        case "market_design":
          text = "商场责";
          break;
        case "factory_category":
          text = "公司责";
          break;
        case "shipping_damage_category":
          text = "运损责";
          break;
        default:
          break;
      }
      return text;
    };
    const translateBpmType = val => {
      let text = "";
      switch (val) {
        case "CHARGE":
          text = "费用单";
          break;
        case "SUBSIDY":
          text = "补贴单";
          break;
        default:
          break;
      }
      return text;
    };
    const translateBoolean = val => {
      let text = "";
      switch (val) {
        case 1:
          text = "是";
          break;
        case 0:
          text = "否";
          break;
        case "1":
          text = "是";
          break;
        case "0":
          text = "否";
          break;
        default:
          break;
      }
      return text;
    };
    const translateExpire = val => {
      let text = "";
      switch (val) {
        case "AVAILABLE":
          text = "有效";
          break;
        case "UNAVAILABLE":
          text = "无效";
          break;
        default:
          break;
      }
      return text;
    };
    const deleteInstallFeedbackeList = row => {
      MessageBox.confirm("删除后数据不可恢复，是否确定删除?", "系统提示", {
        confirmButtonText: "删除",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        loading.value = true;
        consumerSalesService
          .deleteInstallFeedbackeList({ id: row.id })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("删除成功");
              search({
                key: "azfklcjdshr"
              });
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const rowStyle = ({ row, rowIndex }) => {
      if (
        (selectedAside.value.key === "azfklcjdshr" &&
          row.status === "DELETED") ||
        (selectedAside.value.key === "azwxjspz" &&
          row.status === "UNAVAILABLE") ||
        (selectedAside.value.key === "azjxsgzfyjspz" &&
          row.confStatus === "UNAVAILABLE")
      ) {
        return { color: "#C0C0C0" };
      }
    };
    const updataList = type => {
      search(asideList.value[type]);
    };
    onMounted(() => {
      if (route.query && route.query.key) {
        const item = asideList.value.find(x => x.key === route.query.key);
        item && selectAside(item);
      }
    });
    return {
      exportToExcel,
      dialogFormVisible,
      loading,
      marketParams,
      total,
      data,
      handleType,
      editServicer,
      addData,
      search,
      asideList,
      selectAside,
      translateStatus,
      deleteInstallFeedbackeList,
      selectedAside,
      listData,
      installAuditorDialogVisible,
      treeData,
      translateResponsibility,
      rowStyle,
      ROOT_category,
      AZFKmarketParams,
      KSGZmarketParams,
      exportBtnAuth,
      installAcountConfigDialog,
      changeSizeAcountConfig,
      handleExpire,
      handleCountOperate,
      changeSizeEdit,
      allBases,
      flowNodeOptions,
      updataList
    };
  }
});
</script>

<style lang="scss" scoped>
.dictionaryIitem {
  height: 35px;
  font-size: 14px;
  line-height: 35px;
  padding: 0 20px;
  margin-bottom: 5px;
  cursor: default;
}
.box-card {
  height: calc(100vh - 150px);
  overflow: auto;
  min-width: 280px;
}
.custom-tree-container {
  display: flex;
  margin: 0;
  padding: 15px;
}
.detailsSection {
  width: calc(100% - 270px);
  margin-left: 30px;
  height: calc(100vh - 150px);
  .search-container {
    margin-bottom: 12px;
    .el-row .el-col {
      margin-bottom: 5px;
    }
  }
  .pagination {
    margin-top: 15px;
    text-align: right;
  }
}

.exportButton {
  margin-bottom: 15px;
}
.activeList {
  background: #fde6c8;
}
.treeSection {
  height: calc(100vh - 198px);
  overflow: scroll;
}
::v-deep {
  .handle .el-button {
    padding: 5px 10px;
  }

  .dialog-footer {
    text-align: center;
  }
  .el-card__body {
    padding: 20px 0;
  }
}
</style>
