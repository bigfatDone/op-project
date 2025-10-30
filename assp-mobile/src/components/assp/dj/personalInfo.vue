<template>
  <div class="el-card box-card is-always-shadow person">
    <div>
      <swipe
        v-if="bannerData.length"
        :bannerData="bannerData"
        :autoplay="false"
      ></swipe>
    </div>
    <div class="column-body" style="padding-top: 1px">
      <el-form>
        <div class="basic">
          <div class="myInfo">
            <div class="nameAndTel">
              <div class="name">{{ djsAllInfo.djsInfo.fullName }}</div>
              <div class="tel">{{ djsAllInfo.djsInfo.mobile }}</div>
            </div>
            <div class="sexAndDept">
              {{ djsAllInfo.djsInfo.sex == "MALE" ? "男" : "女" }}
              {{
                djsAllInfo.djsInfo.deptName &&
                djsAllInfo.djsInfo.deptName.indexOf("/") == -1
                  ? djsAllInfo.djsInfo.businessLineName +
                    "/" +
                    djsAllInfo.djsInfo.deptName
                  : djsAllInfo.djsInfo.deptName
              }}
            </div>
          </div>
          <van-row>
            <van-col span="14">
              <el-form-item label="平均满意度：">
                <span class="person-info-grade"
                  >{{ djsAllInfo.djsInfo.satisfaction || "-" }}分</span
                >
                <el-rate
                  v-if="djsAllInfo.djsInfo.satisfaction"
                  class="elRate"
                  :disabled="true"
                  :colors="['#F59A23', '#F59A23', '#F59A23']"
                  disabled-void-color="#ccc"
                  v-model="djsAllInfo.djsInfo.satisfaction"
                ></el-rate>
              </el-form-item>
            </van-col>
            <van-col :span="12">
              <el-form-item label="在职年限：">
                <span>{{ djsAllInfo.djsInfo.serviceDt }}</span>
              </el-form-item>
            </van-col>
            <van-col :span="12">
              <el-form-item label="服务单数：">
                <span class="orangeFont"
                  >{{ djsAllInfo.djsInfo.serviceNumber || "-" }} 单</span
                >
              </el-form-item>
            </van-col>
          </van-row>
          <van-row>
            <van-col :span="12">
              <el-form-item label="服务商场数：">
                <span>{{ djsAllInfo.djsInfo.serviceOrgNumber || "-" }}个</span>
              </el-form-item>
            </van-col>
            <van-col span="24">
              <el-form-item label="点将类型：">
                <span class="spanForm">{{
                  curServiceData.djType | dataFormatList(djTypes)
                }}</span>
              </el-form-item>
            </van-col>
            <van-col :span="12">
              <el-form-item label="当年点将天数：">
                <span>{{ djsAllInfo.djsInfo.serviceDays || "-" }}天</span>
              </el-form-item>
            </van-col>
            <van-col :span="12">
              <el-form-item label="点将总天数：">
                <span>{{ djsAllInfo.djsInfo.serviceTotalDays || "-" }}天</span>
              </el-form-item>
            </van-col>
            <van-col
              :span="12"
              v-if="isYG && curServiceData.djType != 'PMSJDJ'"
            >
              <el-form-item label="月度满意度排名：">
                <span>{{ curServiceData.monthSatisfactionRank || "-" }}</span>
              </el-form-item>
            </van-col>
            <van-col
              :span="12"
              v-if="
                isYG &&
                  curServiceData.djType != 'ZSSJDJ' &&
                  curServiceData.djType != 'PMSJDJ'
              "
            >
              <el-form-item label="月度服务天数排名：">
                <span>{{ curServiceData.monthServiceDaysRank || "-" }}</span>
              </el-form-item>
            </van-col>
            <van-col
              v-if="curServiceData.businessLineId != 'OP-CXFZ0'"
              span="12"
            >
              <el-form-item label="职称：">
                <span class="spanForm">{{
                  curServiceData.jobLevel | dataFormatList(jobLevelList)
                }}</span>
              </el-form-item>
            </van-col>
            <van-col
              v-if="curServiceData.businessLineId != 'OP-CXFZ0'"
              span="12"
            >
              <el-form-item label="专业：">
                <span class="spanForm">{{
                  curServiceData.speciality | dataFormatList(specialityList)
                }}</span>
              </el-form-item>
            </van-col>
          </van-row>
          <van-row v-if="isDJG">
            <van-col :span="12">
              <el-form-item v-if="isDJGZDYXDJ" label="平均接单数：">
                <span class="orangeFont"
                  >{{ djsAllInfo.djsInfo.averageRate || "-" }} 单/场次</span
                >
              </el-form-item>
              <el-form-item v-if="isDJGPXDJ" label="月平均点将天数：">
                <span class="orangeFont"
                  >{{ curServiceData.monthAverage || "-" }} 天</span
                >
              </el-form-item>
            </van-col>
            <van-col :span="12">
              <el-form-item label="A级商场：">
                <span class="orangeFont"
                  >{{ curServiceData.marketLevelA || "-" }} 个</span
                >
              </el-form-item>
            </van-col>
            <van-col :span="12">
              <el-form-item label="B级商场：">
                <span class="orangeFont"
                  >{{ curServiceData.marketLevelB || "-" }} 个</span
                >
              </el-form-item>
            </van-col>
            <van-col :span="12">
              <el-form-item label="C级商场：">
                <span class="orangeFont"
                  >{{ curServiceData.marketLevelC || "-" }} 个</span
                >
              </el-form-item>
            </van-col>
          </van-row>
          <van-row>
            <el-form-item label="标签：">
              <template v-if="djsAllInfo.djsInfo.goodServiceItem">
                <van-tag
                  v-for="(item,
                  index) in djsAllInfo.djsInfo.goodServiceItem.split(',')"
                  :key="index"
                  size="small"
                  style="margin-right: 5px; padding: 0px 8px"
                  color="#FFEFE5"
                  text-color="#FF7F26"
                  >{{ item }}</van-tag
                >
              </template>
              <span v-else>-</span>
            </el-form-item>
          </van-row>
          <van-row v-if="false">
            <el-form-item label="擅长：">
              <span>{{ djsAllInfo.djsInfo.proficient }}</span>
            </el-form-item>
          </van-row>
        </div>
        <div
          v-if="isArray(djsAllInfo.createNewServeiceItemList)"
          class="createNewServeiceItemList"
        >
          <van-cell>
            <template #title>
              <div class="titleBox">
                <span class="title">服务项目</span>
              </div>
            </template>
            <template #label>
              <div
                class="serviceItem op-nowrap"
                v-for="(item, index) in djsAllInfo.createNewServeiceItemList"
                :key="index"
              >
                <div class="serviceItemImg">
                  <img
                    :src="`${ossPath}${item.icoUrl}`"
                    @error="imgError()"
                    alt=""
                    @click="toServiceItem(item)"
                  />
                  <div class="name">{{ item.name }}</div>
                </div>
              </div>
            </template>
          </van-cell>
        </div>
        <div v-if="isArray(curServiceData.serviceItemVoList)" class="service">
          <van-cell>
            <template #title>
              <div class="titleBox">
                <span class="title">服务牌价</span>
              </div>
            </template>
            <template #label>
              <div
                class="serviceItem"
                v-for="(item, index) in curServiceData.serviceItemVoList"
                :key="item.id"
              >
                <div class="serviceItemContent">
                  <div class="serviceItemName">
                    <span> {{ index > 8 ? index : "0" + (index + 1) }}</span>
                    <span class="name">{{ item.serviceItemName }}</span>
                  </div>
                  <div class="service-item">
                    <span>点将牌价:</span>
                    <span
                      >{{ item.quotationPrice }}元/
                      <span v-if="item.chargeType == '2'">天</span>
                      <span v-else-if="item.chargeType == '1'">项目</span>
                      <span v-else>㎡</span></span
                    >
                  </div>
                  <div class="service-item">
                    <span>服务对象：</span>
                    <span
                      v-if="!item.serviceType || item.serviceType == 'agent'"
                      >经销商</span
                    >
                    <span v-else>集团内部</span>
                  </div>
                  <div class="service-item">
                    <span>可服务品牌品类：</span>
                    <span v-if="item.branchCategoryCode == 'all'">不限</span>
                    <span v-else>{{ item.branchCategoryName }}</span>
                  </div>
                  <div class="service-item">
                    <span>可服务部门：</span>
                    <span>{{ item.serviceDeptNames }}</span>
                  </div>
                  <div class="service-item">
                    <span>可服务地区：</span>
                    <span>{{ item.areaName }}</span>
                  </div>
                </div>
                <div class="toDj" v-if="!isCreateNew">
                  <el-button
                    :disabled="isYiGuiDepartment"
                    type="warning"
                    size="mini"
                    @click="startDj(item)"
                    >我要点将</el-button
                  >
                </div>
              </div>
            </template>
          </van-cell>
        </div>
        <div class="authentication">
          <van-cell>
            <template #title>
              <div class="titleBox">
                <span class="title">所获认证</span>
              </div>
            </template>
            <template #label>
              <authenticationList></authenticationList>
            </template>
          </van-cell>
        </div>
        <div v-if="isArray(djsAllInfo.djsCaseList)" class="djsCaseList">
          <van-cell>
            <template #title>
              <div class="titleBox">
                <span class="title">案例展示</span>
              </div>
            </template>
            <template #label>
              <div
                class="djsCaseItem"
                v-for="(item, index) in djsAllInfo.djsCaseList"
                :key="index"
              >
                <div class="caseName">
                  <span>{{ index > 8 ? index : "0" + (index + 1) }}</span>
                  <span class="name">{{ item.name }}</span>
                </div>
                <div class="service-item">
                  <span>简介：</span>
                  <span>{{ item.caseIntroduction }}</span>
                </div>
                <div class="service-item">
                  <attachment-pre
                    :attachment="item.caseMaterials"
                  ></attachment-pre>
                </div>
              </div>
            </template>
          </van-cell>
        </div>
        <div v-if="isArray(djsAllInfo.djsResumeList)" class="djsResumeList">
          <van-cell>
            <template #title>
              <div class="titleBox">
                <span class="title">职场履历</span>
              </div>
            </template>
            <template #label>
              <van-steps direction="vertical" active="jiaActive">
                <van-step
                  v-for="(item, index) in djsAllInfo.djsResumeList"
                  :key="index"
                >
                  <div class="companyName">
                    <span>{{ index > 8 ? index : "0" + (index + 1) }}</span>
                    <span class="name">{{ item.company }}</span>
                  </div>
                  <div class="workTime">
                    <span style="width: 5em; display: inline-block"
                      >工作时间:</span
                    >
                    <span
                      >{{ dayjs(item.startDt).format("YYYY-MM-DD") }}至
                      {{ dayjs(item.endDt).format("YYYY-MM-DD") }}</span
                    >
                  </div>
                  <div class="workPosition">
                    <span class="label">职位:</span>
                    <span class="content">{{ item.position }}</span>
                  </div>
                  <div class="workContent">
                    <span class="label">内容:</span>
                    <span class="content">{{ item.content }}</span>
                  </div>
                </van-step>
              </van-steps>
            </template>
          </van-cell>
        </div>
        <div
          v-if="djsAllInfo.djsInfo.businessLineId != 'OP-CXFZ0'"
          class="perosonalShow"
        >
          <van-cell>
            <template #title>
              <div class="titleBox">
                <span class="title">个人简介</span>
              </div>
            </template>
            <template #label>
              <p
                v-if="djsAllInfo.djsInfo.personalDesc"
                v-html="djsAllInfo.djsInfo.personalDesc"
              ></p>
              <div
                v-else
                class="el-table__empty-block"
                style="height: 60px; width: 100%"
              >
                <span class="el-table__empty-text">暂无数据</span>
              </div>
            </template>
          </van-cell>
        </div>
      </el-form>
    </div>
    <MyIntroduction
      v-if="isShowSelfIntro && selfIntroduction"
      :videoUrl="selfIntroduction.attachmentUrl"
    />
  </div>
