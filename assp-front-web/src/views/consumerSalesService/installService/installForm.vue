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
          v-show="permission[colItem.showKey] !== 'n'"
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
              :span="_.span || 8"
              style=""
              v-for="(_, index) in item"
              :key="index"
            >
              <ht-form-item
                :style="itemStyle"
                :label="_.label"
                :label-width="_.labelWidth || labelWidth"
                v-if="permission[_.valKey] !== 'n'"
              >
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
                  :style="{}"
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
                    style="width: 650px;margin-top: 20px"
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
                      label="产品数量"
                    >
                      <template
                        slot="header"
                        v-if="['w', 'b'].includes(permission[_.valKey])"
                      >
                        <span style="color: red;">*</span>产品数量
                      </template>
                      <template slot-scope="scope">
                        <el-input
                          v-if="['w', 'b'].includes(permission[_.valKey])"
                          v-model="data.productData[scope.$index].productQty"
                          placeholder="请输入产品数量"
                        />
                        <span v-else>{{ scope.row.productQty }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column
                      prop="feeBearing"
                      align="center"
                      label="费用承担方(人为判定)"
                      width="200"
                      v-if="
                        data.otherCategory == 'CDBH' &&
                          ['w', 'b'].includes(permission[_.valKey])
                      "
                    >
                      <template slot-scope="scope">
                        <el-select
                          v-model="data.productData[scope.$index].feeBearing"
                          placeholder="费用承担方"
                        >
                          <el-option
                            :label="item.label"
                            :value="item.value"
                            v-for="(item, index) in feeBearingOptions"
                            :key="index"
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
                    :maxLength="_.limit"
                    :isDelete="false"
                    :isUpload="['w', 'b'].includes(permission[_.valKey])"
                  ></op-file-upload>
                  <span slot="labeldesc">{{ _.label }}</span>
                  <span
                    style="color: #999;"
                    v-if="['w', 'b'].includes(permission[_.valKey])"
                    >{{ _.placeholder }}</span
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
                  :style="_.style || 'width:100%'"
                  :validate="_.validate || ''"
                  :configAttributes="{}"
                  ><span slot="labeldesc">{{ _.label }}</span></eip-input
                >
                <span class="labeldesc" v-if="_.labeldesc">
                  {{ _.labeldesc }}
                </span>
                <el-button
                  style="text-decoration: underline;"
                  @click="handleChangeDialog(_.valKey)"
                  type="text"
                  v-if="
                    _.handleButtonName &&
                      ['b', 'w'].includes(permission[_.valKey])
                  "
                  >{{ _.handleButtonName }}</el-button
                >
              </ht-form-item>
            </el-col>
          </el-row>
        </el-collapse-item>
      </eip-collapse>
      <el-form-item label-width="0" v-if="!detailPage">
        <div style="text-align: center">
          <el-button size="medium" @click="back">返回</el-button>
          <el-button size="medium" type="primary" @click="formSubmit('apply')">
            申请服务商安装
          </el-button>
        </div>
      </el-form-item>
    </el-form>
    <div v-else style="text-align: center; font-size: 20px;padding-top: 50px">
      <i class="el-icon-loading"></i>
      <div style="font-size: 16px">加载中</div>
    </div>
    <EipProductSelector
      :product="data.productData"
      :productionModelDialogVisible.sync="productionModelDialogVisible"
      :otherCategory="data.otherCategory"
      title="选择安装产品"
      @onConfirm="sendProductionModelInfo"
      @onCancel="productionModelDialogVisible = false"
    ></EipProductSelector>
    <submitFormDialog
      :submitDialogVisible.sync="submitDialogVisible"
      :handleType="handleType"
      :distributorOrderFee="data.distributorOrderFee"
      :orgId="data.orgId"
      :supplierName="data.supplierName"
      @submitForm="submitForm"
    />
    <dispatchToADDialog ref="dispatchADVisiable" @submitForm="submitADForm" />
    <syncBpmDialog ref="bpmDialogVisible" readonly @submitBpm="submitBpm" />
    <urgent-dialog ref="urgentDialogRef" />
    <!-- :correlationFlowGetData="correlationFlowGetData"  -->
    <!-- :processingRecordGetData="processingRecordGetData" -->
    <!-- :serveDetalisGetData="getData" -->
    <!-- :detailData="{
      ...data,
      inWarranty: data.inWarranty,
      serviceType: data.serviceType,
      k3Account: data.k3Code,
      k3AccountName: data.k3Name,
      orgId: data.orgId,
      orgNo: data.orgNo,
      orgName: data.orgName,
      belongMarketClassify: data.belongMarketClassify,
      belongMarketClassifyName: data.belongMarketClassifyName,
      customerRegionText: data.customerRegionText,
      customerMobile: data.customerMobile,
      productName: data.productName,
      otherCategory: data.otherCategory,
      midChannel: data.midChannel,
      customerRegion: data.customerRegion,
      scCode: data.scCode,
    }" -->
    <externalServicerDialog
      :orderId="route.params.serviceId"
      :detailData="{
        ...data,
        inWarranty: [1, '1', 'true', true].includes(data.inWarranty)
          ? true
          : false
      }"
      :otherCategory="data.otherCategory"
      :productModel="data.productModel"
      :externalServicerDialogVisible.sync="externalServicerDialogVisible"
      serviceModule="INSTALL"
      @submitForm="submitADForm"
    ></externalServicerDialog>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  onMounted,
  watch,
  nextTick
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
import submitFormDialog from "./components/submitFormDialog.vue";
import dispatchToADDialog from "./components/dispatchToADDialog.vue";
import syncBpmDialog from "./components/syncBpmDialog.vue";
import urgentDialog from "@/views/consumerSalesService/components/urgentDialog";
import externalServicerDialog from "@/views/consumerSalesService/components/externalServicerDialog";
import formAttr from "./composables/formAttr.js";
import {
  getApplyPermission,
  getExaminePermission,
  readonlyPermission,
  initData,
  getCateValue,
  getCateKey
} from "./composables/selectorAttr.js";
import { Message, MessageBox, Notification } from "element-ui";
import utils from "@/utils.js";
import CurrentUser from "@/currentUser.js";
import consumerSalesService from "@/api/consumerSalesService";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { getXTPageHeight } from "@/views/consumerSalesService/hooks/XTPageHeight";
import { computed } from "vue";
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
    EipProductSelector,
    submitFormDialog,
    dispatchToADDialog,
    syncBpmDialog,
    urgentDialog,
    externalServicerDialog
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
    const router = useRouter();
    const route = useRoute();
    const options = ref({
      midChannel: [],
      category: [],
      serviceType: [],
      bigChannel: [],
      belongMarketClassify: [],
    });
    const buttonList = ref({ priceButton: [] });
    const productionModelDialogVisible = ref(false);
    const openDefault = ref(["apply", "settlement", "examine", "outside"]);
    const data = ref({});
    const permission = ref(readonlyPermission);
    const oriPermission = ref(readonlyPermission);
    const hasInit = ref(false);
    const isGroup = ref(true);
    const submitDialogVisible = ref(false);
    const dispatchADVisiable = ref(null);
    const handleType = ref("");
    const bpmDialogVisible = ref(null);
    const loading = ref(false);
    const feeBearingOptions = ref([
      { label: "集团含安维", value: "AW" },
      { label: "集团不含安维", value: "FAW" },
      { label: "仅集团维修", value: "JWX" }
    ]);
    const categoryList = [
      "category_chugui",
      "category_weiyu",
      "category_zhinengjiaju"
    ];
    const otherList = ["CDBH", "WYBZP", "ZNJJYZM"];
    let priceButtonAttr = {};
    const urgentDialogRef = ref(null);
    const externalServicerDialogVisible = ref(false);
    const { ROOT_category, getDictData } = useDictData(["ROOT_category"]);
    getDictData();
    const getButtonList = () => {
      if (
        !data.value.otherCategory ||
        !data.value.serviceType ||
        !data.value.areaCode ||
        (data.value.otherCategory == "CDBH" && !data.value.midChannel)
      ) {
        buttonList.value.priceButton = [];
        return;
      }
      let isSameFLag = false;
      const pricekey = [
        "otherCategory",
        "serviceType",
        "belongMarketClassifyName",
        "bigChannel",
        "middleChannelCode",
        "regionCode"
      ];
      ["otherCategory", "serviceType", "belongMarketClassifyName", "bigChannel", "midChannel", "areaCode"].forEach(
        (key, index) => {
          if (priceButtonAttr[pricekey[index]] !== data.value[key])
            isSameFLag = true;
          priceButtonAttr[pricekey[index]] = data.value[key];
        }
      );
      if (!isSameFLag) return;
      if (!priceButtonAttr.middleChannelCode)
        delete priceButtonAttr.middleChannelCode;
      consumerSalesService.getPriceFileList(priceButtonAttr).then(res => {
        if (res.data.status && res.data.data.length) {
          let curButtonList = res.data.data.map((item, index) => {
            return { ...item, name: `查看价格表${index + 1}` };
          });
          if (curButtonList.length == 1) {
            curButtonList[0].name = "查看价格表";
          }
          buttonList.value.priceButton = curButtonList;
        } else {
          buttonList.value.priceButton = [];
        }
      });
    };
    if (route.name !== "installDetail") {
      watch(
        () => data.value.productioOrderContractNo,
        (newVal, oldVal) => {
          permission.value.otherCategory = newVal ? "r" : "b";
          let index = categoryList.indexOf(data.value.category);
          if (index != -1) {
            data.value.otherCategory = otherList[index];
          } else {
            data.value.otherCategory = "";
          }
        },
        { deep: true }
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
    }
    watch(
      () => data.value.serviceType,
      (newVal, oldVal) => {
        getButtonList();
      }
    );
    watch(
      () => data.value.areaCode,
      (newVal, oldVal) => {
        getButtonList();
      }
    );
    watch(
      () => data.value.customerPhone,
      (newVal, oldVal) => {
        getDecryptedPhone();
      }
    );
    watch(
      () => data.value.otherCategory,
      (newVal, oldVal) => {
        if (["b", "w"].includes(permission.value.otherCategory) && newVal) {
          let index = otherList.indexOf(newVal);
          if (index != -1) {
            data.value.category = categoryList[index];
          }
        }
        if (oldVal) {
          data.value.productData = [];
          data.value.midChannel = "";
          data.value.bigChannel = "";
        }
        if (newVal == "CDBH") {
          // permission.value.belongMarketClassifyName = "r";
          permission.value.midChannel = oriPermission.value.midChannel;
          permission.value.bigChannel = oriPermission.value.bigChannel;
          permission.value.distributorOrderFee = "n";
          if (route.name === "installForm") {
            permission.value.inWarranty = oriPermission.value.inWarranty;
          } else if (route.name === "installDetail") {
            permission.value.inWarranty = "r";
          } else {
            permission.value.inWarranty = "n";
          }
        } else {
          // permission.value.belongMarketClassifyName = "n";
          permission.value.midChannel = "n";
          permission.value.bigChannel = "n";
          permission.value.distributorOrderFee =
            oriPermission.value.distributorOrderFee;
          permission.value.inWarranty = "n";
        }
        getButtonList();
        if (newVal) {
          getServiceTypeList();
        } else if (oldVal) {
          options.value.serviceType = [];
          data.value.serviceType = "";
        }
      },
      { immediate: true }
    );
    const oriK3Data = {
      k3Code: "",
      k3Name: "",
      belongMarketClassifyName: "欧派工程营销线",
      belongMarketClassify: "OP-GC0"
    };

    const handleChangeDialog = type => {
      if (type === "k3Name") {
        try {
          if (permission.value.k3Code === "r") {
            formAttr[1].attrList[2][1].type = "input";
            permission.value.k3Code =
              data.value.otherCategory == "CDBH" ? "w" : "b";
          } else {
            formAttr[1].attrList[2][1].type = "dialog";
            permission.value.k3Code = "r";
          }
          utils.exchangeObjectData(data.value, oriK3Data);
        } catch (error) {
          console.log(error);
        }
      }
    };
    const getServiceTypeList = () => {
      let serviceTypePermission = permission.value.serviceType;
      consumerSalesService
        .getServiceClass({
          otherCategory: data.value.otherCategory,
          serviceModule: "INSTALL"
        })
        .then(res => {
          let serviceTypeList = null;
          if (res.data.status) {
            serviceTypeList = res.data.data[0].serviceTypeList.map(item => {
              return {
                value: item.serviceTypeName,
                key: item.serviceType
              };
            });
          }
          permission.value.serviceType = "n";
          options.value.serviceType = serviceTypeList || [];
          data.value.serviceType = serviceTypeList[0]
            ? serviceTypeList[0].key
            : "";
        })
        .finally(() => {
          permission.value.serviceType = serviceTypePermission;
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
            }
          });
      }
    };
    const setInstallInfo = params => {
      handleSubmitForm(params, true);
    };
    const submitForm = params => {
      if (params.handleType == "DISPATCH_ORDER") {
        data.value.toSupplierRemark = params.textVal;
      } else {
        data.value.reasonText = params.reasonVal;
        data.value.reasonRemark = params.textVal;
      }
      if (params.handleType == "DISPATCH_ORDER" && params.msgType == 1) {
        bpmDialogVisible.value.openPage({
          ...data.value,
          scCode: params.scCode
        });
      } else {
        handleSubmitForm(params);
      }
    };
    const submitADForm = params => {
      data.value.serviceType = params.serviceType;
      data.value.toSupplierRemark = params.remark;
      handleSubmitForm({
        handleType: "DISPATCH_ORDER",
        scCode: params.scCode
      });
    };
    const submitBpm = bpmData => {
      handleSubmitForm({
        handleType: "DISPATCH_ORDER",
        bpmRecord: bpmData,
        scCode: bpmData.scCode
      });
    };

    const setFeeBearing = () => {
      const list = data.value.productData.map(item => {
        return {
          businessOrderNo: data.value.serviceTicketNo,
          productModel: item.productModel,
          productName: item.productName,
          costResponsibilityUser: item.feeBearing
        };
      });
      consumerSalesService
        .modifyTwoCollaborativeOrderProduct({ list })
        .then(res => {
          console.log(res);
        });
    };
    const handleSubmitForm = params => {
      loading.value = true;
      consumerSalesService
        .serviceTicketInstallModify(getFormatData(params))
        .then(res => {
          if (res.data && res.data.status) {
            if (res.data.data.status) {
              Message.success("操作成功");
              setFeeBearing();
              getDataDetail();
              externalServicerDialogVisible.value = false;
            } else {
              let msgText = res.data.data.message || "操作失败";
              if (params.handleType === "DISPATCH_CANCEL") {
                msgText =
                  "操作失败！请联系外部服务商或接单师傅取消。外部服务商返回：" +
                  msgText;
              }
              MessageBox.alert(msgText, "系统提示", {
                confirmButtonText: "我知道了",
                callback: action => {}
              });
            }
          }
        })
        .finally(() => (loading.value = false));
    };
    const handleApply = () => {
      loading.value = true;
      consumerSalesService
        .serviceTicketInstallCreate(getFormatData())
        .then(res => {
          if (res.data && res.data.status) {
            MessageBox.alert(
              `集团人员：${res.data.data.qualfiedNames} 已收到待办，请等候其处理~`,
              "提交至集团",
              {
                confirmButtonText: "我知道了",
                callback: action => {
                  Message.success(res.data.message);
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
    const getFormatData = params => {
      let newData = {};
      for (let key in data.value) {
        if (!data.value[key]) continue;
        if (key === "productData") {
          let categoryValue = getCateValue(data.value.category);
          newData.installCmdList = data.value.productData.map(item => {
            return {
              id: item.id !== item.productModel ? item.id : "",
              serviceTicketId: data.value.serviceTicketNo || "",
              productioOrderContractNo:
                data.value.productioOrderContractNo || "",
              serviceType: data.value.serviceType,
              category: categoryValue,
              otherCategory: data.value.otherCategory,
              productName: item.productName,
              productModel: item.productModel,
              productQty: item.productQty,
              installationFee: ""
            };
          });
        } else if (key === "supplierCompletedDtDrawings") {
          newData[key] = data.value[key].join(",");
        } else if (key === "inWarranty") {
          newData[key] = data.value[key] === "1" ? true : false;
        } else if (
          [
            "serviceType",
            "category",
            "otherCategory",
            "productioOrderContractNo",
            "productList"
          ].includes(key)
        ) {
          continue;
        } else {
          newData[key] = data.value[key];
        }
      }
      newData.distributorFiles = JSON.stringify(data.value.distributorFiles);
      let reg = new RegExp("中国.");
      newData.areaDescribe = data.value.areaDescribe.replace(reg, "");
      if (params) {
        if (params.handleType) newData.opType = params.handleType;
        if (params.bpmRecord) newData.bpmRecord = params.bpmRecord;
        if (params.scCode) newData.scCode = params.scCode;
      }
      if (!newData.scCode && newData.supplierId) {
        newData.scCode = newData.supplierId;
      }
      newData.address = newData.address.trim();
      return newData;
    };
    const getDetailFormatData = detail => {
      let productList = detail.productList || detail.installCmdList;
      if (productList && productList[0]) {
        detail.serviceType = productList[0].serviceType;
        detail.category = getCateKey(productList[0].category);
        detail.otherCategory = productList[0].otherCategory;
        detail.productioOrderContractNo =
          productList[0].productioOrderContractNo;
        productList.forEach(item => {
          item.feeBearing = "";
        });
        detail.productData = productList;
      } else {
        detail.serviceType = "";
        detail.category = "";
        detail.otherCategory = "";
      }
      detail.distributorFiles = JSON.parse(detail.distributorFiles);
      detail.inWarranty = detail.inWarranty ? "1" : "2";
      let newFiles = [];
      if (detail.distributorFiles && detail.distributorFiles.length) {
        detail.distributorFiles.forEach(item => {
          if (item.response) {
            let newItem = JSON.parse(item.response.value);
            newItem.path = newItem.filePath;
            newItem.name = newItem.fileName;
            newFiles.push(newItem);
          } else {
            newFiles.push(item);
          }
        });
      }
      detail.distributorFiles = newFiles;
      detail.supplierCompletedDtDrawings = detail.supplierCompletedDtDrawings
        ? detail.supplierCompletedDtDrawings.split(",")
        : [];
      if (route.name === "installDetail") {
        detail.acceptContactStartDt = utils.formatDate(
          detail.acceptContactStartDt
        );
        detail.acceptContactEndDt = utils.formatDate(detail.acceptContactEndDt);
        detail.areaCode = detail.areaDescribe;
      }
      // if (detail.acceptContactStartDt) {
      //   detail.acceptContactStartDt = detail.acceptContactStartDt.toString();
      // }
      // if (detail.acceptContactEndDt) {
      //   detail.acceptContactEndDt = detail.acceptContactEndDt.toString();
      // }
      emit("getDetail", detail, isGroup.value);
      data.value = detail;
      if (
        data.value.otherCategory == "CDBH" &&
        permission.value.k3Name == "b"
      ) {
        permission.value.k3Name = "w";
      }
      getMiddleChannelList();
      getClassifyList();
    };
    const getDataDetail = () => {
      if (!route.params || !route.params.serviceId) {
        Message.error("未获取到订单ID");
        return;
      }
      const id = route.params.serviceId;
      loading.value = true;
      consumerSalesService
        .serviceTicketInstallDetail({ id })
        .then(res => {
          if (res.status === 200 && res.data) {
            getDetailFormatData(res.data);
          }
        })
        .finally(() => (loading.value = false));
    };
    const handleInitData = currentUser => {
      if (!isGroup.value) {
        initData.orgId = currentUser.attributes.orgId;
        initData.orgNo = currentUser.attributes.departmentNo;
        initData.orgName = currentUser.attributes.orgName;
        initData.distributorFiles = [];
        initData.createEndpoint = "MARKET";
        data.value = { ...initData };
        permission.value = getApplyPermission;
        oriPermission.value = utils.deepClone(permission.value);
        getMiddleChannelList();
        getClassifyList();
      } else {
        Message.warning("您没有权限操作!");
      }
    };

    const getClassifyList = () => {
      if (!data.value.orgNo) {
        data.value.belongMarketClassify = "";
        data.value.belongMarketClassifyName = "";
        options.value.belongMarketClassify = [];
        return
      }
      getClassifyListByOrgNo();
    };
    const getClassifyListByOrgNo = () => {
      if (options.value.belongMarketClassify && options.value.belongMarketClassify.length) return;
      loading.value = true;
      consumerSalesService
        .getBelongMarketClassifyByOrgNo({ 
          orgNo: data.value.orgNo,
          forbiddenStatusList: ["0", "1", "2"],
          pageNo: 1,
          pageSize: 100
        })
        .then(res => {
          if (res.data.status) {
            const uniqueItems = res.data.data.records.reduce((acc, item) => {
              const existingItem = acc.find(existing => existing.key === item.orgBelongMarketClassify);
              if (!existingItem) {
                acc.push({
                  key: item.orgBelongMarketClassify,
                  value: item.orgBelongMarketClassifyName
                });
              }
              return acc;
            }, []);
            options.value.belongMarketClassify = uniqueItems;
          }
        })
        .finally(() => {
          loading.value = false;
          hasInit.value = true;
        });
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
      if (options.value.bigChannel && options.value.bigChannel.length) return;
      var middleChannelList = [];
      var bigChannelList = [];
      consumerSalesService
        .getChannelList({ orgId: data.value.orgId, orgForbiddenStatusList: ["0", "1", "2"] })
        .then(res => {
          if (res.data.status) {
            middleChannelList = getChannelList(res.data.data, "middle");
            bigChannelList = getChannelList(res.data.data, "big");
            options.value.midChannel = middleChannelList;
            options.value.bigChannel = bigChannelList;
            setCategory(0);
            if (middleChannelList.length === 1) {
              data.value.midChannel = middleChannelList[0].key;
            }
            if (bigChannelList.length === 1) {
              data.value.bigChannel = bigChannelList[0].key;
            }
          }
        })
    };
    const setCategory = total => {
      if (ROOT_category.value && ROOT_category.value.length) {
        options.value.category = ROOT_category.value.map(item => {
          return { value: item.label, key: item.value };
        });
      } else {
        setTimeout(() => {
          if (total < 10) setCategory(total + 1);
        }, 1000);
      }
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
            getButtonList();
          }
        });
    };
    onMounted(() => {
      const currentUser = CurrentUser.currentUser();
      isGroup.value =
        currentUser &&
        currentUser.attributes &&
        currentUser.attributes.departmentType === "oppein"
          ? true
          : false;
      if (route.name === "installApply") {
        handleInitData(currentUser);
      } else {
        permission.value =
          route.name === "installForm"
            ? getExaminePermission
            : readonlyPermission;
        oriPermission.value = utils.deepClone(permission.value);
        if (!isGroup.value) {
          permission.value.supplierName = "n";
          permission.value.supplierSettleAmount = "n";
          permission.value.supplierAdjustAmount = "n";
        }
        getDataDetail();
      }
    });
    const getRegionData = val => {
      let reg = new RegExp("中国.");
      data.value.areaDescribe = val.pidsName.replace(reg, "");
    };

    const sendProductionModelInfo = val => {
      data.value.productData = val;
      productionModelDialogVisible.value = false;
    };
    const openProductionModelDialog = val => {
      if (!data.value.otherCategory) {
        Message.warning("请先选择其他品类");
        return;
      }
      productionModelDialogVisible.value = true;
    };
    const cancel = () => {
      MessageBox.confirm(
        "终止后，该单不能做任何操作。确定继续终止？",
        "系统提示",
        {
          confirmButtonText: "终止",
          cancelButtonText: "取消",
          type: "warning"
        }
      ).then(() => {
        handleSubmitForm({
          handleType: "TERMINATE_DISTRIBUTOR"
        });
      });
    };
    const dispatch = () => {
      handleType.value = "DISPATCH_ORDER";
      if (data.value.otherCategory == "CDBH") {
        // dispatchADVisiable.value.openPage(data.value);
        externalServicerDialogVisible.value = true;
      } else {
        submitDialogVisible.value = true;
      }
    };
    const cancelDispatch = () => {
      handleType.value = "CANCEL_ORDER";
      submitDialogVisible.value = true;
    };
    const formSubmit = type => {
      switch (type) {
        case "apply":
        case "DISPATCH_ORDER":
          utils.getOnlineFormData(true).then(
            async () => {
              // let regionLength = ["东莞市", "中山市", "儋州市"].some(
              //   item => data.value.areaDescribe.indexOf(item) > -1
              // ) ? 3 : 4; //乡/镇/街道必填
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
              if (data.value.productData && data.value.productData.length) {
                if (type == "apply") {
                  handleApply();
                } else {
                  dispatch();
                }
              } else {
                Notification.error({
                  title: "错误提示",
                  message: "产品列表不能为空!"
                });
              }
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
                      fieldLabel = item.field.substr(
                        item.field.indexOf("-") + 1
                      );
                    }
                    msg += fieldLabel + " " + item.msg + "<br/>";
                  }
                  if (
                    !data.value.productData ||
                    !data.value.productData.length
                  ) {
                    msg += "产品列表不能为空";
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
          break;
        case "TERMINATE_DISTRIBUTOR":
          cancel();
          break;
        case "CANCEL_ORDER":
          cancelDispatch();
          break;
        case "URGENT_ORDER":
          urgentDialogRef.value.openDialog(data.value);
          break;
        default:
          break;
      }
    };
    const back = () => {
      router.back();
    };

    const deleProduct = (index, key) => {
      data.value[key].splice(index, 1);
    };

    return {
      pageHeight,
      loading,
      openDefault,
      data,
      formAttr,
      permission,
      hasInit,
      labelWidth: "150px",
      itemStyle: "width: 100%;",
      getRegionData,
      productionModelDialogVisible,
      sendProductionModelInfo,
      openProductionModelDialog,
      feeBearingOptions,
      formSubmit,
      back,
      submitDialogVisible,
      dispatchADVisiable,
      bpmDialogVisible,
      handleType,
      submitForm,
      submitADForm,
      submitBpm,
      handleChangeDialog,
      deleProduct,
      options,
      buttonList,
      urgentDialogRef,
      externalServicerDialogVisible,
      route,
      setInstallInfo,
      getDecryptedPhone,
      getClassifyList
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
  .el-form-item--small.el-form-item {
    margin-bottom: 0px;
  }
  .el-form-item__error {
    display: none !important;
  }
}
</style>
