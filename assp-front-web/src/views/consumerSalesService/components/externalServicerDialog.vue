<template>
  <div>
    <el-dialog
      title="选择外部服务商"
      :visible.sync="visiable"
      @close="cloeseDialog"
      v-loading="loading"
    >
      <el-form
        :model="form"
        class="applySupportGroupForm"
        ref="applySupportGroupForm"
        :rules="rules"
        label-width="200px"
      >
        <div class="supplierTopSection">
          <div>系统T+1核算服务商完工单整体满意度如下，满分5分</div>
          <span v-if="supplierRegion.length === 0">暂无数据</span>
          <div v-else>
            <div
              v-for="(list, index) in supplierRegion"
              :key="index"
              class="item"
            >
              <span>{{ list.supplierName }}</span>
              <span>{{ list.supplierCode }}</span>
              <span>{{
                list.evaluateAvgScore
                  ? `${list.evaluateAvgScore}分`
                  : "暂无评分"
              }}</span>
            </div>
          </div>
        </div>
        <div v-if="props.otherCategory === 'CDBH'">
          根据业务配置的服务商服务区域，为您匹配到以下服务商。您也可<span
            class="jumpView"
            @click="jumpView()"
            >点击去查看</span
          >服务商服务范围
        </div>
        <div v-if="['ZNMT', 'WYBZP'].includes(props.otherCategory)">
          根据产品型号维护的供应商，为您匹配到以下服务商
        </div>
        <div>
          您可进行修改，若系统匹配到多个服务商，需要您手动单选一个
        </div>
        <el-form-item prop="scCode" class="supplierSection" label-width="0px">
          <span v-if="supplierRegion.length === 0">暂无数据</span>
          <div v-else>
            <el-radio
              v-model="form.scCode"
              :label="list.supplierCode"
              class="supplier"
              :class="{ activeSupplier: list.highlight }"
              v-for="(list, index) in supplierRegion"
              :key="index"
              @input="selected(list)"
            >
              {{ list.supplierName }} {{ list.supplierCode }}</el-radio
            >
          </div>
        </el-form-item>
        <el-form-item
          label="集团判定是否过保"
          prop="groupJudgeInWarranty"
          v-if="
            ['ZNMT', 'WYBZP'].includes(props.otherCategory) ||
              ['AD', 'JDD', 'SZLB', 'WH'].includes(
                form.supplierItem.supplierCode
              )
          "
        >
          <el-radio-group v-model="form.groupJudgeInWarranty">
            <el-radio :label="true">保内</el-radio>
            <el-radio :label="false">保外</el-radio>
          </el-radio-group>
          <div class="tipscolor">
            知悉：保内、保外会传给服务商，保外由服务商向消费者收取费用。
          </div>
        </el-form-item>
        <div
          v-if="
            ['JDD', 'AD', 'SZLB', 'WH'].includes(form.supplierItem.supplierCode)
          "
        >
          <el-form-item
            label="服务类型"
            prop="serviceType"
            v-if="serviceTypeList.length"
          >
            <el-select
              clearable
              v-model="form.serviceType"
              placeholder="请选择服务类型"
            >
              <el-option
                v-for="(item, index) in serviceTypeList"
                :key="index"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
          <template v-if="['JDD'].includes(form.supplierItem.supplierCode)">
            <el-form-item label="配件发出物流单号" prop="logisticsNo">
              <el-input
                type="text"
                placeholder="请输入配件发出物流单号"
                v-model="form.logisticsNo"
              ></el-input>
            </el-form-item>
            <el-form-item label="维修费用(元)" prop="maintenanceCost">
              <el-input
                type="number"
                placeholder="请输入维修费用"
                v-model="form.maintenanceCost"
              ></el-input>
            </el-form-item>
            <el-form-item label="涉及配件费用(元)" prop="accessoriesCost">
              <el-input
                type="number"
                placeholder="请输入涉及配件费用"
                v-model="form.accessoriesCost"
              ></el-input>
              <span class="costTips"
                >①以上金额相加若为0，则系统不触发扣经销商款；②若为正数，则扣经销商款；③若为负数，系统不做支付，需您另外走财务单支付。</span
              >
            </el-form-item>
            <template
              v-if="
                Number(form.maintenanceCost) + Number(form.accessoriesCost) > 0
              "
            >
              <el-form-item
                label="集团确认扣款K3账户"
                prop="groupConfirmK3Account"
              >
                <K3SelectDialog
                  :currentK3="form.groupConfirmK3AccountName"
                  :detailData="detailData"
                  @getK3Data="getK3Data"
                ></K3SelectDialog>
              </el-form-item>
              <el-form-item label="集团确认扣款K3编码">
                <span>{{ form.groupConfirmK3Account }}</span>
              </el-form-item>
            </template>
          </template>
        </div>
        <span v-if="supplierRegion.length === 0"
          >暂无数据，请联系系统管理员。</span
        >
        <el-form-item
          v-else
          label="转派服务商备注，服务商能看到此部分内容"
          prop="msgContent"
        >
          <el-input
            type="textarea"
            maxlength="500"
            :rows="3"
            placeholder="请输入转派服务商备注···"
            show-word-limit
            v-model="form.msgContent"
          >
          </el-input>
          <template
            v-if="['AD', 'WH'].includes(form.supplierItem.supplierCode)"
          >
            <el-tag
              type="info"
              class="commonExpression"
              v-for="(tag, index) in msgContentList"
              :key="index"
              @click="addMsgContent(tag)"
              >{{ tag }}</el-tag
            >
          </template>
        </el-form-item>
        <el-form-item
          v-if="form.supplierItem.supplierCode === 'JDD'"
          label="外部服务商故障库编码"
          prop="gzCode"
        >
          <el-input
            type="text"
            style="width: 300px;"
            placeholder="请输入外部服务商故障库编码"
            v-model="form.gzCode"
          >
            <el-button
              slot="append"
              size="mini"
              type="primary"
              @click="openFaultSearch"
            >
              去查询
            </el-button>
          </el-input>
        </el-form-item>
      </el-form>
      <div
        slot="footer"
        class="dialog-footer"
        v-if="supplierRegion.length !== 0"
      >
        <el-button @click="cloeseDialog">取消</el-button>
        <el-button type="primary" @click="upgradeChannel">确认指派</el-button>
      </div>
    </el-dialog>
    <AccountDialog
      ref="accountDialog"
      :isView="true"
      @handleUpdata="handleUpdata"
    ></AccountDialog>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  onMounted,
  watch,
  getCurrentInstance
} from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import UC from "@/api/uc";
import { Message, MessageBox } from "element-ui";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import K3SelectDialog from "../components/k3SelectDialog";
import AccountDialog from "../components/accountDialog";
import dictionary from "@/views/consumerSalesService/hooks/dictionary";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";

