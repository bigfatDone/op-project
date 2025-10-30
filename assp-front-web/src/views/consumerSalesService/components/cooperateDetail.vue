<template>
  <div
    class="cooperateDetail"
    name="online-form"
    v-form
    :style="tabPage ? {} : { height: `${pageHeight}px`, overflow: 'auto' }"
  >
    <div class="topBtns">
      <el-button v-if="toView" style="margin-right: 10px;" @click="back">返回</el-button>
      <el-popover
        placement="bottom"
        width="400"
        trigger="click">
        <processingRecord
          v-if="recordProcessingRecordList.length > 0"
          ref="processingRecord"
          :list="recordProcessingRecordList"
        ></processingRecord>
        <div v-else class="noRecord">暂无修改记录</div>
        <el-button slot="reference">查看修改记录<i class="el-icon-arrow-down el-icon--right"></i></el-button>
      </el-popover>
    </div> 
    <div v-if="businessNo" style="flex: 1; overflow: auto;">
      <el-form
        label-width="150px"
        style="padding-bottom: 50px;"
        data-vv-scope="custom-form"
        v-if="data.orderAssignmentRecord"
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
              <span class="collapsetitle">{{ colItem.title }}</span>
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
                  :label-width="_.labeWidth || labeWidth"
                  v-if="
                    _.objKey
                      ? permission[_.objKey][_.valKey] !== 'n'
                      : permission[_.valKey] !== 'n'
                  "
                >
                  <template slot="label">
                    <el-tooltip placement="top" v-if="_.tooltip">
                      <div slot="content">
                        <div v-html="_.tooltip"></div>
                      </div>
                      <i class="el-icon-question" />
                    </el-tooltip>
                    <span style="color:#100A0A;">{{ _.label }}</span>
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
                    v-else-if="_.type === 'objKeySelect'"
                    v-model="data[_.objKey][_.valKey]"
                    :model-name="`data.${_.objKey}.${_.valKey}}`"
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
                    :permission="permission[_.objKey][_.valKey]"
                    :selectlist="_.options"
                    style="width:94%"
                  >
                    <span slot="labeldesc">{{ _.label }}</span>
                  </eip-select>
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
                    :selectlist="_.options"
                    style="width:94%"
                  >
                    <span slot="labeldesc">{{ _.label }}</span>
                  </eip-select>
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
                      style="margin-top: 10px; max-width: 70vw; width: max-content;"
                      :header-cell-style="{ 'background-color': '#f5f7fa' }"
                    >
                      <el-table-column align="center" type="index" width="50" />
                      <el-table-column
                        prop="productModel"
                        align="center"
                        label="产品型号"
                        width="200"
                      >
                      </el-table-column>
                      <el-table-column
                        prop="productName"
                        align="center"
                        label="产品名称"
                        width="200"
                      >
                      </el-table-column>
                      <el-table-column
                        prop="productQty"
                        align="center"
                        label="数量"
                        width="200"
                      >
                        <template slot-scope="scope">
                          <el-input-number
                            v-if="toAdminEdit"
                            v-model="scope.row.productQty"
                            :min="1"
                            :controls="false"
                            size="small"
                            :precision="0"
                            @input="handleQtyInput($event, scope.$index)"
                          >
                          </el-input-number>
                          <span v-else>
                            {{ scope.row.productQty }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="costResponsibilityUser"
                        align="center"
                        label="费用责任方(人为判定)"
                        width="150"
                      >
                        <template slot-scope="scope">
                          <el-select
                            v-if="toEdit"
                            v-model="scope.row.costResponsibilityUser"
                            placeholder="请选择"
                            size="small"
                          >
                            <el-option
                              v-for="item in costResponsibilityOptions"
                              :key="item.value"
                              :label="item.label"
                              :value="item.value">
                            </el-option>
                          </el-select>
                          <span v-else>
                            {{ filterCostResponsibilityUser(scope.row.costResponsibilityUser)}}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        align="center"
                        label="操作"
                        width="150"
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
                    <el-table
                      :data="data[_.snValKey]"
                      stripe
                      border
                      style="margin-top: 10px; max-width: 70vw; width: max-content;"
                      :header-cell-style="{ 'background-color': '#f5f7fa' }"
                    >
                      <el-table-column align="center" type="index" width="50" />
                      <el-table-column
                        prop="productModel"
                        align="center"
                        label="产品型号"
                        width="200"
                      >
                        <template slot-scope="scope">
                          <el-input
                            v-if="toAdminEdit"
                            v-model="scope.row.productModel"
                            size="small"
                          ></el-input>
                          <span v-else>
                            {{ scope.row.productModel }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="productName"
                        align="center"
                        label="产品名称"
                        width="200"
                      >
                        <template slot-scope="scope">
                          <el-input
                            v-if="toAdminEdit"
                            v-model="scope.row.productName"
                            size="small"
                          ></el-input>
                          <span v-else>
                            {{ scope.row.productName }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="prodK3Code"
                        align="center"
                        label="产品编码"
                        width="200"
                      >
                        <template slot-scope="scope">
                          <el-input
                            v-if="toAdminEdit"
                            v-model="scope.row.prodK3Code"
                            size="small"
                          ></el-input>
                          <span v-else>
                            {{ scope.row.prodK3Code }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="costResponsibilitySys"
                        align="center"
                        label="费用责任方(系统判定)"
                        width="200"
                      >
                        <template slot-scope="scope">
                          <el-select
                            v-if="toAdminEdit"
                            v-model="scope.row.costResponsibilitySys"
                            placeholder="请选择"
                            size="small"
                          >
                            <el-option
                              v-for="item in sysCostResponsibilityOptions"
                              :key="item.value"
                              :label="item.label"
                              :value="item.value">
                            </el-option>
                          </el-select>
                          <span v-else>
                            {{ filterCostResponsibilityUser(scope.row.costResponsibilitySys) }}
                          </span>
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="productCodeSn"
                        align="center"
                        label="SN码(服务商返回)"
                        width="200"
                      >
                        <template slot-scope="scope">
                          <span>
                            {{ scope.row.productCodeSn }}
                          </span>
                          <!-- <el-input
                            v-else
                            v-model="scope.row.productCodeSn"
                            size="small"
                          ></el-input> -->
                        </template>
                      </el-table-column>
                      <el-table-column
                        align="center"
                        label="操作"
                        width="200"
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
                    <op-attachment
                      v-model="data[_.valKey]"
                      :model-name="`data.${_.valKey}}`"
                      :permission="permission[_.valKey]"
                      template-url=""
                      propConf='[{"name":"prop1"},{"name":"prop2"},{"name":"prop3"},{"name":"prop4"},{"name":"prop5"},{"name":"prop6"}]'
                      :accept="_.accept"
                      fileUploadType='["camera","video","pickImg","pickVideo"]'
                      :limit="_.limit"
                      :multiple="true"
                      business-type="ASSP"
                      fu-file-catelog="subsidy"
                      :file-max-size="_.size"
                      :size="_.size"
                    >
                      <span slot="labeldesc">{{ _.label }}</span>
                    </op-attachment>
                    <span style="color: #999;">{{ _.placeholder }}</span>
                  </template>
                  <template v-else-if="_.type === 'opAttachment'">
                    <op-file-upload
                      accept="avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv,jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF"
                      v-model="data[_.valKey]"
                      size="mini"
                      business-type="Public"
                      sysPlatForm="ASSP"
                      businessType="Public"
                      :isUpload="false"
                      :isDelete="false"
                    ></op-file-upload>
                    <span
                      style="color: #999;font-size: 12px;"
                      v-if="data[_.valKey] && data[_.valKey].length > 0"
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
                  <template v-else-if="_.type === 'objKeyReadonly'">
                    {{
                      _.format
                        ? _.format(data[_.objKey][_.valKey])
                        : data[_.objKey][_.valKey]
                    }}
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
                  <template v-else-if="_.type === 'processRecords'">
                    <processingRecord
                      ref="processingRecord"
                      :list="orderProcessingRecordList"
                    ></processingRecord>
                  </template>
                  <template v-else-if="_.type === 'routeJump'">
                    <el-link type="primary" @click="handleFormAttr(_)">{{
                      data[_.objKey][_.valKey]
                    }}</el-link>
                  </template>
                  <span v-else-if="_.type === 'text'">{{ _.value }}</span>
                  <eip-input
                    v-else-if="_.type === 'objKey'"
                    v-model="data[_.objKey][_.valKey]"
                    :model-name="`data.${_.objKey}.${_.valKey}`"
                    :model-expression="`data.${_.objKey}.${_.valKey}`"
                    :placeholder="`请输入${_.label}`"
                    :permission="permission[_.objKey][_.valKey]"
                    :atter="`data.${_.objKey}.${_.valKey}`"
                    :style="_.style || 'width:100%'"
                    :validate="_.validate || ''"
                    :configAttributes="{}"
                    >
                    <span slot="labeldesc">{{ _.label }}</span>
                  </eip-input>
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
      <div class="fixed-bottom-buttons" v-if="toEdit || toAdminEdit">
        <el-button @click="back">返回</el-button>
        <el-button type="primary" @click="saveForm">保存</el-button>
      </div>
      <EipProductSelector
        :product="data.productData"
        :productionModelDialogVisible.sync="productionModelDialogVisible"
        :otherCategory="otherCategory"
        title="选择安装产品"
        @onConfirm="sendProductionModelInfo"
        @onCancel="productionModelDialogVisible = false"
      ></EipProductSelector>
    </div>
    <div v-else>暂无服务协同订单</div>
    <el-dialog
      title="系统提示"
      :visible.sync="submitDialogVisible"
      width="50%"
    >
      <el-form 
        :model="submitForm" 
        :rules="submitFormRules" 
        ref="submitFormRef" 
        label-width="150px" 
        label-position="top"
        style="padding-bottom: 50px;"
      >
        <el-form-item label="系统将记录修改记录，是否确认修改？" prop="content">
          <el-input 
            type="textarea" 
            v-model="submitForm.content" 
            :rows="4" 
            placeholder="请输入备注" 
            maxlength="200" 
            show-word-limit
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmitForm">确认修改</el-button>
          <el-button @click="submitDialogVisible = false">关闭</el-button>
        </el-form-item>
      </el-form>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, onMounted, inject, computed } from "@vue/composition-api";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import EipCollapse from "@/components/eipControl/EipCollapse.vue";
import EipInput from "@/components/eipControl/EipInput.vue";
import EipTextarea from "@/components/eipControl/EipTextarea.vue";
import EipDialog from "@/components/eipControl/EipDialog.vue";
import EipDate from "@/components/eipControl/EipDate.vue";
import EipSelect from "@/components/eipControl/EipSelect.vue";
import OpAttachment from "@/components/eipControl/EipAttachment.vue";
import EipProductSelector from "@/views/consumerSalesService/installService/components/EipProductSelector.vue";
import processingRecord from "@/views/consumerSalesService/components/processingRecord";
import formAttr from "@/views/consumerSalesService/hooks/cooperate/formAttr.js";
import workJump from "@/views/consumerSalesService/hooks/workJump";
import { getXTPageHeight } from "@/views/consumerSalesService/hooks/XTPageHeight";
const { pageHeight } = getXTPageHeight();
import {
  serviceRes,
  otherMsg,
  readonly,
  getCateValue,
  getCateKey
} from "@/views/consumerSalesService/hooks/cooperate/selectorAttr.js";
import { Message, MessageBox, Notification } from "element-ui";
import utils from "@/utils.js";
import UC from "@/api/uc";
import CurrentUser from "@/currentUser.js";
import consumerSalesService from "@/api/consumerSalesService";
import { useLinkToIframe } from "@/hooks/useLinkToIframe";
export default defineComponent({
  components: {
    EipCollapse,
    EipInput,
    EipTextarea,
    EipDialog,
    EipDate,
    EipSelect,
    OpAttachment,
    EipProductSelector,
    processingRecord
  },
  props: {
    detailPage: {
      type: Boolean,
      default: false
    },
    businessNo: {
      type: String,
      default: ""
    },
    tabPage: {
      type: Boolean,
      default: true
    }
  },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const { handleWorkJump } = workJump();
    const productionModelDialogVisible = ref(false);
    const openDefault = ref([
      "serviceRes",
      "customerProduct",
      "otherMsg",
      "process"
    ]);
    const data = ref({});
    const permission = ref({ readonly });
    const isGroup = ref(true);
    const submitDialogVisible = ref(false);
    const handleType = ref("");
    const bpmDialogVisible = ref(false);
    const loading = ref(false);
    const otherCategory = ref("WYBZP");
    const orderProcessingRecordList = ref([]);
    const recordProcessingRecordList = ref([]);
    const submitForm = ref({
      content: ""
    });
    const submitFormRules = ref({
      content: [
        { required: true, message: "请输入备注", trigger: "blur" }
      ]
    });
    const costResponsibilityOptions = ref([
      {
        value: "AW",
        label: "集团含安维"
      },
      {
        value: "FAW",
        label: "集团不含安维"
      },
      {
        value: "JWX",
        label: "仅集团维修"
      }, 
    ]);
    const sysCostResponsibilityOptions = ref([
      {
        value: "AW",
        label: "集团含安维"
      },
      {
        value: "FAW",
        label: "集团不含安维"
      },
    ]);
    const filterCostResponsibilityUser = val => {
      const resObj = costResponsibilityOptions.value.find(item => item.value === val);
      if (resObj) {
        return resObj.label;
      } else {
        return val;
      }
    };
    const submitFormRef = ref(null);
    const toView = computed(() => {
      return route.name === "toCollaborativeOrderDetail";
    });
    const toEdit = computed(() => {
      return route.name === "collaborativeOrderEdit";
    });
    const toAdminEdit = computed(() => {
      return route.name === "collaborativeOrderAdminEdit";
    });
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );

    const getDetailFormatData = detail => {
      detail.preMaintenanceAttachment = detail.preMaintenanceAttachment.map(
        x => {
          return {
            url: x.ossKey,
            name: x.attachmentName || "维修前附件"
          };
        }
      );
      detail.completionAttachment = detail.completionAttachment.map(x => {
        return {
          url: x.ossKey,
          name: x.attachmentName || "完工附件"
        };
      });
      orderProcessingRecordList.value = detail.orderProcessingRecordList.map(
        x => {
          if (detail.orderAssignmentRecord.serviceProviderName == "安得") {
            let title = x.content,
              content = "";
            if (x.content.length > 4 && x.content.indexOf("派工") == 0) {
              title = "派工";
              content = x.content;
            }
            return {
              createDt: x.createDt,
              handler: x.handler,
              handlerType: "外部服务商",
              processTitle: title,
              processContent: content
            };
          }
          return {
            createDt: x.createDt,
            handler: x.handler,
            handlerType: "服务商",
            processTitle: x.title,
            processContent: x.content
          };
        }
      );
      detail.collaborativeOrder.address =
        detail.collaborativeOrder.regionName +
        detail.collaborativeOrder.address;
      if (!detail.orderSettlementDetail) detail.orderSettlementDetail = {};
      data.value = detail;
    };
    const getDataDetail = () => {
      loading.value = true;
      consumerSalesService
        .getCollaborativeOrderDetail({ no: props.businessNo })
        .then(res => {
          if (res.status === 200 && res.data) {
            getDetailFormatData(res.data.data);
          }
        })
        .finally(() => (loading.value = false));
    };
    const getProcessingRecordList = () => {
      consumerSalesService.getCollaborativeOrderProcessingRecordList({
        businessId: props.businessNo
      }).then(res => {
        if (res.data.status) {
          recordProcessingRecordList.value = res.data.data.records.map(item => ({
            createDt: item.createDt,
            handler: item.handler,
            processTitle: item.title,
            processContent: item.content
          }));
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
      permission.value = readonly;
      if (!isGroup.value) {
        permission.value.orderAssignmentRecord.serviceProviderName = "n";
        permission.value.orderSettlementDetail.settlementAmount = "n";
        permission.value.orderSettlementDetail.adjustmentAmount = "n";
        permission.value.orderSettlementDetail.settlementOrderNo = "n";
        permission.value.orderAssignmentRecord.processFollowDesc = "n";
      }
      if (props.businessNo) {
        getDataDetail();
        getProcessingRecordList();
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
      productionModelDialogVisible.value = true;
    };
    const back = () => {
      router.back();
    };

    const deleProduct = (index, key) => {
      data.value[key].splice(index, 1);
    };
    const handleFormAttr = _ => {
      if (typeof handleFn[_["handleFn"]] === "function") {
        handleFn[_["handleFn"]]();
      } else {
        Message.warning("方法名不存在");
      }
    };
    const handleFn = {
      toSales() {
        handleWorkJump(
          data.value.collaborativeOrder.businessOrderNo,
          data.value.collaborativeOrder.businessOrderType
        );
      },
      toCount() {
        routeToWithIframe({
          name: "accountSearch",
          query: {
            sqkkId: "SQKK20240918000001"
          }
        });
      }
    };
    const saveForm = () => {
      let isValidate = true;
      if (toEdit.value) {
        for (let i = 0; i < data.value.orderProductDetailList.length; i++) {
          if (!data.value.orderProductDetailList[i].costResponsibilityUser) {
            isValidate = false;
            break;
          }
        }
        if (!isValidate) {
          Message.warning("请选择费用责任方(人为判定)");
          return;
        }
      } else {
        for (let i = 0; i < data.value.orderProductDetailList.length; i++) {
          if (!data.value.orderProductDetailList[i].productQty) {
            isValidate = false;
            break;
          }
        }
        const keyList = ["productModel", "productName", "prodK3Code", "costResponsibilitySys"];
        for (let i = 0; i < data.value.orderProductSnList.length; i++) {
          for (let j = 0; j < keyList.length; j++) {
            if (!data.value.orderProductSnList[i][keyList[j]]) {
              isValidate = false;
              break;
            }
          }
        }
        if (!isValidate) {
          Message.warning("产品字段不能为空");
          return;
        }
      }
      submitDialogVisible.value = true;
    };
    const handleSubmitForm = () => {
      submitFormRef.value.validate(valid => {
        if (valid) {
          let title = "编辑协同单";
          
          let updateCmdList = data.value.orderProductDetailList.map(item => ({
            collaborativeOrderId: data.value.collaborativeOrder.id,
            id: item.id,
            costResponsibilityUser: item.costResponsibilityUser
          }));
          let updateCmdListSn = []
          if (toAdminEdit.value) {
            title = "超管编辑协同单";
            updateCmdList = data.value.orderProductDetailList.map(item => ({
              collaborativeOrderId: data.value.collaborativeOrder.id,
              id: item.id,
              productQty: item.productQty
            }));
            updateCmdListSn = data.value.orderProductSnList.map(item => ({
              id: item.id,
              productModel: item.productModel,
              productName: item.productName,
              prodK3Code: item.prodK3Code,
              costResponsibilitySys: item.costResponsibilitySys,
            }));
          }

          const recordPromise = consumerSalesService.createCollaborativeOrderProcessingRecord({
            title: title,
            content: submitForm.value.content,
            businessId: data.value.collaborativeOrder.no,
            handler: CurrentUser.currentUser().fullname,
            handlerId: CurrentUser.currentUser().userId
          });

          const productPromise = consumerSalesService.batchModifyCollaborativeOrderProduct({
            updateCmdList: updateCmdList
          });

          let promises = [recordPromise, productPromise];
          
          if (toAdminEdit.value) {
            const productSnPromise = consumerSalesService.batchModifyCollaborativeOrderProductSn({
              updateCmdList: updateCmdListSn
            });
            promises.push(productSnPromise);
          }

          Promise.all(promises)
            .then((results) => {
              if (toAdminEdit.value) {
                const [recordRes, productRes, productSnRes] = results;
                console.log("recordRes", recordRes);
                console.log("productRes", productRes);
                console.log("productSnRes", productSnRes);
              } else {
                const [recordRes, productRes] = results;
                console.log("recordRes", recordRes);
                console.log("productRes", productRes);
              }
              Message.success('保存成功');
              submitDialogVisible.value = false;
              router.push(
                {
                  name: "toCollaborativeOrderDetail",
                  query: {
                    no: data.value.collaborativeOrder.no
                  }
                },
                { path: "/consumerSalesService/toCollaborativeOrderDetail", title: "协同单详情"}
              );
            })
            .catch(error => {
              Message.error('保存失败');
            });
        } else {
          return false;
        }
      });
    };
    const handleQtyInput = (value, index) => {
      // 确保输入的是正整数
      if (value < 1) {
        data.value.orderProductDetailList[index].productQty = 1;
      } else {
        data.value.orderProductDetailList[index].productQty = Math.floor(value);
      }
    };

    return {
      pageHeight,
      route,
      loading,
      openDefault,
      data,
      formAttr,
      permission,
      labeWidth: "150px",
      itemStyle: "width: 100%;",
      getRegionData,
      productionModelDialogVisible,
      sendProductionModelInfo,
      openProductionModelDialog,
      back,
      submitDialogVisible,
      bpmDialogVisible,
      handleType,
      deleProduct,
      otherCategory,
      handleFormAttr,
      orderProcessingRecordList,
      recordProcessingRecordList,
      toView,
      toEdit,
      toAdminEdit,
      saveForm,
      handleSubmitForm,
      submitForm,
      submitFormRules,
      submitFormRef,
      costResponsibilityOptions,
      sysCostResponsibilityOptions,
      filterCostResponsibilityUser,
      handleQtyInput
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
  color: #999;
}
::v-deep {
  .el-date-editor.el-input,
  .el-date-editor.el-input__inner {
    width: 100% !important;
  }
}
.fixed-bottom-buttons {
  position: fixed;
  bottom: 0;
  left: 200px;
  right: 0;
  padding: 30px 20px;
  background-color: #fff;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  text-align: center;
  /* 兼容性处理 */
  -webkit-box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
  -moz-box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.1);
}
.cooperateDetail {
  padding-top: 0;
  display: flex;
  flex-direction: column;
  height: calc(100vh - 200px);
}
.topBtns {
  padding: 10px 20px;
  background-color: #fff;
  text-align: right;
  box-shadow: 0 2px 8px rgba(0,0,0,0.03);
}
.noRecord {
  padding: 10px 20px;
  color: #999;
  text-align: center;
}
</style>
