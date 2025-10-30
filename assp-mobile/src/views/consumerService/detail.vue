<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">{{ title }}</span>
      </HeaderBar>
    </van-sticky>
    <van-collapse v-model="activeNames">
      <van-collapse-item title="基本信息:" name="1">
        <van-cell
          title="定制品or标准品"
          :value="
            ['1', 1].includes(detail.customProduct)
              ? '定制品售后'
              : '标准品售后'
          "
        />
        <van-cell title="服务单号" :value="detail.serviceOrderNo" />
        <van-field
          label="合同号"
          v-model="detail.contractNo"
          input-align="right"
          border
          v-if="isEdit"
        />
        <van-cell title="合同号" :value="detail.contractNo" v-else />
        <van-cell title="售服单号" :value="detail.orderNo" />
        <van-field
          label="客户姓名"
          v-model="detail.customerName"
          input-align="right"
          border
          v-if="isEdit"
        />
        <van-cell title="客户姓名" :value="detail.customerName" v-else />
        <van-cell title="客户电话" :value="detail.customerMobile" />
        <van-field
          v-if="isEdit"
          label="其他联系电话"
          v-model="detail.customerStandbyMobile"
          input-align="right"
          border
        />
        <van-cell
          title="其他联系电话"
          :value="detail.customerStandbyMobile"
          v-else
        />
        <van-cell title="期望联系时间">
          <template #extra>
            <contact-dt-popup
              :startTime.sync="detail.acceptContactDtStart"
              :endTime.sync="detail.acceptContactDtEnd"
              :is-edit="isEdit"
            />
          </template>
        </van-cell>
        <van-cell title="所属区域" v-if="detail" :is-link="isEdit">
          <template #default>
            <op-region-select
              v-if="isEdit && detail.customerRegion"
              v-model="detail.customerRegion"
              clearable
            />
            <span style="color: #333333;" v-else>{{
              detail.customerRegionText
            }}</span>
          </template>
        </van-cell>
        <van-field
          label="详细地址"
          v-model="detail.customerAddress"
          v-if="isEdit"
        />
        <van-cell title="详细地址" :value="detail.customerAddress" v-else />
        <van-cell
          title="服务问题标签:"
          v-if="
            detail && detail.orderType && detail.orderType.includes('服务类')
          "
        >
          <template #label>
            <label-list v-model="detail.label" v-if="isEdit" />
            <div style="display: flex; gap: 8px;flex-wrap: wrap;" v-else>
              <template v-if="detail.label">
                <van-tag
                  type="primary"
                  style="padding: 3px 10px;"
                  v-for="(item, index) in detail.label.split('|')"
                  :key="index"
                  color="#ff771c"
                  round
                  >{{ item }}</van-tag
                >
              </template>
            </div>
          </template>
        </van-cell>

        <!--        <van-cell title="商场问题描述:">-->
        <!--          <template #label>-->
        <!--            <div class="description">-->
        <!--              {{ detail.marketDescription || "无" }}-->
        <!--            </div>-->
        <!--          </template>-->
        <!--        </van-cell>-->
      </van-collapse-item>
      <van-collapse-item title="反馈信息" name="2">
        <van-cell title="标题" :value="detail.orderTitle" />
        <van-cell
          title="售服单状态"
          :value="detail.orderStatus | orderStatus"
        />
        <van-cell title="反馈类型:">
          <order-type v-model="detail.orderType" v-if="isEdit" />
          <template v-else-if="detail.orderType">
            <van-tag
              type="primary"
              v-for="(tag, _tagIndex) in detail.orderType.split('|')"
              :key="_tagIndex"
              color="#ff771c"
              style="margin-left: 10px;"
              size="large"
              >{{ tag }}</van-tag
            >
          </template>
        </van-cell>
        <van-cell title="产品分类" :value="detail.categoryName" />
        <van-cell
          v-if="detail.otherCategory"
          title="其他品类"
          :value="detail.otherCategory | otherCategoryText"
        />
        <van-cell
          title="购买类型-产品分类:"
          @click="showGoodsCategoryPopup(detail.goodsCategory)"
          :is-link="isEdit"
        >
          <span style="color: #333333;">{{
            detail.goodsCategory | setCategoryToString
          }}</span>
        </van-cell>
        <template v-if="detail.otherCategory">
          <van-cell
            title="产品型号"
            :value="detail.productModel"
            :is-link="isEdit"
            @click="showProductModelPopup()"
          >
            <span style="color: #333333;">{{ detail.productModel }}</span>
          </van-cell>
          <van-cell
            title="追溯码"
            :value="detail.serialNumber"
            v-if="detail.otherCategory === ZNMT"
          />
          <van-cell
            title="拍照喷码区上传:"
            v-if="detail.otherCategory === ZNMT"
          >
            <template #label>
              <div class="img-list">
                <van-image
                  v-for="img in detail.qrCodeImages"
                  :key="img.id"
                  width="75"
                  height="75"
                  radius="3"
                  fit="scale-down"
                  @click="onImagePreview(detail.images.map(_ => _.url))"
                  :src="img.url"
                />
              </div>
            </template>
          </van-cell>
        </template>
        <van-cell
          title="服务问题标签:"
          v-if="
            detail && detail.orderType && detail.orderType.includes('服务类')
          "
        >
          <template #label>
            <label-list v-model="detail.label" v-if="isEdit" />
            <div style="display: flex; gap: 8px;flex-wrap: wrap;" v-else>
              <template v-if="detail.label">
                <van-tag
                  type="primary"
                  style="padding: 3px 10px;"
                  v-for="(item, index) in detail.label.split('|')"
                  :key="index"
                  color="#ff771c"
                  round
                  >{{ item }}</van-tag
                >
              </template>
            </div>
          </template>
        </van-cell>
        <van-cell title="问题描述:">
          <template #label>
            <div class="description">
              {{ detail.description || "无" }}
            </div>
          </template>
        </van-cell>
        <van-cell title="问题描述录音文件:">
          <template #label>
            <Radio :radios="detail.audios" />
          </template>
        </van-cell>
        <van-cell title="照片上传:">
          <template #label>
            <div class="img-list">
              <van-image
                v-for="img in detail.images"
                :key="img.id"
                width="75"
                height="75"
                radius="3"
                fit="scale-down"
                @click="onImagePreview(detail.images.map(_ => _.url))"
                :src="img.url"
              />
            </div>
          </template>
        </van-cell>
        <van-cell title="视频附件">
          <template #label>
            <div class="img-list">
              <van-image
                v-for="(video, videoIndex) in detail.videos"
                :key="videoIndex"
                width="75"
                height="75"
                radius="3"
                fit="scale-down"
                @click="onVideoPreview(video)"
                :src="video.url"
              />
            </div>
          </template>
        </van-cell>
      </van-collapse-item>
      <van-collapse-item title="消费者补充内容" name="3">
        <order-append-content-list
          :append-content-list="detail.orderAppendContentList"
          @on-preview-view="onVideoPreview"
        />
      </van-collapse-item>
      <van-collapse-item title="商场判定问题" name="4">
        <van-cell title="商场名称:">
          <template>
            <div v-if="isEdit">
              <market-select
                :data="{ name: detail.orgName, orgId: detail.orgId }"
                @change="setMarket"
              />
            </div>
            <div v-else>
              {{ detail.orgName }}
            </div>
          </template>
        </van-cell>
        <van-cell title="商场组织编码:">
          <template>
            <div>
              {{ detail.orgNo }}
            </div>
          </template>
        </van-cell>
        <van-cell title="大渠道:" v-if="detail.otherCategory === 'CDBH'">
          <template v-if="isEdit">
            <div v-if="isEdit">
              <van-radio-group
                v-model="detail.bigChannel"
                @change="setFormClassify"
                checked-color="#f08519"
                direction="horizontal"
              >
                <van-radio
                  :key="item.bigChannelCode"
                  style="margin-bottom: 5px"
                  v-for="item in bigChannelList"
                  :name="item.bigChannelCode"
                  >{{ item.bigChannelName }}</van-radio
                >
              </van-radio-group>
            </div>
            <div v-else>{{ detail.bigChannel }}</div>
          </template>
        </van-cell>
        <van-cell title="中渠道:" v-if="detail.otherCategory === 'CDBH'">
          <template v-if="isEdit">
            <div v-if="isEdit">
              <van-radio-group
                v-model="detail.midChannel"
                @change="setFormClassify"
                checked-color="#f08519"
                direction="horizontal"
              >
                <van-radio
                  :key="item.middleChannelCode"
                  style="margin-bottom: 5px"
                  v-for="item in middleChannelList"
                  :name="item.middleChannelCode"
                  >{{ item.middleChannelName }}</van-radio
                >
              </van-radio-group>
            </div>
            <div v-else>{{ detail.midChannel }}</div>
          </template>
        </van-cell>
        <van-cell title="创建时间:">
          <template>
            {{ detail.createDt | dateformat }}
          </template>
        </van-cell>
        <van-cell title="应回复时间:">
          <template>
            {{ detail.timeoutReplyDt | dateformat }}
          </template>
        </van-cell>
        <van-cell title="应解决时间:">
          <template>
            {{ detail.timeoutResolutionDt | dateformat }}
          </template>
        </van-cell>
        <van-cell title="问题类型:" class="question_type">
          <question-type-selector
            v-model="detail.questionType"
            :is-edit="isEdit"
          />
        </van-cell>
        <van-cell title="商场判定问题:">
          <template #label>
            <div class="description">
              <market-description-selector
                v-model="detail.marketDescription"
                :is-edit="isEdit"
              />
            </div>
          </template>
        </van-cell>
        <!--        <AttachmentList-->
        <!--          :attachment-list="detail.orderAttachmentList"-->
        <!--          @on-preview-view="onVideoPreview"-->
        <!--          v-if="detail"-->
        <!--        />-->
        <van-cell title="商场补充附件:">
          <template v-if="detail" #label>
            <market-agent-file-list
              v-model="detail.orderAttachmentList"
              :is-edit="isEdit"
            />
          </template>
        </van-cell>
        <van-cell :required="detail.hasLeaveOrder" title="已下遗留单:">
          <el-select v-model="detail.hasLeaveOrder" v-if="isEdit">
            <el-option :value="true" label="是" />
            <el-option :value="false" label="否" />
          </el-select>
          <span v-else>{{ detail.hasLeaveOrder ? "是" : "否" }}</span>
        </van-cell>
        <van-cell title="是否过保:" v-if="detail.otherCategory">
          <el-select v-model="detail.inWarranty" v-if="isEdit">
            <el-option :value="true" label="保内" />
            <el-option :value="false" label="保外" />
          </el-select>
          <span v-else>{{ detail.inWarranty ? "保内" : "保外" }}</span>
        </van-cell>
        <van-cell
          v-if="detail.otherCategory"
          title="k3账户"
          :value="detail.k3AccountName"
        />
        <van-cell
          v-if="detail.otherCategory"
          title="k3编码"
          :value="detail.k3Account"
        />
        <van-cell title="最终解决方案描述:">
          <template #label>
            <div
              class="description"
              style="background-color: #f5f5f5;padding: 10px 5px;"
            >
              {{ detail.processDescription || "无" }}
            </div>
          </template>
        </van-cell>
        <van-cell
          title="服务类型"
          :value="detail.serviceType | serviceTypeText"
        />
      </van-collapse-item>
      <van-collapse-item title="集团判定信息:" name="groupInfo">
        <van-cell
          v-if="detail.otherCategory"
          title="集团判定是否过保"
          :value="detail.groupJudgeInWarranty ? '保内' : '保外'"
        />
        <van-cell
          v-if="detail.otherCategory"
          title="维修费用(元)"
          :value="detail.maintenanceCost"
        />
        <van-cell
          v-if="detail.otherCategory"
          title="涉及配件费用(元)"
          :value="detail.accessoriesCost"
        />
        <van-cell v-if="detail.otherCategory">
          <template
            ><span class="redTips"
              >①以上金额相加若为0，则系统不触发扣经销商款；②若为正数，则扣经销商款；③若为负数，系统不做支付，需您另外走财务单支付。</span
            ></template
          >
        </van-cell>
        <van-cell
          title="集团确认扣款k3账户"
          :value="detail.groupConfirmK3AccountName"
        />
        <van-cell
          title="集团确认扣款k3编码"
          :value="detail.groupConfirmK3Account"
        />
      </van-collapse-item>
      <van-collapse-item
        v-if="detail.otherCategory"
        title="外部服务商信息:"
        name="6"
      >
        <van-cell
          title="服务商工单创建时间"
          :value="detail.scOrderCreateDt | dateformat"
        />
        <van-cell title="外部服务商单号" :value="detail.supplierOrderNo" />
        <van-cell
          title="转派服务商状态"
          :value="detail.supplierTransferStatus | supplierTransferStatusText"
        />
        <van-cell
          title="服务商处理状态"
          :value="detail.supplierProcessStatus"
        />
        <van-cell
          title="服务商完工时间"
          :value="detail.supplierOrderCompletedDt | dateformat"
        />
        <van-cell title="完工图">
          <template #label>
            <div class="img-list">
              <van-image
                v-for="img in detail.supplierCompletedDtDrawings"
                :key="img.id"
                width="75"
                height="75"
                radius="3"
                fit="scale-down"
                @click="
                  onImagePreview(
                    detail.supplierCompletedDtDrawings.map(_ => _.url)
                  )
                "
                :src="img.url"
              />
            </div>
          </template>
        </van-cell>
        <van-cell title="服务商处理记录" :value="detail.scProcessRecord" />
      </van-collapse-item>
      <van-collapse-item title="服务单信息:" name="5">
        <template v-if="detail && detail.serviceOrderDetail">
          <van-cell title="服务单号:" :value="detail.serviceOrderDetail.no" />
          <van-cell title="客户姓名:" :value="detail.customerName" />
          <van-cell
            title="客户电话:"
            :value="detail.serviceOrderDetail.customerTel"
          />
          <van-cell title="合同交期:">
            <template>
              {{ detail.serviceOrderDetail.contractDeliverDt | dateformat }}
            </template>
          </van-cell>
          <van-cell title="服务号:" :value="detail.serviceNo" />
          <van-cell
            title="待收款金额(元):"
            :value="detail.serviceOrderDetail.contractPayingAmount"
          />
          <van-cell title="品牌:" :value="detail.brandName" />
          <van-cell title="品类:" :value="detail.categoryName" />
          <van-cell
            title="合同编号:"
            :value="detail.serviceOrderDetail.contractNo"
          />
          <van-cell title="合同签订时间:">
            <template>
              {{ detail.serviceOrderDetail.contractSignDt | dateformat }}
            </template>
          </van-cell>
          <van-cell
            title="所属营销线:"
            :value="detail.serviceOrderDetail.belongMarketClassifyName"
          />
          <van-cell
            title="是否补单:"
            :value="detail.serviceOrderDetail.append ? '是' : '否'"
          />
          <van-cell
            title="主合同号:"
            :value="detail.serviceOrderDetail.mainContractNo"
          />
          <van-cell
            title="合同子品类:"
            :value="detail.serviceOrderDetail.contractCategoryName"
          />
          <van-cell
            title="合同类型:"
            :value="detail.serviceOrderDetail.orderTypeName"
          />
          <van-cell
            title="商场编号:"
            :value="detail.serviceOrderDetail.orgNo"
          />
          <van-cell title="商场名称:" :value="detail.orgName" />
          <van-cell
            title="所属部门:"
            :value="detail.serviceOrderDetail.belongDepartmentName"
          />
          <van-cell
            title="所属经销部:"
            :value="detail.serviceOrderDetail.belongClassifySalesName"
          />
          <van-cell
            title="所属线别:"
            :value="detail.serviceOrderDetail.belongClassifyName"
          />
          <van-cell
            title="商场售后负责人:"
            :value="detail.serviceOrderDetail.orgAfterSalesName"
          />
          <van-cell
            title="商场售后电话:"
            :value="detail.serviceOrderDetail.orgAfterSalesMobile"
          />
          <van-cell
            title="实体门店名称:"
            :value="detail.serviceOrderDetail.physicalShopName"
          />
          <van-cell
            title="实体门店编码:"
            :value="detail.serviceOrderDetail.physicalShopNo"
          />
          <van-cell
            title="虚拟门店名称:"
            :value="detail.serviceOrderDetail.shopName"
          />
          <van-cell
            title="虚拟门店编码:"
            :value="detail.serviceOrderDetail.shopNo"
          />
        </template>
      </van-collapse-item>
      <van-collapse-item
        title="处理记录"
        name="7"
        style="padding-bottom: 56px;"
      >
        <van-steps direction="vertical" :active="0">
          <van-step
            v-for="(item, itemIndex) in orderProcessRecord"
            :key="itemIndex"
          >
            <div class="step-time">{{ item.createDt | dateformat }}</div>
            <div class="step-title">
              <span class="step-title__label"
                >{{ item.handler }}[{{ item.handlerType }}]</span
              >
              <span class="step-title__value">{{ item.processTitle }}</span>
            </div>
            <div class="step-desc">{{ item.processContent }}</div>
          </van-step>
        </van-steps>
      </van-collapse-item>
    </van-collapse>
    <van-popup
      v-model="showVideo"
      position="bottom"
      :style="{ height: '100%' }"
      closeable
    >
      <video :src="currentVideo && currentVideo.src" controls></video>
    </van-popup>
    <goods-category-popup ref="goodsCategory" v-model="detail.goodsCategory" />
    <ProductModelList
      ref="productModelList"
      @updataProductModel="updataProductModel"
    ></ProductModelList>
  </div>