export default defineComponent({
  components: {
    K3SelectDialog,
    AccountDialog
  },
  props: {
    externalServicerDialogVisible: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
    },
    otherCategory: {
      type: String,
      default: ""
    },
    correlationFlowGetData: {
      type: Function,
      default: null
    },
    serveDetalisGetData: {
      type: Function,
      default: null
    },
    processingRecordGetData: {
      type: Function,
      default: null
    },
    productModel: {
      type: String,
      default: ""
    },
    detailData: {
      type: Object,
      default: () => {}
    },
    serviceModule: {
      type: String,
      default: "AFTER_SALE"
    }
  },
  setup(props, { emit }) {
    const { proxy } = getCurrentInstance();
    const { serviceTypeList, getServiceTypeList } = dictionary();
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    let supplierRegion = ref([]);
    function getMsgContent(description, customerStandbyMobile) {
      let text = "";
      if (description) text = description;
      if (customerStandbyMobile) {
        if (text) text += "；";
        text += `业主其他联系电话：${customerStandbyMobile}`;
      }
      return text;
    }
    watch(
      () => props.externalServicerDialogVisible,
      (newVal, oldVal) => {
        getSupplierRegion();
        visiable.value = newVal;
        if (newVal) {
          checkRepeatNum();
          form.value.groupJudgeInWarranty = props.detailData
            .groupJudgeInWarranty
            ? props.detailData.groupJudgeInWarranty
            : props.detailData.inWarranty;
          form.value.serviceType = props.detailData.serviceType;
          form.value.groupConfirmK3Account = props.detailData.k3Account;
          form.value.groupConfirmK3AccountName = props.detailData.k3AccountName;
          form.value.orgId = props.detailData.orgId;
          form.value.orgNo = props.detailData.orgNo;
          form.value.orgName = props.detailData.orgName;
          form.value.orgShortName = props.detailData.orgShortName;
          form.value.belongMarketClassify =
            props.detailData.belongMarketClassify;
          form.value.belongMarketClassifyName =
            props.detailData.belongMarketClassifyName;
          if (props.serviceModule === "INSTALL") {
            if (
              props.detailData.productData &&
              props.detailData.productData.length > 0
            ) {
              let remark = [];
              props.detailData.productData.forEach(item => {
                remark.push(
                  `${item.productName}/ ${item.productModel}  数量：${item.productQty}`
                );
              });
              form.value.msgContent = remark.join("，");
            }
            form.value.msgContent = getMsgContent(
              props.detailData.distributorRemark,
              props.detailData.customerOtherPhone
            );
          } else {
            form.value.msgContent = getMsgContent(
              props.detailData.description,
              props.detailData.customerStandbyMobile
            );
          }
        }
      }
    );
    const cloeseDialog = () => {
      emit("update:externalServicerDialogVisible", false);
    };
    let form = ref({
      msgContent: "",
      scCode: "",
      supplierItem: {},
      groupJudgeInWarranty: "",
      serviceType: "",
      logisticsNo: "",
      maintenanceCost: "",
      accessoriesCost: "",
      groupConfirmK3Account: "",
      groupConfirmK3AccountName: "",
      gzCode: "",
      orgId: "",
      orgNo: "",
      orgName: "",
      orgShortName: "",
      belongMarketClassify: "",
      belongMarketClassifyName: ""
    });
    const applySupportGroupForm = ref(null);
    let visiable = ref(false);
    const rules = {
      msgContent: [
        { required: true, message: "请输入希望如何解决", trigger: "blur" },
        {
          type: "string",
          message: "最少输入30个字"
        }
      ],
      scCode: [{ required: true, message: "请选择服务商", trigger: "blur" }],
      groupJudgeInWarranty: [
        { required: true, message: "请选择是否过保", trigger: "change" }
      ],
      serviceType: [
        { required: true, message: "请选择服务类型", trigger: "change" }
      ],
      maintenanceCost: [
        { required: true, message: "请输入维修费用", trigger: "blur" }
      ],
      accessoriesCost: [
        { required: true, message: "请输入涉及配件费用", trigger: "blur" }
      ],
      groupConfirmK3Account: [
        {
          required: true,
          message: "请选择集团确认扣款K3账户",
          trigger: "change"
        }
      ],
      gzCode: [
        {
          required: true,
          message: "请输入外部服务商故障库编码",
          trigger: "blur"
        }
      ]
    };
    let loading = ref(false);
    const router = useRouter();
    const accountDialog = ref(null);
    const repeatNum = ref(0);
    const msgContentList = [
      "技术支持：欧铂丽+工程（上班时间8:30-12:00,13:30-17:00），电话：020-2919-9395",
      "技术支持：整装+广分（上班时间8:30-12:00,13:30-17:00），电话：020-2919-9324",
      "技术支持：零售（上班时间8:30-12:00,13:30-17:00），电话：020-2919-9397"
    ];
    const getSupplierRegion = async row => {
      const ajaxParams = {
        orderId: props.orderId,
        orderType: "sales"
      };
      if (props.serviceModule === "INSTALL") {
        ajaxParams.orderType = "install";
      }
      consumerSalesService
        .getUsableSupplier(ajaxParams)
        .then(async res => {
          if (res.status === 200 && res.data.status && res.data.data !== null) {
            supplierRegion.value = res.data.data;
            if (["ZNMT", "WYBZP"].includes(props.otherCategory)) {
              await productZnmtDetail();
            } else if (props.otherCategory === "CDBH") {
              const highLightScCode = res.data.data.filter(x => x.highlight);
              if (highLightScCode.length === 1) {
                form.value.scCode = highLightScCode[0].supplierCode;
                form.value.supplierItem.supplierCode =
                  highLightScCode[0].supplierCode;
                form.value.supplierItem.supplierName =
                  highLightScCode[0].supplierName;
              }
            }
            if (form.value.scCode) {
              getServiceTypeList(
                Object.assign({}, props.detailData, form.value),
                props.serviceModule
              );
            }
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const validCustomerRegion = () => {
      return new Promise((resolve, reject) => {
        const shortRegion = ["东莞市", "中山市", "儋州市"];
        let regionLength = shortRegion.some(
          item => props.detailData.customerRegionText.indexOf(item) > -1
        )
          ? 3
          : 4;
        const customerRegionTextArr = props.detailData.customerRegionText
          ? props.detailData.customerRegionText.split(".")
          : [];
        if (
          customerRegionTextArr.length < regionLength &&
          customerRegionTextArr.length > 0
        ) {
          MessageBox.alert("匠多多服务商需选择完整的省市区街道", "系统提示", {
            confirmButtonText: "确定",
            cancelButtonText: "取消",
            type: "warning"
          });
          reject(false);
        } else {
          resolve(true);
        }
      });
    };
    const upgradeChannel = async () => {
      applySupportGroupForm.value.validate(async valid => {
        if (valid) {
          if (form.value.supplierItem.supplierCode === "JDD") {
            await validCustomerRegion();
          }
          if (repeatNum.value > 1) {
            let message =
              "当前手机号、报修产品 在系统有多张单，请核查，避免重复派单！";
            MessageBox.confirm(message, "系统提示", {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }).then(() => {
              if (form.value.supplierItem.supplierCode === "JDD") {
                upgradeChannelFormJDD();
              } else {
                upgradeChannelFormOther();
              }
            });
          } else {
            if (form.value.supplierItem.supplierCode === "JDD") {
              upgradeChannelFormJDD();
            } else {
              upgradeChannelFormOther();
            }
          }
        }
      });
    };
    const upgradeChannelFormJDD = () => {
      const maintenanceCost = Number(form.value.maintenanceCost);
      const accessoriesCost = Number(form.value.accessoriesCost);
      let message = "";
      if (maintenanceCost + accessoriesCost === 0) {
        message = "维修费用和涉及配件费用相加为0，不涉及跟经销商结算。";
        upgradeChannelFormOther(message);
      } else if (maintenanceCost + accessoriesCost < 0) {
        message =
          "维修费用和涉及配件费用相加小于0，系统不做付款给经销商。若您需要付款给经销商，请您另外走财务单付款。";
        upgradeChannelFormOther(message);
      } else if (maintenanceCost + accessoriesCost > 0) {
        UC.getMarketStatus({
          orgId: form.value.orgId
        }).then(res => {
          if (res.status) {
            if (res.data.orgIsValidAgent) {
              // 淘汰
              message =
                "当前单据的所属商场状态=淘汰、拟淘汰，系统无法与其结算。请您线下结算。";
              upgradeChannelFormOther(message, true);
            } else {
              const h = proxy.$createElement;
              proxy
                .$msgbox({
                  title: "系统提示",
                  message: h("p", null, [
                    h("span", null, "若派单给外部服务商"),
                    h(
                      "span",
                      { style: "color: red" },
                      form.value.supplierItem.supplierName +
                        form.value.supplierItem.supplierCode
                    ),
                    h("span", null, ",系统将自动从经销商K3账户扣款"),
                    h(
                      "span",
                      { style: "color: red" },
                      maintenanceCost + accessoriesCost
                    ),
                    h("span", null, "元。是否继续进入扣款信息确认？")
                  ]),
                  showCancelButton: true,
                  confirmButtonText: "确定",
                  cancelButtonText: "取消"
                })
                .then(() => {
                  consumerSalesService.getValidBpmConfDetail().then(res => {
                    if (res.data.status) {
                      const userInfo = JSON.parse(
                        sessionStorage.getItem("currentUser")
                      );
                      accountDialog.value.openDialog({
                        ...res.data.data,
                        applyPersonName: userInfo.fullname,
                        applyPersonNo: userInfo.account,
                        applyDeptName: userInfo.attributes.departmentName,
                        createDt: new Date().getTime(),
                        bpmAmount: maintenanceCost + accessoriesCost,
                        groupConfirmK3Account: form.value.groupConfirmK3Account,
                        groupConfirmK3AccountName:
                          form.value.groupConfirmK3AccountName
                      });
                    }
                  });
                });
            }
          }
        });
      }
    };
    const upgradeChannelFormOther = (newMessage, isNewMessage) => {
      let message = `${newMessage ? newMessage : ""}确认指派给  ${
        form.value.supplierItem.supplierName
      }  ${form.value.supplierItem.supplierCode}  "进行服务吗？?`;
      if (isNewMessage) {
        message = newMessage;
      }
      MessageBox.confirm(message, "系统提示", {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        if (props.serviceModule === "INSTALL") {
          handleUpdataInstall();
        } else {
          handleUpdata();
        }
      });
    };
    const handleUpdataInstall = () => {
      emit("submitForm", {
        remark: form.value.msgContent,
        serviceType: form.value.serviceType,
        scCode: form.value.supplierItem.supplierCode,
        groupJudgeInWarranty: form.value.groupJudgeInWarranty
      });
    };
    const handleUpdata = () => {
      loading.value = true;
      let params = JSON.parse(JSON.stringify(form.value));
      params.scCode = form.value.supplierItem.supplierCode;
      delete params.supplierItem;
      params.upgradeWay = "INNER";
      params.orderId = props.orderId;
      consumerSalesService.supplierUpgrade(params).then(res => {
        loading.value = false;
        if (res.status === 200 && res.data.status) {
          Message.success("操作成功");
          setTimeout(() => {
            props.serveDetalisGetData();
            props.processingRecordGetData();
            loading.value = false;
            cloeseDialog();
          }, 2000);
        } else {
          MessageBox.confirm(
            `外部服务商返回：${res.data.message}`,
            "系统提示",
            {
              confirmButtonText: "确定",
              cancelButtonText: "取消",
              type: "warning"
            }
          );
        }
      });
    };
    const jumpView = () => {
      routeToWithIframe({
        name: "businessConfig",
        query: { key: "fwsfwqy" }
      });
    };
    const productZnmtDetail = row => {
      return new Promise(resolve => {
        consumerSalesService
          .productZnmtDetail({ productModel: props.productModel })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              form.value.scCode = res.data.data.supplierCode;
              form.value.supplierItem.supplierCode = res.data.data.supplierCode;
              let selectedItem = supplierRegion.value.find(
                list => list.supplierCode === form.value.scCode
              );
              if (selectedItem) {
                form.value.supplierItem.supplierName =
                  selectedItem.supplierName;
              }
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const selected = list => {
      form.value.supplierItem.supplierCode = list.supplierCode;
      form.value.supplierItem.supplierName = list.supplierName;
      getServiceTypeList(
        Object.assign({}, props.detailData, form.value),
        props.serviceModule
      );
    };
    const getK3Data = row => {
      form.value.groupConfirmK3Account = row.orgK3Code;
      form.value.groupConfirmK3AccountName = row.orgK3Name;
      form.value.orgId = row.orgId;
      form.value.orgNo = row.orgNo;
      form.value.orgName = row.orgName;
      form.value.orgShortName = row.orgSimpleName;
      form.value.belongMarketClassify = row.orgBelongMarketClassify;
      form.value.belongMarketClassifyName = row.orgBelongMarketClassifyName;
    };
    const openFaultSearch = () => {
      window.open(
        `${
          window.location.origin
        }/consumerSalesService/faultSearch?productModel=${
          props.detailData.productName
        }&serviceType=${form.value.serviceType || "MAINTENANCE_SERVICE"}`
      );
    };
    const checkRepeatNum = () => {
      if (props.serviceModule === "INSTALL") {
        return;
      }
      loading.value = true;
      consumerSalesService
        .toCheckRepeatNum({
          productModel: props.productModel,
          customerMobile: props.detailData.customerMobile
        })
        .then(res => {
          console.log(res);
          if (res.status === 200 && res.data.status) {
            repeatNum.value = res.data.data;
            if (repeatNum.value > 1) {
              Message.warning(
                "当前手机号、报修产品 在系统有多张单，请核查，避免重复派单！"
              );
            }
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const addMsgContent = data => {
      let contentArr = [];
      if (
        form.value.msgContent !== null &&
        form.value.msgContent.trim() !== ""
      ) {
        contentArr = [form.value.msgContent];
      }
      contentArr.push(data);
      form.value.msgContent = contentArr.join("，");
    };
    onMounted(val => {});
    return {
      cloeseDialog,
      form,
      upgradeChannel,
      applySupportGroupForm,
      rules,
      visiable,
      loading,
      jumpView,
      supplierRegion,
      props,
      productZnmtDetail,
      selected,
      getK3Data,
      accountDialog,
      handleUpdata,
      openFaultSearch,
      serviceTypeList,
      msgContentList,
      addMsgContent
    };
  }
});
</script>

<style lang="scss" scoped>
.supplierSection {
  border: 1px solid #eee;
  padding: 15px;
}
.supplier {
  display: block;
  margin: 0;
  padding: 10px 0;
  border-bottom: 1px solid #eee;
}
.activeSupplier {
  color: #f08519;
}
.jumpView {
  color: #027db4;
  cursor: pointer;
}
.tipscolor {
  font-size: 12px;
  color: #909399;
}
.supplierTopSection {
  margin-bottom: 15px;
}
.item span {
  min-width: 70px;
  display: inline-block;
  margin-right: 20px;
}
.costTips {
  color: red;
  font-size: 12px;
  line-height: 20px;
  display: block;
}
::v-deep {
  .el-dialog__body {
    max-height: 60vh;
    overflow-x: hidden;
    overflow-y: scroll;
  }
}
.commonExpression {
  cursor: pointer;
}
</style>
