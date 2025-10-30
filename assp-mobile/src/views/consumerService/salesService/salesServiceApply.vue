<template>
  <div class="page" name="online-form" v-form>
    <van-sticky>
      <HeaderBar class="fixedWidth">
        <span slot="title">电器报修报装</span>
      </HeaderBar>
    </van-sticky>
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
          <el-row v-for="(item, pIndex) in colItem.attrList" :key="pIndex">
            <el-col :span="24" style="" v-for="(_, index) in item" :key="index">
              <ht-form-item
                :class="_.valKey"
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
                  :inputFormat="_.inputFormat || 'yyyy-MM-dd HH:mm:ss'"
                >
                  <span slot="labeldesc"
                    >{{ _.label }}-{{ data[_.valKey] }}</span
                  >
                </eip-date>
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
                  style="width:94%"
                  @input="handleRadioChange(data[_.valKey], _.valKey)"
                >
                  <span slot="labeldesc">{{ _.label }}</span>
                </eip-radio>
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
                <template v-else-if="_.type === 'region'">
                  <el-radio-group
                    v-model="regionType"
                    @change="handleRegionTypeChange"
                  >
                    <el-radio :label="4">含街道</el-radio>
                    <el-radio :label="3">不含街道</el-radio>
                  </el-radio-group>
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
                    :class="data[_.valKey] ? 'active' : ''"
                    v-if="permission[_.valKey] !== 'r'"
                    v-model="data[_.valKey]"
                    :type="regionType"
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
                      label="数量"
                    >
                      <template slot-scope="scope">
                        <van-field
                          class="productQtyInput"
                          v-model="data.productData[scope.$index].productQty"
                          :disabled="data.applyType == 'sales'"
                          type="digit"
                          :center="true"
                          @input="handleQtyInput($event, scope.$index)"
                        />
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
                        <span>{{
                          getFeeBearingOptions(
                            data.productData[scope.$index].costResponsibilitySys
                          )
                        }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column
                      v-if="data.applyType == 'sales'"
                      prop="costResponsibilityUser"
                      align="center"
                      label="费用责任方(人为判定)"
                    >
                      <template slot-scope="scope">
                        <span>{{
                          getFeeBearingOptions(
                            data.productData[scope.$index]
                              .costResponsibilityUser
                          )
                        }}</span>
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
                    style="color: #999;line-height: 1.3;display: inline-block;padding-top: 5px;"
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
                  :style="_.style || 'width:100%'"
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
    </el-form>
    <div class="fixed-bottom-buttons fixedWidth">
      <el-button size="mini" @click="back">返回</el-button>
      <el-button
        v-for="(button, index) in buttonList.priceButton"
        :key="index"
        type="primary"
        size="mini"
        @click="handlePriceButtonClick(button)"
        >{{ button.name }}</el-button
      >
      <el-button size="mini" type="primary" @click="formSubmit('apply')">
        下单到总部
      </el-button>
    </div>
    <EipProductSelector
      :product="data.productData"
      :productionModelDialogVisible.sync="productionModelDialogVisible"
      :otherCategory="data.otherCategory"
      :single="data.applyType == 'sales' ? true : false"
      :showInstallProduct="data.applyType == 'sales' ? true : false"
      :customerPhone="data.customerPhone"
      title="选择产品"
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
    <toMakeOrder
      ref="toMakeOrderVisible"
      @toOpenProductionDialog="toOpenProductionDialog"
    />
    <fullViewPdf
      ref="fullViewPdfRef"
      :pdfUrl="pdfUrl"
      :dialogTitle="dialogTitle"
    ></fullViewPdf>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  onMounted,
  watch,
  computed,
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
import submitFormDialog from "./components/submitFormDialog.vue";
import dispatchToADDialog from "./components/dispatchToADDialog.vue";
import syncBpmDialog from "./components/syncBpmDialog.vue";
import toMakeOrder from "./components/toMakeOrder.vue";
import fullViewPdf from "@/views/eleSignature/components/fullViewPdf.vue";
import formAttr from "./composables/formAttr.js";
import {
  getSalesPermission,
  getInstallPermission,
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
import { feeBearingOptions } from "./composables/dictionary";
const { useDictData } = HookFunction;
import dayjs from "dayjs";
import Vue from "vue";
import { Sticky, Field } from "vant";
Vue.use(Sticky);
Vue.use(Field);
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
    toMakeOrder,
    fullViewPdf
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
    const vm = getCurrentInstance();
    const options = ref({
      midChannel: [],
      category: [],
      serviceType: [],
      bigChannel: []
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
    const categoryList = [
      "category_chugui",
      "category_weiyu",
      "category_zhinengjiaju"
    ];
    const otherList = ["CDBH", "WYBZP", "ZNJJYZM"];
    const otherCategory = "CDBH";
    let priceButtonAttr = {};
    const applyType = computed(() => {
      return route.query.type;
    });
    const pdfUrl = ref("");
    const fullViewPdfRef = ref(null);
    const dialogTitle = ref("");
    const toMakeOrderVisible = ref(null);
    const regionType = ref(3);
    const { ROOT_category, getDictData } = useDictData(["ROOT_category"]);
    getDictData();
    const getButtonList = () => {
      if (
        !data.value.otherCategory ||
        !data.value.areaCode ||
        (data.value.otherCategory == "CDBH" && !data.value.midChannel)
      ) {
        buttonList.value.priceButton = [];
        return;
      }
      consumerSalesService
        .getPriceFileList({
          otherCategory: otherCategory,
          middleChannelCode: data.value.midChannel,
          regionCode: data.value.areaCode
        })
        .then(res => {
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
      // watch(
      //   () => data.value.productioOrderContractNo,
      //   (newVal, oldVal) => {
      //     permission.value.otherCategory = newVal ? "r" : "b";
      //     let index = categoryList.indexOf(data.value.category);
      //     if (index != -1) {
      //       data.value.otherCategory = otherList[index];
      //     } else {
      //       data.value.otherCategory = "";
      //     }
      //   },
      //   { deep: true }
      // );
      watch(
        () => data.value.midChannel,
        (newVal, oldVal) => {
          if (newVal) setFormClassify(newVal);
          getButtonList();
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
        () => data.value.applyType,
        (newVal, oldVal) => {
          if (newVal) {
            vm.proxy.$forceUpdate();
            vm.proxy.hasInit = false;
            handleInitData(newVal);
          }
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
        () => data.value.channelCode,
        (newVal, oldVal) => {
          setMidChannel(newVal);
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
        // 行政区划组件bug，移动端需要显隐一下
        vm.proxy.hasInit = false;
        setTimeout(() => {
          vm.proxy.hasInit = true;
        }, 0);
        getButtonList();
      }
    );
    // watch(
    //   () => data.value.otherCategory,
    //   (newVal, oldVal) => {
    //     if (["b", "w"].includes(permission.value.otherCategory) && newVal) {
    //       let index = otherList.indexOf(newVal);
    //       if (index != -1) {
    //         data.value.category = categoryList[index];
    //       }
    //     }
    //     if (oldVal) {
    //       data.value.productData = [];
    //       data.value.midChannel = "";
    //     }
    //     if (newVal == "CDBH") {
    //       // permission.value.belongMarketClassifyName = "r";
    //       permission.value.midChannel = oriPermission.value.midChannel;
    //       permission.value.distributorOrderFee = "n";
    //     } else {
    //       // permission.value.belongMarketClassifyName = "n";
    //       permission.value.midChannel = "n";
    //       permission.value.distributorOrderFee =
    //         oriPermission.value.distributorOrderFee;
    //     }
    //     getButtonList();
    //     if (newVal) {
    //       getServiceTypeList();
    //     } else if (oldVal) {
    //       options.value.serviceType = [];
    //       data.value.serviceType = "";
    //     }
    //   },
    //   { immediate: true }
    // );
    const setMidChannel = channelCode => {
      if (channelCode) {
        data.value.midChannel = channelCode[1];
        data.value.bigChannel = channelCode[0];
      } else {
        data.value.midChannel = "";
        data.value.bigChannel = "";
      }
    };
    const getFormInstallDate = () => {
      if (data.value.applyType == "install") {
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
          otherCategory: data.value.otherCategory,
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
            }
          });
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
    const submitForm = params => {
      if (params.handleType == "DISPATCH_ORDER") {
        data.value.toSupplierRemark = params.textVal;
      } else {
        data.value.reasonText = params.reasonVal;
        data.value.reasonRemark = params.textVal;
      }
      if (params.handleType == "DISPATCH_ORDER" && params.msgType == 1) {
        bpmDialogVisible.value.openPage(data.value);
      } else {
        handleSubmitForm(params);
      }
    };
    const submitADForm = params => {
      data.value.serviceType = params.serviceType;
      data.value.toSupplierRemark = params.remark;
      handleSubmitForm({
        handleType: "DISPATCH_ORDER"
      });
    };
    const submitBpm = bpmData => {
      handleSubmitForm({ handleType: "DISPATCH_ORDER", bpmRecord: bpmData });
    };
    const handleSubmitForm = params => {
      loading.value = true;
      consumerSalesService
        .serviceTicketInstallModify(getFormatData(params))
        .then(res => {
          if (res.data && res.data.status) {
            if (res.data.data.status) {
              Message.success("操作成功");
              getDataDetail();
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
      let ajaxFn = "";
      if (data.value.applyType == "sales") {
        ajaxFn = consumerSalesService.salesOrderCreate;
      } else {
        ajaxFn = consumerSalesService.serviceTicketInstallCreate;
      }
      ajaxFn(getFormatData())
        .then(res => {
          if (res.data && res.data.status) {
            if (data.value.applyType == "sales") {
              res.data.data.qualfiedNames = res.data.data.innerUsers
                .map(item => item.name)
                .join(",");
            }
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
      if (params) {
        if (params.handleType) newData.opType = params.handleType;
        if (params.bpmRecord) newData.bpmRecord = params.bpmRecord;
      }
      let reg = new RegExp("中国.");
      newData.areaDescribe = data.value.areaDescribe.replace(reg, "");
      if (data.value.applyType == "sales") {
        newData.orderType = "质量类";
        newData.category = "category_chugui";
        newData.categoryName = "橱柜";
        newData.brand = "brand_oppein";
        newData.brandName = "欧派";
        newData.otherCategory = "CDBH";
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
              prefixUrl = window.context.fileview;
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
      newData.createEndpoint = "MARKET";
      delete newData.channelCode;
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
        detail.productData = productList;
      } else {
        detail.serviceType = "";
        detail.category = "";
        detail.otherCategory = "";
      }
      detail.distributorFiles = JSON.parse(detail.distributorFiles);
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
      getMiddleChannelList();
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
    const handleInitData = applyType => {
      const currentUser = CurrentUser.currentUser();
      if (!isGroup.value) {
        priceButtonAttr = {};
        initData.orgId = currentUser.attributes.orgId;
        initData.orgNo = currentUser.attributes.departmentNo;
        initData.orgName = currentUser.attributes.orgName;
        initData.distributorFiles = [];
        initData.otherCategory = otherCategory;
        initData.category = "category_chugui";
        initData.applyType = applyType || route.query.type;
        // initData.areaCode = '440307015000'
        data.value = { ...initData };
        chanegePermission();
        oriPermission.value = utils.deepClone(permission.value);
        getMiddleChannelList();
      } else {
        Message.warning("您没有权限操作!");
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
            setCategory(0);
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
      toMakeOrderVisible.value.openDialog({
        title: "确认下单",
        type: "makeOrderDialog"
      });
      handleInitData();
      weChatInputBug();
    });
    const getRegionData = val => {
      let reg = new RegExp("中国.");
      data.value.areaDescribe = val.pidsName.replace(reg, "");
    };
    const handleRegionTypeChange = val => {
      data.value.areaDescribe = "";
      data.value.areaCode = "";
    };

    const sendProductionModelInfo = val => {
      data.value.productData = val;
      productionModelDialogVisible.value = false;
    };
    const openProductionModelDialog = val => {
      toMakeOrderVisible.value.openDialog({
        title: "温馨提示",
        type: "openProductionDialog"
      });
    };
    const toOpenProductionDialog = () => {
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
        dispatchADVisiable.value.openPage(data.value);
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
              let hasProductQty = true;
              if (data.value.productData && data.value.productData.length) {
                for (let item of data.value.productData) {
                  if (!item.productQty) {
                    hasProductQty = false;
                    break;
                  }
                }
              }
              if (hasProductQty) {
                handleApply();
              } else {
                Notification.error({
                  title: "错误提示",
                  message: "请输入产品数量!"
                });
                return;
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
                    msg += "产品型号 必填";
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
    const handleRadioChange = (val, key) => {
      if (key == "applyType") {
        chanegePermission();
      }
    };
    const handleQtyInput = (value, index) => {
      // 确保输入的是正整数
      if (value < 1) {
        data.value.productData[index].productQty = 1;
      } else {
        data.value.productData[index].productQty = Math.floor(value);
      }
    };
    const chanegePermission = () => {
      if (data.value.applyType == "sales") {
        permission.value = getSalesPermission;
      } else {
        permission.value = getInstallPermission;
      }
    };
    const weChatInputBug = () => {
      const ua = `${window.navigator.userAgent.toLowerCase()}`;
      const isIos = /\(i[^;]+;( U;)? CPU.+Mac OS X/i.test(ua);
      const isAndroid = /android/i.test(ua);

      if (isIos || isAndroid) {
        let originalHeight = window.innerHeight;

        // 监听输入框失焦事件
        document.body.addEventListener("focusout", () => {
          // 延迟执行滚动，确保键盘完全收起
          setTimeout(() => {
            window.scrollTo(0, 0);
            // 强制重绘底部按钮
            const buttons = document.querySelector(".fixed-bottom-buttons");
            if (buttons) {
              buttons.style.display = "none";
              buttons.offsetHeight; // 触发重绘
              buttons.style.display = "block";
            }
          }, 100);
        });

        // 监听输入框聚焦事件
        document.body.addEventListener("focusin", () => {
          // 确保底部按钮可见
          const buttons = document.querySelector(".fixed-bottom-buttons");
          if (buttons) {
            buttons.style.display = "block";
          }
        });

        // 监听窗口大小变化（处理键盘弹出/收起）
        window.addEventListener("resize", () => {
          const currentHeight = window.innerHeight;
          const buttons = document.querySelector(".fixed-bottom-buttons");

          if (currentHeight < originalHeight) {
            // 键盘弹出
            if (buttons) {
              buttons.style.position = "absolute";
              buttons.style.bottom = "0";
            }
          } else {
            // 键盘收起
            if (buttons) {
              buttons.style.position = "fixed";
              buttons.style.bottom = "0";
            }
            // 重置原始高度
            originalHeight = currentHeight;
          }
        });
      }
    };
    const handlePriceButtonClick = button => {
      dialogTitle.value = button.name;
      pdfUrl.value = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(`${window.context.fileview}${button.ossKey}`)
      )}`;
      fullViewPdfRef.value.openDialog();
    };
    const getFeeBearingOptions = key => {
      if (!key) return "";
      return feeBearingOptions.find(item => item.key === key).value;
    };
    return {
      loading,
      openDefault,
      data,
      formAttr,
      permission,
      hasInit,
      labelWidth: "150px",
      itemStyle: "width: 100%;",
      getRegionData,
      handleRegionTypeChange,
      productionModelDialogVisible,
      sendProductionModelInfo,
      openProductionModelDialog,
      formSubmit,
      back,
      submitDialogVisible,
      dispatchADVisiable,
      bpmDialogVisible,
      handleType,
      submitForm,
      submitADForm,
      submitBpm,
      deleProduct,
      options,
      buttonList,
      applyType,
      handleRadioChange,
      handleQtyInput,
      getDecryptedPhone,
      toMakeOrderVisible,
      handlePriceButtonClick,
      pdfUrl,
      fullViewPdfRef,
      dialogTitle,
      regionType,
      toOpenProductionDialog,
      feeBearingOptions,
      getFeeBearingOptions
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
  .el-form-item__label {
    text-align: left;
  }
  .el-radio-horizontal {
    margin-right: 10px !important;
  }
  .el-radio-horizontal:last-child {
    margin-right: 0 !important;
  }
  .el-form-item {
    width: calc(100% - 20px) !important;
    padding: 0 10px;
  }
  .inputs {
    width: 100% !important;
  }
  .productData .el-form-item__content {
    margin-left: 0 !important;
  }
  .productData .el-form-item__label::before {
    content: "*";
    color: #f56c6c;
    margin-right: 4px;
  }
  .distributorRemark textarea {
    min-height: 80px !important;
  }
  .productQtyInput {
    border: 1px solid #aaa;
    border-radius: 4px;
    -webkit-transform: translate3d(0, 0, 0);
    transform: translate3d(0, 0, 0);
  }
  .el-input-number {
    width: auto !important;
    /* iOS 样式修复 */
    -webkit-appearance: none;
    appearance: none;
    border: 0px solid #aaa !important;
    border-radius: 4px;
    background-color: #fff;
  }
  .el-input-number .el-input__inner {
    -webkit-appearance: none;
    appearance: none;
    border: none;
    background: transparent;
  }
  /* 修复 iOS 上的输入框样式 */
  .el-input-number input {
    -webkit-appearance: none;
    appearance: none;
    border: none;
    background: transparent;
  }
  .address-wraper {
    width: calc(100% - 15px);
    border: 1px solid #aaa;
    border-radius: 4px;
    padding-left: 15px;
  }
  .address-wraper.active {
    .control {
      color: #606266 !important;
    }
  }
}
.fixed-bottom-buttons {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 16px;
  padding-bottom: calc(
    16px + constant(safe-area-inset-bottom)
  ); /* iOS 11.2以下 */
  padding-bottom: calc(16px + env(safe-area-inset-bottom)); /* iOS 11.2+ */
  background-color: #fff;
  box-shadow: 0 -2px 8px rgba(0, 0, 0, 0.1);
  text-align: center;
  z-index: 1000;
  /* 防止键盘弹出时fixed定位失效 */
  transform: translate3d(0, 0, 0);
  -webkit-transform: translate3d(0, 0, 0);
  /* 添加硬件加速 */
  will-change: transform;
  button {
    margin-bottom: 5px;
    padding: 7px 10px;
  }
}

.page {
  min-height: 100vh;
  padding-bottom: calc(
    80px + constant(safe-area-inset-bottom)
  ); /* iOS 11.2以下 */
  padding-bottom: calc(80px + env(safe-area-inset-bottom)); /* iOS 11.2+ */
  /* 防止键盘弹出时页面跳动 */
  position: relative;
  overflow-y: auto;
  -webkit-overflow-scrolling: touch;
}
</style>