</template>

<script>
import Vue from "vue";
import OrderAppendContentList from "./components/OrderAppendContentList.vue";
import AttachmentList from "@/views/consumerService/components/AttachmentList.vue";
import OrderType from "@/views/consumerService/components/OrderType.vue";
import LabelList from "@/views/consumerService/components/LabelList.vue";
import GoodsCategoryPopup from "@/views/consumerService/components/GoodsCategoryPopup.vue";
import MarketDescriptionSelector from "@/views/consumerService/components/MarketDescriptionSelector.vue";
import QuestionTypeSelector from "@/views/consumerService/components/QuestionTypeSelector.vue";
import MarketAgentFileList from "@/views/consumerService/components/MarketAgentFileList.vue";
import ContactDtPopup from "@/views/consumerService/components/ContactDtPopup.vue";
import ProductModelList from "@/views/consumerService/components/ProductModelList";
import MarketSelect from "@/views/consumerService/components/MarketSelect.vue";
import {
  Sticky,
  Collapse,
  CollapseItem,
  Step,
  Steps,
  Cell,
  CellGroup,
  Button,
  Tag,
  ImagePreview,
  Image as VanImage,
  Popup,
  DatetimePicker,
  Icon
} from "vant";
import req from "@/request";
import dayjs from "dayjs";
import Radio from "@/views/consumerService/Radio.vue";
import { OpRegionSelect } from "@oppein/oppein-component";
import {
  CDBH,
  ZNMT,
  WYBZP,
  ZNJJYZM
} from "@/views/constructionPunch/components/constants";
Vue.use(Collapse);
Vue.use(CollapseItem);
Vue.use(Step);
Vue.use(Steps);
Vue.use(Cell);
Vue.use(CellGroup);
Vue.use(Sticky);
Vue.use(Button);
Vue.use(VanImage);
Vue.use(Tag);
Vue.use(Popup);
Vue.use(DatetimePicker);
Vue.use(Icon);
Vue.use(OpRegionSelect, { mode: "mobile" });

