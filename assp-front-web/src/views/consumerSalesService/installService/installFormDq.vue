<template>
  <div
    :style="tabPage ? { height: `${pageHeight}px`, overflow: 'auto' } : {}"
    name="online-form"
    v-form
  >
    <el-form
      label-width="150px"
      data-vv-scope="custom-form"
      v-if="hasInit"
      v-loading="loading"
    >
      <eip-collapse :openDefault="openDefault">
        <el-collapse-item
          v-for="(colItem, colIndex) in formAttr"
          :key="colIndex"
          :name="colItem.name"
          :ref="colItem.name"
        >
          <template slot="title">
            <span class="collapsetitle"></span>{{ colItem.title }}
          </template>
          <span class="labeldesc" v-if="colItem.labeldesc">
            {{ colItem.labeldesc }}
          </span>
          <el-row
            :gutter="15"
            v-for="(item, pIndex) in colItem.attrList"
            :key="pIndex"
          >
            <el-col
              :span="_.span || 6"
              style=""
              v-for="(_, index) in item"
              :key="index"
            >
              <ht-form-item
                :style="itemStyle"
                :label="_.label"
                :label-width="_.labelWidth || labelWidth"
                v-show="permission[_.valKey] !== 'n'"
              >
                <template
                  slot="label"
                  v-if="_.selfLabel && permission[_.valKey] == 'b'"
                >
                  <span style="color: #F56C6C">*</span> {{ _.label }}
                </template>
                <eip-date
                  v-if="_.type === 'timeRange'"
                  v-model="data[_.valKey]"
                  :model-name="`data.${_.valKey}}`"
                  :atter="`data.${_.valKey}}`"
                  :defaultTime="_.defaultTime || '00:00:00'"
                  :permission="permission[_.valKey]"
                  :model-expression="`data.${_.valKey}}`"
                  selectType="date"
                  :validate="
                    _.validateAttr
                      ? _.validate + data[_.validateAttr]
                      : _.validate
                  "
                  :showDate="false"
                  :day="0"
                  format="timestamp"
                  inputFormat="yyyy-MM-dd HH:mm:ss"
                >
                  <span slot="labeldesc">{{ _.label }}</span>
                </eip-date>
                <eip-select
                  v-else-if="_.type === 'select'"
                  v-model="data[_.valKey]"
                  :model-name="`data.${_.valKey}}`"
                  placeholder="请选择"
                  :ganged="{
                    alias: '',
                    valueBind: '',
                    labelBind: '',
                    bind: {}
                  }"
                  :multiple="false"
                  :filterable="false"
                  :allowCreate="false"
                  :permission="permission[_.valKey]"
                  :selectlist="_.options || options[_.valKey]"
                  style="width:94%"
                >
                  <span slot="labeldesc">{{ _.label }}</span>
                </eip-select>
                <eip-radio
                  v-else-if="_.type === 'radio'"
                  v-model="data[_.valKey]"
                  :model-name="`data.${_.valKey}}`"
                  optionLayout="horizontal"
                  :ganged="{
                    alias: '',
                    valueBind: '',
                    labelBind: '',
                    bind: {}
                  }"
                  :permission="permission[_.valKey]"
                  :rdlist="JSON.stringify(_.options)"
                  style="width:94%;height:32px"
                >
                  <span slot="labeldesc">{{ _.label }}</span>
                </eip-radio>
                <template v-else-if="_.type === 'region'">
                  <eip-input
                    v-show="permission[_.valKey] === 'r'"
                    v-model="data[_.valKey]"
                    :model-name="`data.${_.valKey}}`"
                    :model-expression="`data.${_.valKey}}`"
                    :permission="permission[_.valKey]"
                    :atter="`data.${_.valKey}}`"
                    ><span slot="labeldesc">{{ _.label }}</span></eip-input
                  >
                  <op-region-select
                    v-if="permission[_.valKey] !== 'r'"
                    v-model="data[_.valKey]"
                    @chooseRegionData="getRegionData"
                  ></op-region-select>
                </template>
                <eip-dialog
                  v-else-if="_.type === 'dialog'"
                  v-model="data[_.valKey]"
                  :model-name="`data.${_.valKey}}`"
                  :custdialog="_.custdialog"
                  :placeholder="`请选择${_.label}`"
                  :permission="permission[_.valKey]"
                  style="width:94%"
                  :atter="`data.${_.valKey}}`"
                  :style="{ height: '32px' }"
                  :tips="_.tips"
                >
                  <span slot="labeldesc">{{ _.label }}</span>
                </eip-dialog>
                <div v-else-if="_.type === 'checkTable'">
                  <el-button
                    type="primary"
                    @click="openProductionModelDialog"
                    icon="el-icon-plus"
                    v-if="['w', 'b'].includes(permission[_.valKey])"
                  >
                    添加产品
                  </el-button>
                  <el-table
                    :data="data[_.valKey]"
                    stripe
                    border
                    :style="
                      data.applyType == 'sales'
                        ? 'width: 1000px;margin-top: 20px'
                        : 'width: 650px;margin-top: 20px'
                    "
                    :header-cell-style="{ 'background-color': '#f5f7fa' }"
                  >
                    <el-table-column align="center" type="index" width="50" />
                    <el-table-column
                      prop="productName"
                      align="center"
                      label="产品名称"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="productModel"
                      align="center"
                      label="产品型号"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="productQty"
                      align="center"
                      label="数量"
                      width="100"
                    >
                      <template slot-scope="scope">
                        <el-input-number
                          v-model="data.productData[scope.$index].productQty"
                          :disabled="data.applyType == 'sales'"
                          :min="1"
                          :step="1"
                          step-strictly
                          :controls="false"
                          size="small"
                          style="width: 100%"
                        ></el-input-number>
                      </template>
                    </el-table-column>
                    <el-table-column
                      v-if="data.applyType == 'sales'"
                      prop="prodK3Code"
                      align="center"
                      label="产品编码"
                    >
                    </el-table-column>
                    <el-table-column
                      v-if="data.applyType == 'sales'"
                      prop="costResponsibilitySys"
                      align="center"
                      label="费用责任方(系统判定)"
                    >
                      <template slot-scope="scope">
                        <el-select
                          v-model="
                            data.productData[scope.$index].costResponsibilitySys
                          "
                          :disabled="true"
                        >
                          <el-option
                            v-for="item in feeBearingOptions"
                            :key="item.key"
                            :label="item.value"
                            :value="item.key"
                          ></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column
                      v-if="data.applyType == 'sales'"
                      prop="costResponsibilityUser"
                      align="center"
                      label="费用责任方(人为判定)"
                    >
                      <template slot-scope="scope">
                        <el-select
                          v-model="
                            data.productData[scope.$index]
                              .costResponsibilityUser
                          "
                          :disabled="true"
                        >
                          <el-option
                            v-for="item in feeBearingOptions"
                            :key="item.key"
                            :label="item.value"
                            :value="item.key"
                          ></el-option>
                        </el-select>
                      </template>
                    </el-table-column>
                    <el-table-column
                      align="center"
                      label="操作"
                      v-if="['w', 'b'].includes(permission[_.valKey])"
                    >
                      <template slot-scope="scope">
                        <el-button
                          @click="deleProduct(scope.$index, _.valKey)"
                          type="text"
                          v-if="['w', 'b'].includes(permission[_.valKey])"
                        >
                          删除
                        </el-button>
                      </template>
                    </el-table-column>
                  </el-table>
                </div>
                <template v-else-if="_.type === 'attachment'">
                  <op-file-upload
                    :accept="_.accept"
                    v-model="data[_.valKey]"
                    business-type="Public"
                    sysPlatForm="ASSP"
                    businessType="Public"
                    :maxSize="_.size"
                    :maxLength="
                      data.applyType == 'sales' ? _.salesLimit : _.limit
                    "
                    :isDelete="false"
                    :isUpload="['w', 'b'].includes(permission[_.valKey])"
                  ></op-file-upload>
                  <span slot="labeldesc">{{ _.label }}</span>
                  <span
                    style="color: #999;"
                    v-if="['w', 'b'].includes(permission[_.valKey])"
                    >{{
                      data.applyType == "sales"
                        ? _.salesPlaceholder
                        : _.placeholder
                    }}</span
                  >
                </template>
                <eip-textarea
                  v-else-if="_.type === 'textarea'"
                  v-model="data[_.valKey]"
                  :model-name="`data.${_.valKey}}`"
                  :placeholder="`请输入${_.label}`"
                  :permission="permission[_.valKey]"
                  :atter="`data.${_.valKey}}`"
                  isEditor=""
                  isInputEdit=""
                  initialFrameWidth=""
                  initialFrameHeight=""
                  :style="_.style || 'width:94%'"
                  type="textarea"
                  :validate="_.validate || ''"
                  ><span slot="labeldesc">{{ _.label }}</span></eip-textarea
                >
                <template v-else-if="_.type === 'readonly'">
                  {{ _.format ? _.format(data[_.valKey]) : data[_.valKey] }}
                </template>
                <template v-else-if="_.type === 'image'">
                  <el-image
                    v-for="(item, imgIndex) in data[_.valKey]"
                    :key="imgIndex"
                    style="width: 100px; height: 100px; margin-right: 20px;"
                    :src="item"
                    :preview-src-list="data[_.valKey]"
                    fit="cover"
                  ></el-image>
                </template>
                <span v-else-if="_.type === 'text'">{{ _.value }}</span>
                <template v-else-if="_.type === 'buttonList'">
                  <el-button
                    v-for="(button, index) in buttonList[_.valKey]"
                    :key="index"
                    type="primary"
                    @click="_.click(button)"
                    :style="_.style"
                    :disabled="_.disabled"
                    >{{ button.name }}</el-button
                  >
                  <el-button
                    v-if="
                      !buttonList[_.valKey] || buttonList[_.valKey].length == 0
                    "
                    disabled
                    >{{ _.placeholder }}</el-button
                  >
                </template>
                <el-button
                  v-else-if="_.type === 'button'"
                  type="primary"
                  @click="_.click(data)"
                  :style="_.style"
                  :disabled="_.disabled"
                  >{{ _.buttonName }}</el-button
                >
                <span class="labeldesc" v-else-if="_.type === 'labeldesc'">
                  {{ _.content }}
                </span>
                <eip-input
                  v-else
                  v-model="data[_.valKey]"
                  :model-name="`data.${_.valKey}}`"
                  :model-expression="`data.${_.valKey}}`"
                  :placeholder="`请输入${_.label}`"
                  :permission="permission[_.valKey]"
                  :atter="`data.${_.valKey}}`"
                  :style="_.style || 'width:100%;height:32px'"
                  :validate="_.validate || ''"
                  :configAttributes="{}"
                  ><span slot="labeldesc">{{ _.label }}</span></eip-input
                >
                <span class="labeldesc" v-if="_.labeldesc">
                  {{ _.labeldesc }}
                </span>
              </ht-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
      </eip-collapse>
      <el-form-item label-width="0" v-if="!detailPage">
        <div style="text-align: center">
          <el-button size="medium" @click="back">返回</el-button>
          <template v-if="priceList.length">
            <el-button
              v-for="(item, index) in priceList"
              type="primary"
              plain
              :key="index"
              @click="viewPriceList(item)"
              >查看价格表{{ priceList.length > 1 ? index + 1 : "" }}</el-button
            >
          </template>
          <el-button size="medium" type="primary" @click="formSubmit()">
            {{ isGroup ? "提交" : "下单到总部" }}
          </el-button>
        </div>
      </el-form-item>
    </el-form>
    <EipProductSelector
      v-if="hasInit"
      :product="data.productData"
      :productionModelDialogVisible.sync="productionModelDialogVisible"
      :otherCategory="data.otherCategory"
      :single="data.applyType == 'sales' ? true : false"
      :showInstallProduct="data.applyType == 'sales' ? true : false"
      :customerPhone="data.customerPhone"
      title="选择安装产品"
      @onConfirm="sendProductionModelInfo"
      @onCancel="productionModelDialogVisible = false"
    ></EipProductSelector>
    <el-dialog
      :visible.sync="confirmDialogVisible"
      width="400px"
      :show-close="false"
    >
      <template slot="title">
        <i
          class="el-icon-question"
          style="color: #e6a23c; margin-right: 8px;font-size: 18px;"
        ></i>
        <span style="font-size: 16px;">确认下单</span>
      </template>
      <div style="line-height: 24px;">
        <p>
          1、此操作会收取费用，含安维产品除外；<br />
          2、此操作只能报修欧派电器百货产品，合作品牌产品请拨打合作品牌400报修。
        </p>
        <p>如需继续提交，请点击<strong>[我知道了]</strong></p>
      </div>
      <template slot="footer">
        <el-button @click="back">取消</el-button>
        <el-button type="primary" @click="confirmDialogVisible = false"
          >我知道了</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  onMounted,
  watch,
  computed,
  nextTick,
  getCurrentInstance
} from "@vue/composition-api";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import EipCollapse from "@/components/eipControl/EipCollapse.vue";
import EipInput from "@/components/eipControl/EipInput.vue";
import EipTextarea from "@/components/eipControl/EipTextarea.vue";
import EipDialog from "@/components/eipControl/EipDialog.vue";
import EipDate from "@/components/eipControl/EipDate.vue";
import EipSelect from "@/components/eipControl/EipSelect.vue";
import EipRadio from "@/components/eipControl/EipRadio.vue";
import OpAttachment from "@/components/eipControl/EipAttachment.vue";
import EipProductSelector from "./components/EipProductSelector.vue";
import { formAttrDq } from "./composables/formAttrDq.js";
import {
  getSalesPermission,
  getInstallPermission,
  readonlyPermission,
  initData
} from "./composables/selectorAttrDq.js";
import { Message, MessageBox, Notification } from "element-ui";
import utils from "@/utils.js";
import CurrentUser from "@/currentUser.js";
import consumerSalesService from "@/api/consumerSalesService";
import dayjs from "dayjs";
import { getXTPageHeight } from "@/views/consumerSalesService/hooks/XTPageHeight";
import { feeBearingOptions } from "./composables/dictionary/index.js";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";
const { pageHeight } = getXTPageHeight();
export default defineComponent({
  components: {
    EipCollapse,
    EipInput,
    EipTextarea,
    EipDialog,
    EipDate,
    EipSelect,
    EipRadio,
    OpAttachment,
    EipProductSelector
  },
  props: {
    detailPage: {
      type: Boolean,
      default: false
    },
    tabPage: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const otherCategory = "CDBH";
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const confirmDialogVisible = true;
    const options = ref({ midChannel: [], bigChannel: [] });
    const buttonList = ref({});
    const productionModelDialogVisible = ref(false);
    const openDefault = ref(["apply"]);
    const data = ref({});
    const permission = ref(readonlyPermission);
    const oriPermission = ref(readonlyPermission);
    const hasInit = ref(false);
    const currentUser = CurrentUser.currentUser();
    const isGroup = ref(
      currentUser &&
        currentUser.attributes &&
        currentUser.attributes.departmentType === "oppein"
        ? true
        : false
    );
    const loading = ref(false);
    const formAttr = ref(formAttrDq(isGroup.value));

    const applyType = computed(() => {
      return route.query.type;
    });

    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    watch(
      () => data.value.bigChannel,
      (newVal, oldVal) => {
        getPriceList();
      }
    );
    watch(
      () => data.value.midChannel,
      (newVal, oldVal) => {
        if (newVal) {
          setFormClassify(newVal);
        } else {
          data.value.belongMarketClassify = "";
          data.value.belongMarketClassifyName = "";
        }
      }
    );
    watch(
      () => data.value.areaCode,
      (newVal, oldVal) => {
        getPriceList();
      }
    );
    watch(
      () => data.value.customerPhone,
      (newVal, oldVal) => {
        getFormInstallDate();
        getDecryptedPhone();
      }
    );
    watch(
      () => data.value.productData,
      (newVal, oldVal) => {
        if (newVal && newVal.length) {
          permission.value.applyType = "r";
        } else {
          permission.value.applyType = "b";
        }
      }
    );
    watch(
      () => data.value.orgName,
      (newVal, oldVal) => {
        if (newVal) {
          getMiddleChannelList();
        } else {
          options.value.midChannel = [];
          options.value.bigChannel = [];
          data.value.midChannel = "";
          data.value.bigChannel = "";
        }
      }
    );
    watch(
      () => data.value.applyType,
      (newVal, oldVal) => {
        if (newVal) {
          vm.proxy.$forceUpdate();
          vm.proxy.hasInit = false;
          changePermission(newVal);
        }
      }
    );
    watch(
      () => data.value.channelCode,
      (newVal, oldVal) => {
        setMidChannel(newVal);
      }
    );
    const priceList = ref([]);
    const getPriceList = () => {
      priceList.value = [];
      if (!data.value.belongMarketClassifyName || !data.value.bigChannel || !data.value.midChannel || !data.value.areaCode) {
        return;
      }
      consumerSalesService
        .getPriceFileList({
          otherCategory: otherCategory,
          belongMarketClassifyName: data.value.belongMarketClassifyName,
          bigChannel: data.value.bigChannel,
          middleChannelCode: data.value.midChannel,
          regionCode: data.value.areaCode
        })
        .then(res => {
          if (res.data.status && res.data.data.length) {
            priceList.value = res.data.data;
          }
        });
    };
    const setMidChannel = channelCode => {
      if (channelCode) {
        data.value.midChannel = channelCode[1];
        data.value.bigChannel = channelCode[0];
      } else {
        data.value.midChannel = "";
        data.value.bigChannel = "";
      }
    };
    const viewPriceList = data => {
      window.open(`${window.context.fileViewPath}${data.ossKey}`);
    };
    const getFormInstallDate = type => {
      if (data.value.applyType == "install" && !type) {
        return;
      }
      if (data.value.customerPhone.length != 11) {
        return;
      }
      if (!data.value.customerPhone) {
        data.value.productInstallDt = "";
        return;
      }
      consumerSalesService
        .installOrderList({
          customerPhone: data.value.customerPhone,
          otherCategory: otherCategory,
          serviceTicketProcessStatus: "COMPLETED",
          orderDescs: [{ col: "create_dt", desc: false }]
        })
        .then(res => {
          if (res.data.status) {
            if (res.data.data.records.length) {
              data.value.productInstallDt = dayjs(
                res.data.data.records[0].createDt
              ).format("YYYY-MM-DD HH:mm:ss");
            } else {
              data.value.productInstallDt = "";
            }
          }
        });
    };
    const getDecryptedPhone = () => {
      if (
        data.value.customerPhone &&
        data.value.customerPhone.includes("*") &&
        data.value.serviceOrderNo
      ) {
        consumerSalesService
          .getServiceOrderPhone({ serviceNo: data.value.serviceOrderNo })
          .then(res => {
            if (res.data.status) {
              data.value.customerPhone = res.data.data;
              nextTick(() => {
                vm.proxy.$root.$validator.validate();
              });
            }
          });
      }
    };
    const handleApply = () => {
      loading.value = true;
      let ajaxFn = "";
      if (data.value.applyType == "sales") {
        ajaxFn = consumerSalesService.salesOrderCreate;
      } else {
        ajaxFn = consumerSalesService.serviceTicketInstallCreate;
      }
      ajaxFn(getFormatData())
        .then(res => {
          if (res.data && res.data.status) {
            const resData = res.data.data;
            let userIds = [];
            if (data.value.applyType == "sales") {
              resData.qualfiedNames = resData.innerUsers
                .map(item => {
                  userIds.push(item.id);
                  return item.name;
                })
                .join(",");
              userIds = userIds.join(",");
            } else {
              userIds = resData.qualfieds;
            }
            var confirmButtonText = "去查看";
            var showConfirmButton = true;
            if (isGroup.value) {
              if (userIds && userIds.indexOf(currentUser.id) != -1) {
                confirmButtonText = "去处理";
              } else {
                showConfirmButton = false;
              }
            }
            MessageBox.confirm(
              `集团人员：${resData.qualfiedNames} 已收到待办，请等候其处理~`,
              "提交至集团",
              {
                confirmButtonText,
                cancelButtonText: "我知道了",
                showConfirmButton,
                callback: action => {
                  Message.success(res.data.message);
                  if (action == "confirm") {
                    if (confirmButtonText == "去查看") {
                      sessionStorage.setItem(
                        "consumerSalesServiceAll",
                        data.value.applyType == "sales" ? "1" : "2"
                      );
                      sessionStorage.setItem(
                        "consumerSalesServiceAllPhone",
                        data.value.customerPhone
                      );
                      window.open(
                        `${process.env.VUE_APP_WORK_ORDER}/service/all`
                      );
                    } else {
                      if (data.value.applyType == "sales") {
                        routeToWithIframe({
                          name: "consumerSalesServiceDetails",
                          params: { id: resData.orderId },
                          query: {
                            no: "",
                            pageType: 4, // 1发起2处理3查看4编辑处理
                            serverType: "group" // group集团
                          }
                        });
                      } else {
                        routeToWithIframe({
                          name: "installForm",
                          params: {
                            serviceId: resData.serviceTicketId
                          }
                        });
                      }
                    }
                  }
                  back();
                }
              }
            );
          } else {
            Message.error(res.data.message || "操作失败");
          }
        })
        .finally(() => (loading.value = false));
    };
    const getFormatData = () => {
      let newData = {};
      for (let key in data.value) {
        if (
          !data.value[key] ||
          ["otherCategory", "productioOrderContractNo", "productList"].includes(
            key
          )
        )
          continue;
        if (key === "productData") {
          newData.installCmdList = data.value.productData.map(item => {
            return {
              id: item.id !== item.productModel ? item.id : "",
              serviceTicketId: data.value.serviceTicketNo || "",
              productioOrderContractNo:
                data.value.productioOrderContractNo || "",
              serviceType: "INSTALLATION",
              category: "CHUGUI",
              otherCategory: otherCategory,
              productName: item.productName,
              productModel: item.productModel,
              productQty: item.productQty || 1,
              installationFee: ""
            };
          });
        } else if (key === "supplierCompletedDtDrawings") {
          newData[key] = data.value[key].join(",");
        } else if (key === "inWarranty") {
          newData[key] = data.value[key] === "1" ? true : false;
        } else {
          newData[key] = data.value[key];
        }
      }
      newData.distributorFiles = JSON.stringify(data.value.distributorFiles);
      let reg = new RegExp("中国.");
      newData.areaDescribe = data.value.areaDescribe.replace(reg, "");
      if (data.value.applyType == "sales") {
        newData.orderType = "质量类";
        newData.category = "category_chugui";
        newData.categoryName = "橱柜";
        newData.brand = "brand_oppein";
        newData.brandName = "欧派";
        newData.otherCategory = otherCategory;
        newData.submitType = "SUPPLIER";
        newData.upgradeMsg = "申请服务商售后";
        newData.productModel = data.value.productData[0].productModel;
        newData.productName = data.value.productData[0].productName;
        newData.productQty = data.value.productData[0].productQty;
        newData.prodK3Code = data.value.productData[0].prodK3Code;
        newData.costResponsibilitySys =
          data.value.productData[0].costResponsibilitySys;
        newData.costResponsibilityUser =
          data.value.productData[0].costResponsibilityUser;
        delete newData.installCmdList;
        newData.customerMobile = data.value.customerPhone;
        delete newData.customerPhone;
        delete newData.customerId;
        newData.customerRegion = data.value.areaCode;
        newData.customerRegionText = newData.areaDescribe;
        newData.customerAddress = data.value.address;
        delete newData.areaCode;
        delete newData.areaDescribe;
        delete newData.address;
        newData.description = data.value.distributorRemark;
        delete newData.distributorRemark;
        newData.serviceOrderNo = data.value.productioOrderContractNo;
        if (
          data.value.distributorFiles &&
          data.value.distributorFiles.length > 0
        ) {
          newData.attachmentsList = data.value.distributorFiles.map(item => {
            let attachmentType = "";
            if (
              [
                "jpg",
                "jpeg",
                "png",
                "JPG",
                "JPEG",
                "gif",
                "PNG",
                "GIF"
              ].includes(item.suffix)
            ) {
              attachmentType = "IMAGE";
            } else {
              attachmentType = "VIDEO";
            }
            let prefixUrl = "";
            if (item.fullPath && item.ossKey) {
              prefixUrl = item.fullPath.replace(item.ossKey, "");
            } else {
              prefixUrl = window.context.fileViewPath;
            }
            return {
              attachmentFormat: item.suffix,
              attachmentName: item.filename,
              attachmentType: attachmentType,
              businessType: "CUSTOMER",
              ossKey: item.ossKey,
              prefixUrl: prefixUrl
            };
          });
        } else {
          newData.attachmentsList = [];
        }
        delete newData.distributorFiles;
        delete newData.serviceTicketType;
      }
      delete newData.applyType;
      newData.createEndpoint = isGroup.value ? "GROUP" : "MARKET";
      delete newData.channelCode;
      return newData;
    };
    const getOldData = () => {
      const oldData = JSON.parse(sessionStorage.getItem("serviceTypeChange"));
      console.log(route.query.serviceTypeChange);
      const transData = {
        applyType: route.query.type || "",
        serviceTicketType: "INSTALL",
        otherCategory: otherCategory,
        serviceOrderNo: "",
        productioOrderContractNo:
          oldData.serviceOrderNo || oldData.productioOrderContractNo,
        contractNo: oldData.contractNo,
        customerName: oldData.customerName,
        customerPhone: oldData.customerMobile || oldData.customerPhone,
        productInstallDt: oldData.productInstallDt || "",
        areaCode: oldData.customerRegion || oldData.areaCode,
        address: oldData.customerAddress || oldData.address,
        areaDescribe: oldData.customerRegionText || oldData.areaDescribe,
        inWarranty: oldData.inWarranty
          ? "1"
          : oldData.inWarranty === false
          ? "2"
          : "",
        productData: [],
        distributorRemark: oldData.description || oldData.distributorRemark,
        distributorFiles:
          oldData.orderAttachmentList || oldData.distributorFiles,
        orgName: oldData.orgName,
        orgId: oldData.orgId,
        orgNo: oldData.orgNo,
        channelCode: [oldData.bigChannel, oldData.midChannel],
        midChannel: oldData.midChannel,
        bigChannel: oldData.bigChannel,
        belongMarketClassify: oldData.belongMarketClassify,
        belongMarketClassifyName: oldData.belongMarketClassifyName
      };
      data.value = { ...transData };
      if (route.query.type == "sales") getFormInstallDate(1);
    };
    const handleInitData = () => {
      initData.distributorFiles = [];
      initData.otherCategory = otherCategory;
      initData.applyType = route.query.type || "";
      changePermission();
      if (route.query.serviceTypeChange) {
        getOldData();
        return;
      }
      if (!isGroup.value) {
        initData.orgId = currentUser.attributes.orgId;
        initData.orgNo = currentUser.attributes.departmentNo;
        initData.orgName = currentUser.attributes.orgName;
        data.value = { ...initData };
      } else {
        data.value = { ...initData };
        options.value.midChannel = [];
        options.value.bigChannel = [];
        setTimeout(() => {
          hasInit.value = true;
        }, 10);
      }
    };
    function getChannelList(allChannel = [], channelType) {
      const keyName = `${channelType}ChannelCode`,
        valueName = `${channelType}ChannelName`;
      return allChannel.reduce((acc, curr) => {
        const existing = acc.find(x => x.key === curr[keyName]);
        if (!existing) {
          acc.push({
            key: curr[keyName],
            value: curr[valueName]
          });
        }
        return acc;
      }, []);
    }
    const getMiddleChannelList = () => {
      if (options.value.midChannel && options.value.midChannel.length) {
        setTimeout(() => {
          hasInit.value = true;
        }, 0);
        return;
      }
      hasInit.value = false;
      var middleChannelList = [];
      var bigChannelList = [];
      consumerSalesService
        .getChannelList({
          orgId: data.value.orgId,
          orgForbiddenStatusList: ["0", "1", "2"]
        })
        .then(res => {
          if (res.data.status) {
            middleChannelList = getChannelList(res.data.data, "middle");
            bigChannelList = getChannelList(res.data.data, "big");
            options.value.midChannel = middleChannelList;
            options.value.bigChannel = bigChannelList;
            if (middleChannelList.length === 1) {
              data.value.midChannel = middleChannelList[0].key;
            }
            if (bigChannelList.length === 1) {
              data.value.bigChannel = bigChannelList[0].key;
            }
          }
        })
        .finally(() => {
          hasInit.value = true;
        });
    };
    const setFormClassify = midChannel => {
      consumerSalesService
        .getBelongMarketClassifyByMiddleChannel({
          orgId: data.value.orgId,
          middleChannelCode: midChannel
        })
        .then(res => {
          if (res.data.status) {
            data.value.belongMarketClassify =
              res.data.data.orgBelongMarketClassify;
            data.value.belongMarketClassifyName =
              res.data.data.orgBelongMarketClassifyName;
            // 中渠道对应的事业部可能是一样的，所以再这里也得调一次    
            getPriceList();
          }
        });
    };
    onMounted(() => {
      handleInitData();
    });
    const getRegionData = val => {
      let reg = new RegExp("中国.");
      data.value.areaDescribe = val.pidsName.replace(reg, "");
    };

    const sendProductionModelInfo = val => {
      data.value.productData = val;
      data.value.productData.forEach(item => {
        if (!item.productQty) item.productQty = 1;
      });
      vm.proxy.$forceUpdate();
      productionModelDialogVisible.value = false;
    };
    const openProductionModelDialog = val => {
      if (!data.value.otherCategory) {
        Message.warning("请先选择其他品类");
        return;
      }
      MessageBox.confirm(
        "对于以AS-开头的整装专供产品（含安维服务），公司将提供免费安装及维修服务",
        "提示",
        {
          confirmButtonText: "我知道了",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        productionModelDialogVisible.value = true;
      });
    };

    const formSubmit = () => {
      utils.getOnlineFormData(true).then(
        async () => {
          if (!data.value.productData || !data.value.productData.length) {
            Notification.error({
              title: "错误提示",
              dangerouslyUseHTMLString: true,
              message: "产品型号不能为空"
            });
            return;
          }
          if (
            data.value.areaDescribe &&
            data.value.areaDescribe.split(".").length < 3
          ) {
            Notification.error({
              title: "错误提示",
              message: "请选择客户地址行政区划 的县/市/区!"
            });
            return;
          }
          handleApply();
        },
        reason => {
          if (reason == 1) {
            Message.warning("未获取到表单信息.");
          }
          if (reason == 3) {
            let formElementAry = document.getElementsByName("online-form");
            if (formElementAry && formElementAry.length == 1) {
              let frmInst = formElementAry[0].__vue__;

              let erritems = frmInst.$root.$validator.errors.items;
              let msg = "";
              for (let item of erritems) {
                let fieldLabel = "";
                if (item.field) {
                  fieldLabel = item.field;
                }
                if (item.field && item.field.indexOf("-") != -1) {
                  fieldLabel = item.field.substr(item.field.indexOf("-") + 1);
                }
                msg += fieldLabel + " " + item.msg + "<br/>";
              }
              if (!data.value.productData || !data.value.productData.length) {
                msg += "产品型号不能为空";
              }
              if (msg) {
                Notification.error({
                  title: "错误提示",
                  dangerouslyUseHTMLString: true,
                  message: msg
                });
                return;
              }
            }
            Message.warning("请正确的填写表单内容.");
          } else if (reason == 5) {
            Message.warning("处理业务数据超时！");
          }
        }
      );
    };
    const back = () => {
      router.back();
    };

    const deleProduct = (index, key) => {
      data.value[key].splice(index, 1);
    };
    const handleQtyChange = (value, index) => {
      data.value.productData[index].productQty = value;
    };
    const changePermission = val => {
      if (data.value.applyType == "sales") {
        permission.value = { ...getSalesPermission };
      } else {
        permission.value = { ...getInstallPermission };
      }
      if (isGroup.value) {
        permission.value.orgName = "b";
      }
      oriPermission.value = utils.deepClone(permission.value);
      setTimeout(() => {
        hasInit.value = true;
        vm.proxy.$forceUpdate();
      }, 200);
    };

    return {
      isGroup,
      pageHeight,
      loading,
      openDefault,
      data,
      formAttr,
      permission,
      hasInit,
      labelWidth: "120px",
      itemStyle: "width: 100%;",
      getRegionData,
      productionModelDialogVisible,
      sendProductionModelInfo,
      openProductionModelDialog,
      formSubmit,
      back,
      priceList,
      viewPriceList,
      confirmDialogVisible,
      deleProduct,
      options,
      buttonList,
      applyType,
      handleQtyChange,
      getDecryptedPhone,
      feeBearingOptions
    };
  }
});
</script>
<style lang="scss" scoped>
.transition {
  outline: 1px dotted #85a5ff;
  outline-width: 2px;
  outline-offset: -1px;
}
.el-tabs--border-card {
  border: 1px solid #ebeef5;
  -webkit-box-shadow: none;
  box-shadow: none;
}

.tabcheck_btn {
  text-align: right;
  padding-top: 20px;
}

.collapsetitle {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
  height: 15px;
}
.el-tooltip__popper p {
  width: unset !important;
  color: #fff !important;
  span {
    color: #fff !important;
  }
}
.labeldesc {
  display: inline-block;
  padding-left: 20px;
  color: #d9001b;
}
::v-deep {
  .el-date-editor.el-input,
  .el-date-editor.el-input__inner {
    width: 100% !important;
  }
  .el-input__inner {
    border-color: #aaa;
  }
  .el-collapse-item__header {
    display: none;
  }
  .el-collapse {
    border-top: 0;
  }
  .el-radio-group {
    padding: 0 0 0 10px;
  }
  .el-form-item--small.el-form-item {
    margin-bottom: 0px;
  }
  .el-radio-group {
    width: 182px;
  }
  .el-form-item__error {
    display: none !important;
  }
  .el-radio-group {
    padding-bottom: 0 !important;
  }
}
</style>