</template>

<script>
import {
  Search,
  PullRefresh,
  List,
  Row,
  Col,
  Image,
  CellGroup,
  Cell,
  Field,
  Toast,
  Popup,
  Picker,
  Divider,
  Step,
  Steps,
  Button,
  Rate
} from "vant";
import req from "@/request.js";
import dayjs from "dayjs"; //日期格式化插件
import { saveAs } from "file-saver";
import swipe from "@/components/common/swipe.vue";
import attachmentPre from "./attachment.vue";
import { imgError } from "@/mixins/imgError.js";
import CurrentUser from "@/currentUser.js";
import authenticationList from "@/components/assp/components/authenticationList";
import MyIntroduction from "./MyIntroduction.vue";
export default {
  mixins: [imgError],
  name: "personalInfo",
  props: {
    djsAllInfo: {
      type: Object,
      default: () => {}
    },
    curServiceData: {
      type: Object,
      default: () => {}
    }
  },
  components: {
    [Search.name]: Search,
    [PullRefresh.name]: PullRefresh,
    [List.name]: List,
    [Row.name]: Row,
    [Cell.name]: Cell,
    [Col.name]: Col,
    [Field.name]: Field,
    [Image.name]: Image,
    [CellGroup.name]: CellGroup,
    [Toast.name]: Toast,
    [Popup.name]: Popup,
    [Divider.name]: Divider,
    [Picker.name]: Picker,
    [Rate.name]: Rate,
    [Button.name]: Button,
    [Step.name]: Step,
    [Steps.name]: Steps,
    swipe,
    attachmentPre,
    MyIntroduction,
    authenticationList
  },
  computed: {
    isShowSelfIntro() {
      return this.$route.query.selfDjs ? true : false;
    },
    isYG() {
      return this.curServiceData.businessLineId === "OP-YG0";
    },
    isDJG() {
      // 整装大家居
      return this.curServiceData.businessLineId === "OP-DJG1";
    },
    // 整装大家居 主动营销点将
    isDJGZDYXDJ() {
      return (
        this.curServiceData.businessLineId === "OP-DJG1" &&
        this.curServiceData.djType === "ZDYXDJ"
      );
    },
    // 整装大家居 培训点将
    isDJGPXDJ() {
      return (
        this.curServiceData.businessLineId === "OP-DJG1" &&
        this.curServiceData.djType === "PXDJ"
      );
    },
    // 轮播图
    bannerData() {
      let list = [];
      if (Array.isArray(this.djsAllInfo.attachmentList)) {
        list = this.djsAllInfo.attachmentList.map(item => {
          return {
            id: item.id,
            src: item.attachmentUrl
          };
        });
      }
      if (this.selfIntroduction) {
        list.unshift({
          id: this.selfIntroduction.uid,
          src: this.selfIntroduction.attachmentUrl
        });
      }
      return list;
    },
    selfIntroduction() {
      let selfIntr;
      if (this.djsAllInfo.djsInfo && this.djsAllInfo.djsInfo.selfIntroduction) {
        var selfIntrList = JSON.parse(this.djsAllInfo.djsInfo.selfIntroduction);
        if (selfIntrList && selfIntrList.length) {
          selfIntr = selfIntrList[0];
        }
      }
      return selfIntr;
    }
  },
  data() {
    return {
      dayjs,
      active: 1,
      isPersonalInfo: false,
      portal: req.getContext().portal,
      djTypes: [],
      jobLevelList: [],
      specialityList: [],
      jiaActive: 999,
      isCreateNew: false,
      ossPath: window.context.oss,
      userPhoto: "/img/u833.png",
      isYiGuiDepartment: false,
      wxQrCode: "/img/u836.png"
    };
  },
  created() {
    if (!this.curServiceData)
      this.curServiceData = this.djsAllInfo.djsInfo.djsServiceInfoList
        ? this.djsAllInfo.djsInfo.djsServiceInfoList[0]
        : {};
    this.isCreateNew = String(this.$route.query.isCreateNew) === "true";
    this.userPhoto =
      this.djsAllInfo.djsInfo.photo == undefined ||
      this.djsAllInfo.djsInfo.photo == ""
        ? "/img/u833.png"
        : req.getContext().oss + this.djsAllInfo.djsInfo.photo;
    this.wxQrCode =
      this.djsAllInfo.djsInfo.wechatQrCode == undefined ||
      this.djsAllInfo.djsInfo.wechatQrCode == ""
        ? "/img/u836.png"
        : req.getContext().oss + this.djsAllInfo.djsInfo.wechatQrCode;
    console.log(this.userPhoto);
    console.log(this.wxQrCode);
    this.isYiGuiDepartment = CurrentUser.isYiGuiDepartment();
    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      this.djTypes = res["djlx"];
      const zyKey = this.$asspMobileUtils.ZYDicKey(
        this.curServiceData.businessLineId,
        this.curServiceData.djType
      );
      this.specialityList = res[zyKey] || [];
      let key =
        this.curServiceData.businessLineId + "_" + this.curServiceData.djType;
      this.jobLevelList = res[key];
    });
  },
  methods: {
    toServiceItem(item) {
      this.$router.push({
        name: "createNewProjectDetail",
        query: {
          detailId: item.id,
          title: item.name
        }
      });
    },
    startDj(item) {
      this.$emit("startDj", item);
    },
    downloadFile(tag) {
      saveAs(req.getContext().oss + tag.filePath, tag.fileName);
    },
    formatFilePath(array) {
      if (array) {
        return JSON.parse(array);
      }
      return [];
    },
    isArray(value) {
      return value && value.length;
    }
  },
  filters: {
    dataFormatList(value, list) {
      if (!Array.isArray(list)) {
        return "-";
      }
      var item = list.find(v => {
        return v.key == value;
      });
      if (item == undefined) {
        return "-";
      } else {
        return item.name;
      }
    }
  }
};
</script>