export default {
  name: "detail",
  components: {
    Radio,
    OrderAppendContentList,
    AttachmentList,
    OrderType,
    LabelList,
    GoodsCategoryPopup,
    MarketDescriptionSelector,
    QuestionTypeSelector,
    MarketAgentFileList,
    ContactDtPopup,
    ProductModelList,
    MarketSelect
  },
  props: {
    title: {
      type: String,
      default: "售服单详情"
    }
  },
  data() {
    return {
      activeNames: ["1", "3", "4", "groupInfo"],
      active: "1",
      message: "",
      detail: {},
      orderProcessRecord: [],
      showVideo: false,
      showDatePicker: false,
      currentVideo: null,
      currentDate: new Date(),
      currentDateKey: null,
      minDate: new Date(),
      isEdit: false,
      middleChannelList: [],
      bigChannelList: [],
      ajaxMiddleChannelList: [
        {
          label: "卫浴",
          value: "1",
          classify: "OP-YG0",
          classifyName: "集成家居"
        },
        {
          label: "大家居",
          value: "2",
          classify: "OP-YG0",
          classifyName: "集成家居"
        },
        {
          label: "橱柜",
          value: "3",
          classify: "OP-YG0",
          classifyName: "集成家居"
        },
        {
          label: "集成家居",
          value: "4",
          classify: "OP-YG0",
          classifyName: "集成家居"
        },
        {
          label: "木门",
          value: "5",
          classify: "OP-YG0",
          classifyName: "集成家居"
        }
      ]
    };
  },
  filters: {
    otherCategoryText(otherCategory) {
      const _orderStatus = {
        ZNMT: "智能马桶",
        CDBH: "百货电器",
        WYBZP: "卫浴标准品",
        ZNJJYZM: "智能家居与照明"
      };
      return _orderStatus[otherCategory];
    },
    orderStatus(key) {
      const _orderStatus = {
        NOT_REPLY: "未回复",
        REPLIED: "未解决",
        BE_EVALUATED: "待评价",
        CANCELED: "已取消",
        FINISHED: "已完结"
      };
      return _orderStatus[key];
    },
    dateformat(date) {
      if (!date) return "暂无";
      return dayjs(date).format("YYYY-MM-DD HH:mm:ss");
    },
    replyType(_replyType) {
      const _replyTypes = {
        M_TO_C: "商场",
        G_TO_M: "集团",
        G_TO_G: "集团"
      };
      return _replyTypes[_replyType];
    },
    setCategoryToString(data) {
      let _data = [];
      try {
        if (typeof data === "string") {
          _data = JSON.parse(data);
        }
        return _data
          .map(_item => {
            return _item.children
              .map(_child => _item.label + "-" + _child.label)
              .join(",");
          })
          .join(",");
      } catch (e) {
        return data;
      }
    },
    // 供应商转派状态;枚举：NEED_TRANSFER("待转派服务商"), TRANSFERED("已派单"), INNER_CANCELED("内务取消转派"), FAILURE("派单失败");
    supplierTransferStatusText(supplierTransferStatus) {
      if (!supplierTransferStatus) {
        return "暂无";
      }
      const list = {
        NEED_TRANSFER: "待转派服务商",
        TRANSFERED: "已派单",
        INNER_CANCELED: "内务取消转派",
        FAILURE: "派单失败"
      };
      return list[supplierTransferStatus] || supplierTransferStatus;
    },
    serviceTypeText(otherCategory) {
      const _orderStatus = {
        MAINTENANCE_SERVICE: "维修服务",
        CHECK_SERVICE: "检测服务",
        OVERHAUL_SERVICE: "检修服务"
      };
      return _orderStatus[otherCategory];
    }
  },
  watch: {
    detail: {
      deep: true,
      immediate: true,
      handler: function(val) {
        if (val) {
          this.$emit("on-detail", val);
        }
      }
    }
  },
  mounted() {
    this.isEdit = this.$route.name === "consumerServiceTodo";
    console.log(this.$route.name, this.isEdit);
    console.log(this.$route.query);
    this.$route.query.id && this.fetchData(this.$route.query.id);
    this.getDictMapByTypeList();
  },
  methods: {
    CDBH() {
      return CDBH;
    },
    ZNMT() {
      return ZNMT;
    },
    WYBZP() {
      return WYBZP;
    },
    ZNJJYZM() {
      return ZNJJYZM;
    },
    onImagePreview(images) {
      ImagePreview({ images, closeable: true });
    },
    onVideoPreview(item) {
      this.currentVideo = item;
      this.showVideo = true;
    },
    fileFullPath(path) {
      return window.context.oss + path;
    },
    setMarket(data) {
      this.detail.orgName = data.name;
      this.detail.orgNo = data.no;
      this.detail.orgId = data.id;
      this.detail.orgShortName = data.simpleName;
    },
    async fetchData(id) {
      const { status, data } = await req.get(
        window.apiageway + `/consumerservice/order/${id}/detail`,
        {
          type: "MARKET",
          id
        }
      );
      if (status) {
        if (data.data.supplierCompletedDtDrawings) {
          const supplierCompletedDtDrawings = data.data.supplierCompletedDtDrawings.split(
            ","
          );
          data.data.supplierCompletedDtDrawings = [];
          supplierCompletedDtDrawings.forEach((item, index) => {
            data.data.supplierCompletedDtDrawings.push({
              url: item,
              name: "完工图",
              id: index
            });
          });
        }
        this.detail = data.data;
        this.detail.qrCodeImages =
          this.detail.orderAttachmentList
            .filter(
              _ => _.attachmentType === "IMAGE" && _.businessType === "QR_CODE"
            )
            .map(_ => {
              _.url = this.fileFullPath(_.ossKey);
              return _;
            }) || [];
        this.detail.images =
          this.detail.orderAttachmentList
            .filter(
              _ => _.attachmentType === "IMAGE" && _.businessType === "CUSTOMER"
            )
            .map(_ => {
              _.url = this.fileFullPath(_.ossKey);
              return _;
            }) || [];
        this.detail.audios =
          this.detail.orderAttachmentList
            .filter(
              _ => _.attachmentType === "AUDIO" && _.businessType === "CUSTOMER"
            )
            .map(_ => {
              _.src = this.fileFullPath(_.ossKey);
              _.title = _.attachmentName;
              _.howl = null;
              return _;
            }) || [];
        this.detail.videos =
          this.detail.orderAttachmentList
            .filter(
              _ => _.attachmentType === "VIDEO" && _.businessType === "CUSTOMER"
            )
            .map(_ => {
              _.src = this.fileFullPath(_.ossKey);
              _.url =
                this.fileFullPath(_.ossKey) +
                "?x-oss-process=video/snapshot,t_10000,m_fast";
              _.title = _.attachmentName;
              _.howl = null;
              return _;
            }) || [];
        // this.$emit("on-detail", this.detail);
        this.setMiddleChannel(this.detail);
        // 查询处理记录
        await this.fetchOrderProcessRecord(id);
      }
    },
    setMiddleChannel(data) {
      this.middleChannelList = [];
      this.bigChannelList = [];
      if (data.orgId && data.otherCategory === "CDBH") {
        this.getMiddleChannelList();
      }
    },
    async getMiddleChannelList() {
      const { status, data } = await req.post(
        window.apiageway + `/ucenterapi/internal/org/channel/list`,
        { orgId: this.detail.orgId }
      );
      if (status) {
        this.middleChannelList = data.data.reduce((acc, curr) => {
          const existing = acc.find(
            x => x.middleChannelCode === curr.middleChannelCode
          );
          if (!existing) {
            acc.push(curr);
          }
          return acc;
        }, []);
        this.bigChannelList = data.data.reduce((acc, curr) => {
          const existing = acc.find(
            x => x.bigChannelCode === curr.bigChannelCode
          );
          if (!existing) {
            acc.push(curr);
          }
          return acc;
        }, []);
      }
    },
    async fetchOrderProcessRecord(orderId) {
      const { status, data } = await req.get(
        window.apiageway + `/consumerservice/orderProcessRecord/${orderId}`,
        {}
      );
      if (status) {
        this.orderProcessRecord = data.data;
      }
    },
    async getDictMapByTypeList() {
      const { status, data } = await req
        .post(
          window.apiageway + `/ucenter/api/ucenter/dict/getDictMapByTypeList`,
          {
            typeList: ["ROOT_category", "ROOT_brand"]
          }
        )
        .then(r => r.data);
      if (status) {
        // console.log(data);
      }
    },
    showDatePickerPopup(key, defaultValue) {
      this.showDatePicker = true;
      this.currentDate = defaultValue;
      this.currentDateKey = key;
      if (key === "acceptContactDtStart") {
        this.minDate = new Date(this.detail.acceptContactDtStart);
      }
      if (key === "acceptContactDtEnd") {
        this.minDate = new Date(this.detail.acceptContactDtStart);
      }
    },
    onDateConfirm(date) {
      this.showDatePicker = false;
      this.detail[this.currentDateKey] = dayjs(date).valueOf();
    },
    showGoodsCategoryPopup(items) {
      if (this.isEdit) {
        this.$refs.goodsCategory.showPopup(items);
      }
    },
    showProductModelPopup() {
      if (this.isEdit) {
        this.$refs.productModelList.showPopup(this.detail);
      }
    },
    updataProductModel(val) {
      this.detail.scCode = val.supplierCode;
      this.detail.productModel = val.productModel;
      this.detail.productName = val.productName;
    },
    async setFormClassify(val) {
      if (!this.detail.serviceOrderNo && val) {
        const { status, data } = await req.get(
          window.apiageway +
            `/consumerservice/org/getBelongMarketClassifyByMiddleChannel`,
          {
            orgId: this.detail.orgId,
            middleChannelCode: val
          }
        );
        if (status) {
          this.detail.belongMarketClassify = data.data.orgBelongMarketClassify;
          this.detail.belongMarketClassifyName =
            data.data.orgBelongMarketClassifyName;
        }
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.page {
  height: 100vh;
  background-color: #f1f3f5;
  ::v-deep .van-collapse-item__content {
    padding: 0 16px;
  }
  ::v-deep .van-collapse-item__content .van-cell {
    padding: 12px 0;
  }
  .step {
    &-time {
      color: #666666;
      padding: 5px 0;
    }
    &-title span {
      padding-right: 10px;
    }
    &-desc {
      padding: 5px 0;
    }
  }
  .action-panel {
    background-color: #ff771c;
    position: fixed;
    bottom: 0;
    left: 0;
    z-index: 99;
    border-top: solid 1px #ededed;
    width: 100%;
    .popup-content {
      min-height: 260px;
      background-color: #ffffff;
    }
  }
  ::v-deep .van-field__body textarea {
    border-radius: 6px;
    border: solid 1px #ededed;
    padding: 10px;
  }
  .img-list {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
  }
  .description {
    word-break: break-all;
    color: #333333;
    font-size: 14px;
    //line-height: 18px;
    //border: solid 1px #ededed;
    //padding: 5px 6px;
    //background-color: #ededed;
    border-radius: 3px;
    font-weight: bold;
  }
  .van-popup {
    background-color: #000000;
    width: 100%;
    video {
      height: 100%;
      width: 100%;
    }
  }
}
::v-deep .van-collapse-item__title .van-cell__title:before {
  content: "";
  height: 14px;
  width: 3px;
  display: inline-block;
  margin-right: 5px;
  background-color: #ff6600 !important;
  font-weight: 600;
  margin-top: 2px;
  position: absolute;
  left: 10px;
  top: 12px;
  border-radius: 12px;
  overflow: hidden;
}
::v-deep .question_type {
  .van-cell__title {
    flex: 0.3;
  }
  .van-cell__value {
    flex: 0.7;
  }
}
.redTips {
  color: red;
}
</style>