<style lang="scss" scoped>
.person {
  border-radius: unset;
  .title {
    font-weight: bold;
    font-size: 15px;
  }
}
.person-info-grade {
  padding-right: 5px;
}
.basic {
  padding: 0 16px 16px 16px;
  border-bottom: 8px solid #f5f5f5;
  .myInfo {
    .nameAndTel {
      display: flex;
      align-items: baseline;
      color: #333;
      .name {
        font-size: 22px;
      }
      .tel {
        font-weight: bold;
        margin-left: 12px;
      }
    }
    .sexAndDept {
      font-size: 12px;
      color: #666;
      padding: 4px 0 6px 0;
    }
  }
}
.service,
.djsCaseList,
.djsResumeList,
.perosonalShow,
.createNewServeiceItemList,
.authentication {
  border-bottom: 8px solid #f5f5f5;
  .titleBox {
    .title {
      border-left: 4px solid #ff7f26;
      padding-left: 4px;
    }
  }
}
.service {
  .serviceItem {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #f5f5f5;
    padding: 8px 0;
    .serviceItemContent {
      color: #333;
      .serviceItemName {
        font-size: 15px;
        font-weight: bold;
        margin-bottom: 5px;
        color: #ff7f26;
        .name {
          padding-left: 5px;
        }
      }
      .service-item {
        padding: 3px 5px 0 0;
        span {
          font-size: 13px;
          padding: 5px 5px 0 0;
        }
      }
    }
    .toDj {
      display: flex;
      flex-direction: column-reverse;
    }
  }
  .serviceItem:last-child {
    border-bottom: unset;
  }
}
.djsCaseList {
  .caseName {
    font-size: 15px;
    font-weight: bold;
    margin-bottom: 5px;
    color: #ff7f26;
    .name {
      padding-left: 5px;
    }
  }
  .djsCaseItem {
    border-bottom: 1px solid #f5f5f5;
    padding: 8px 0;
  }
  .djsCaseItem:last-child {
    border-bottom: unset;
  }
}
.djsResumeList {
  font-size: 14px;
  color: #333;
  .companyName {
    font-size: 15px;
    font-weight: bold;
    color: #ff7f26;
    line-height: 20px;
    .name {
      padding-left: 5px;
    }
  }
  .workTime {
    color: #333;
    line-height: 20px;
  }
  .workPosition,
  .workContent {
    display: flex;
    color: #333;
    .label {
      width: 3em;
    }
    .content {
      flex: 1;
      display: block;
      white-space: pre-line;
    }
  }
}
.perosonalShow {
  border-bottom: unset;
  .service-item {
    font-size: 14px;
    padding: 5px 0;
    color: #333;
  }
}
.createNewServeiceItemList {
  .serviceItem {
    float: left;
    width: calc(100% / 4);
    .serviceItemImg {
      text-align: center;
      img {
        text-align: center;
        width: 40px;
        height: 40px;
        object-fit: cover;
      }
      .name {
        color: #333;
        font-size: 13px;
      }
      margin: 12px 0;
    }
    .serviceItemContent {
      flex: 1;
      padding: 10px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      .name {
        font-size: 15px;
        color: #333;
        font-weight: bold;
      }
      .toDetail {
        font-size: 12px;
        color: #999;
      }
    }
  }
  //.serviceItem:nth-child(odd) {
  //  margin-left: 6%;
  //  margin-right: 2%;
  //}
  //.serviceItem:nth-child(even) {
  //  margin-left: 2%;
  //  margin-right: 6%;
  //}
}
.van-cell {
  padding: 6px 16px;
}
</style>
<style lang="scss">
.person .el-form-item__label {
  line-height: 25px !important;
  padding-right: 2px;
}
.person .el-form-item__content {
  line-height: 25px !important;
  color: #333;
  font-weight: bold;
}

.djsResumeList {
  .van-step__circle {
    width: 10px;
    height: 10px;
    border: 2px solid var(--primary-color);
    background: #ffece0;
  }
}
.elRate {
  .el-rate__icon {
    margin: unset;
  }
}
</style>
