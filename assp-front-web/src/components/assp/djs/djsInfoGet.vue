<template>
  <div>
    <el-container style="margin: 0 auto">
      <el-header style="height: 62px">
        <el-row type="flex" align="middle">
          <el-col :span="12" style="text-align: left">
            <el-button
              v-if="!isDialog"
              type="primary"
              size="small"
              icon="el-icon-back"
              style="margin-left: 0"
              @click="back"
              >返回
            </el-button>
          </el-col>
        </el-row>
        <el-row>
          <ul class="nav-header">
            <li v-for="(nav, index) in navList" :key="nav.href">
              <a
                @click="toHref(nav.href, index)"
                :class="{ active: navgatorIndex === index }"
                >{{ nav.name }}</a
              >
            </li>
          </ul>
        </el-row>
      </el-header>
      <el-main class="wrap" id="djsInfoWrap">
        <el-container>
          <el-aside width="450px">
            <op-image-preview
              ref="albu"
              v-if="data.attachmentList && data.attachmentList.length"
            >
              <el-carousel :interval="3000" height="450px">
                <el-carousel-item
                  v-for="(item, index) in data.attachmentList"
                  :key="index"
                >
                  <img
                    v-if="item.attachmentType.includes('image')"
                    :src="item.attachmentUrl"
                    style="object-fit: contain;max-width:100%;"
                    @click="$refs.albu.update()"
                  />
                  <div
                    v-else-if="item.attachmentType.includes('video')"
                    class="otherFile"
                  >
                    <video
                      @click="onPreview(item)"
                      :src="item.attachmentUrl"
                      controls="controls"
                      width="450"
                    ></video>
                  </div>
                  <div v-else class="otherFile">
                    <a @click="onPreview(item)">点击预览</a>
                  </div>
                </el-carousel-item>
              </el-carousel>
            </op-image-preview>
            <div v-else class="empty">
              <img
                :src="userPhoto"
                style="object-fit: contain;max-width:100%;"
              />
            </div>
          </el-aside>
          <el-main>
            <el-form id="personal" :model="data" label-position="left">
              <el-row>
                <el-col :span="12">
                  <div class="full-name">
                    <h3>
                      {{ data.djsInfo.fullName }}
                      <small>{{ data.djsInfo.mobile }}</small>
                    </h3>
                  </div>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="平均满意度:">
                    <span class="orangeFont"
                      >{{ data.djsInfo.satisfaction || "-" }} 分</span
                    >
                    <el-rate
                      v-if="data.djsInfo.satisfaction"
                      v-model="data.djsInfo.satisfaction"
                      disabled
                      style="display: inline-block;margin-left:8px;"
                    >
                    </el-rate>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="性别:">
                    <span>{{ data.djsInfo.sex == "MALE" ? "男" : "女" }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="在职年限:">
                    <span>{{ data.djsInfo.serviceDt }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <el-form-item label="所属公司:">
                    {{
                      data.djsInfo.djsType === 1
                        ? data.djsInfo.company
                        : "欧派家居集团"
                    }}
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="部门:">
                    <div style="">
                      <div
                        v-for="(item, index) in formatDeptName(
                          data.djsInfo.deptName
                        )"
                        :key="index"
                        :style="{
                          display: 'inline-block',
                          'margin-left': index ? '43px' : '0'
                        }"
                      >
                        {{
                          item && item.indexOf("/") == -1
                            ? data.djsInfo.businessLineName + "/" + item
                            : item
                        }}
                      </div>
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <el-form-item label="服务单数:">
                    <span class="orangeFont"
                      >{{ data.djsInfo.serviceNumber || "-" }} 单</span
                    >
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="服务商场数:">
                    <span>{{ data.djsInfo.serviceOrgNumber || "-" }}个</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="点将总天数:">
                    <span>{{ data.djsInfo.serviceTotalDays || "-" }}天</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="当年点将天数:">
                    <span>{{ data.djsInfo.serviceDays || "-" }}天</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <el-form-item label="点将类型:">
                    <HtSelectDic
                      v-model="curServiceData.djType"
                      dickey="djlx"
                      permission="r"
                    />
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row
                :gutter="3"
                v-if="isYG && curServiceData.djType != 'PMSJDJ'"
              >
                <el-col :span="12">
                  <el-form-item label="月度满意度排名:">
                    <span>{{
                      curServiceData.monthSatisfactionRank || "-"
                    }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="curServiceData.djType != 'ZSSJDJ'">
                  <el-form-item label="月度服务天数排名:">
                    <span>{{
                      curServiceData.monthServiceDaysRank || "-"
                    }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row
                v-if="curServiceData.businessLineId != 'OP-CXFZ0'"
                :gutter="3"
              >
                <el-col :span="12">
                  <el-form-item label="职称:">
                    <HtSelectDic
                      v-model="curServiceData.jobLevel"
                      v-if="jobLevel && curServiceData.jobLevel"
                      :dickey="jobLevel"
                      permission="r"
                    />
                    <span v-else>-</span>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="专业:">
                    <HtSelectDic
                      v-if="speciality && curServiceData.speciality"
                      v-model="curServiceData.speciality"
                      :dickey="speciality"
                      permission="r"
                    />
                    <span v-else>-</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row v-if="isDJG">
                <el-col :span="12">
                  <el-form-item v-if="isDJGZDYXDJ" label="平均接单数:">
                    <span class="orangeFont"
                      >{{ curServiceData.averageRate || "-" }} 单/场次</span
                    >
                  </el-form-item>
                  <el-form-item v-if="isDJGPXDJ" label="月平均点将天数:">
                    <span class="orangeFont"
                      >{{ curServiceData.monthAverage || "-" }} 天</span
                    >
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="isDJGZDYXDJ || isDJGPXDJ">
                  <el-form-item label="A级商场:">
                    <span class="orangeFont"
                      >{{ data.djsInfo.marketLevelA || "-" }} 个</span
                    >
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="isDJGZDYXDJ || isDJGPXDJ">
                  <el-form-item label="B级商场:">
                    <span class="orangeFont"
                      >{{ data.djsInfo.marketLevelB || "-" }} 个</span
                    >
                  </el-form-item>
                </el-col>
                <el-col :span="12" v-if="isDJGZDYXDJ || isDJGPXDJ">
                  <el-form-item label="C级商场:">
                    <span class="orangeFont"
                      >{{ data.djsInfo.marketLevelC || "-" }} 个</span
                    >
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row v-if="false">
                <el-form-item label="擅长:">
                  <span>{{ data.djsInfo.proficient }}</span>
                </el-form-item>
              </el-row>
              <el-row>
                <el-form-item label="标签:">
                  <span v-if="!dynamicTags.length">-</span>
                  <template v-else>
                    <el-tag
                      :key="tag"
                      type="warning"
                      v-for="tag in dynamicTags"
                      :disable-transitions="false"
                      style="margin-right: 5px;"
                    >
                      {{ tag }}
                    </el-tag>
                  </template>
                </el-form-item>
              </el-row>
            </el-form>
          </el-main>
        </el-container>

        <el-row>
          <h3 class="info-title">服务牌价</h3>
          <el-table
            :data="curServiceData.serviceItemVoList"
            border
            style="width: 100%"
          >
            <el-table-column
              type="index"
              width="50"
              align="center"
              label="序号"
            />
            <el-table-column
              prop="serviceItemName"
              label="服务牌价名称"
              width="180"
            >
            </el-table-column>
            <el-table-column prop="quotationPrice" label="点将牌价" width="180">
              <template v-slot="{ row }">
                {{ row.quotationPrice }}元/
                <span v-if="row.chargeType == '2'">天</span>
                <span v-else-if="row.chargeType == '1'">项目</span>
                <span v-else>㎡</span>
              </template>
            </el-table-column>
            <el-table-column width="100" label="服务对象">
              <template v-slot="{ row }">
                <span v-if="!row.serviceType || row.serviceType == 'agent'"
                  >经销商</span
                >
                <span v-else>集团内部</span>
              </template>
            </el-table-column>
            <el-table-column label="可服务品牌品类">
              <template v-slot="{ row }">
                <span v-if="row.branchCategoryCode == 'all'">不限</span>
                <span v-else>{{ row.branchCategoryName }}</span>
              </template>
            </el-table-column>
            <el-table-column label="可服务部门">
              <template v-slot="{ row }">
                <span>{{
                  row.serviceDeptIds == "all" ? "不限" : row.serviceDeptNames
                }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="areaName" label="可服务地区">
            </el-table-column>
            <el-table-column fixed="right" label="操作" width="150">
              <template v-slot="{ row }">
                <el-button
                  size="small"
                  type="warning"
                  @click="djCheck(row)"
                  v-if="!isDialog && hasPermission('pc_create_dj', 'MTDS')"
                  >发起点将</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </el-row>
        <el-row v-if="data.djsInfo.id">
          <h3 class="info-title">所获认证</h3>
          <authenticationList
            :djsId="data.djsInfo.id"
            :operateBtn="['view']"
          ></authenticationList>
        </el-row>

        <el-row>
          <h3 class="info-title">案例展示</h3>
          <el-table :data="data.djsCaseList" border style="width: 100%">
            <el-table-column
              type="index"
              width="50"
              align="center"
              label="序号"
            />
            <el-table-column prop="name" label="案例名称" width="180">
            </el-table-column>
            <el-table-column prop="caseIntroduction" label="案例简介">
            </el-table-column>
            <el-table-column prop="caseMaterials" label="案例素材">
              <template v-slot="{ row, $index }">
                <op-image-preview
                  :ref="'casePreview' + $index"
                  :id="'casePreview' + $index"
                  v-if="row.caseMaterials"
                >
                  <div
                    v-for="(item, index) in row.caseMaterials"
                    :key="index"
                    class="case-img-wrap"
                  >
                    <el-button
                      @click="downloadFile(item)"
                      icon="el-icon-download"
                      circle
                    ></el-button>
                    <img
                      v-if="
                        ['jpg', 'png', 'jpeg'].includes(
                          item.extName.toLowerCase()
                        )
                      "
                      :src="ossPath + item.filePath"
                      style="object-fit: contain; max-width: 100%"
                      @click="$refs['casePreview' + $index].update()"
                    />
                    <video
                      v-else-if="['mp4'].includes(item.extName.toLowerCase())"
                      @click="onPreview(item)"
                      :src="ossPath + item.filePath"
                      controls="controls"
                      width="54"
                    ></video>
                    <div v-else class="otherFileSmall">
                      <a @click="onPreview(item)">点击预览</a>
                    </div>
                  </div>
                </op-image-preview>
              </template>
            </el-table-column>
          </el-table>
        </el-row>

        <el-row>
          <h3 class="info-title">职场履历</h3>
          <el-table :data="data.djsResumeList" border style="width: 100%">
            <el-table-column
              type="index"
              width="50"
              align="center"
              label="序号"
            />
            <el-table-column prop="company" label="公司" width="180">
            </el-table-column>
            <el-table-column prop="position" label="职位" width="180">
            </el-table-column>
            <el-table-column prop="startDt" label="工作时间" width="280">
              <template v-slot="{ row }">
                {{ row.startDt }}至
                {{ row.endDt }}
              </template>
            </el-table-column>
            <el-table-column prop="content" label="工作内容"> </el-table-column>
          </el-table>
        </el-row>

        <el-row v-if="curServiceData.businessLineId != 'OP-CXFZ0'">
          <h3 class="info-title">个人简介</h3>
          <p
            v-if="data.djsInfo.personalDesc"
            v-html="data.djsInfo.personalDesc"
          ></p>
          <div
            v-else
            class="el-table__empty-block"
            style="height: 60px; width: 100%;"
          >
            <span class="el-table__empty-text">暂无数据</span>
          </div>
        </el-row>

        <el-row>
          <h3 class="info-title-orange" id="programme" ref="programme">
            <span>日程</span>
            <p class="tips">
              说明：灰色表示“已完成点将“，”蓝色表示“已被点将”，黄色表示“当前日期”或“当天”，白色表示“可被点将”；点击任一日程可看点将师过去90天点将记录。
            </p>
          </h3>
          <full-calendar
            :events="monthData"
            lang="zh"
            class="full-calendar-wrap"
            first-day="1"
            locale="fr"
            @changeMonth="changeMonth"
            @eventClick="eventClick"
            @dayClick="dayClick"
            @moreClick="moreClick"
          ></full-calendar>
        </el-row>

        <el-row v-if="isDJG">
          <h3 class="info-title">点将足迹</h3>
          <el-table :data="djFootprintList" border style="width: 100%">
            <el-table-column prop="orgName" label="商场名称" width="180">
            </el-table-column>
            <el-table-column prop="marketLevel" label="商场级别">
            </el-table-column>
            <el-table-column prop="totalServiceDays" label="点将天数">
            </el-table-column>
            <el-table-column
              v-if="isDJGZDYXDJ"
              prop="totalOrders"
              label="接单总数"
            >
            </el-table-column>
            <el-table-column
              prop="serviceSupportSatisfaction"
              label="点将平均满意度"
              width="120"
            >
            </el-table-column>
            <el-table-column prop="activityType" label="点将类型">
            </el-table-column>
            <el-table-column width="200" label="点将时段">
              <template v-slot="{ row }">
                <span>{{ `${row.startTime}--${row.endTiime}` }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="sroreComments" label="商场评价">
              <template v-slot="{ row }">
                <el-tooltip
                  effect="dark"
                  :content="row.sroreComments"
                  placement="top"
                >
                  {{ row.sroreComments && row.sroreComments.substring(9) }}
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </el-row>

        <el-row>
          <h3 class="info-title-orange" id="djsDealer" ref="djsDealer">
            <span>评价</span>
          </h3>
          <ht-table
            v-if="isShowDjsDealer"
            @load="loadData"
            :data="djsDealerCommentsList"
            :show-header="false"
            :pageResult="pageResult"
            :show-export="false"
            :show-custom-column="false"
            :default-sorter="[{ direction: 'DESC', property: 'createTime' }]"
            :default-querys="[
              { property: 'djsId', value: djsId },
              {
                operation: 'NOT_EQUAL',
                property: 'com.evaluation_mode',
                value: '2'
              }
            ]"
            :selectable="false"
            width="100%"
            ref="htTable"
          >
            <ht-table-column label="主键">
              <template v-slot="{ row }">
                <el-container style="height: 80px; border: 1px solid #eee">
                  <el-aside style="width:80px;height:80px">
                    <el-image
                      style="width: 70px;height:70px;border-width: 0px;text-align: center"
                      :src="getImgSrc(row.photo)"
                    >
                    </el-image>
                  </el-aside>
                  <el-main style="text-align: left;padding: 0px">
                    <el-container>
                      <el-header height="20px" style="padding: 0px 0px;">
                        <el-row :gutter="0">
                          <!-- 匿名 -->
                          <el-col
                            v-if="row.evaluationAnonymous === '1'"
                            :span="6"
                            class="headFont"
                          >
                            <span class="headFont">匿名用户</span>
                          </el-col>
                          <!-- 实名 -->
                          <el-col v-else :span="6" class="headFont">
                            <span class="headFont">{{ row.creator }} </span>
                            <span class="headFont">{{ row.orgNo }}</span>
                            <span class="headFont">{{ row.orgName }}</span>
                          </el-col>
                          <el-col :span="6">
                            <!-- <span class="headFont">{{
                              djsList[row.djType]
                            }}</span> -->
                            <span class="headFont">评分</span>
                            <!-- 首评评分 evaluationType -->
                            <template v-if="+row.evaluationType">
                              <span
                                style="text-decoration: none;color: #f60;"
                                >{{ row.score ? row.score : "5.0" }}</span
                              >
                              <el-rate
                                v-model="row.score"
                                disabled
                                style="display: inline-block;margin-left:8px;"
                              >
                              </el-rate>
                            </template>
                            <!-- 追评评分 !evaluationType -->
                            <template v-else>
                              <span
                                style="text-decoration: none;color: #f60;"
                                >{{
                                  row.scoreAppend
                                    ? row.scoreAppend.toFixed("1")
                                    : "5.0"
                                }}</span
                              >
                              <el-rate
                                v-model="row.scoreAppend"
                                disabled
                                style="display: inline-block;margin-left:8px;"
                              >
                              </el-rate>
                            </template>
                          </el-col>
                        </el-row>
                      </el-header>
                      <el-footer
                        height="32px"
                        style="max-height: 32px;padding: 6px 0px;line-height: 13px;overflow-y: scroll;"
                      >
                        <el-row>
                          <!-- evaluationTypes 首评内容 -->
                          <el-col v-if="+row.evaluationType" :span="24">
                            {{ row.content }}
                          </el-col>
                          <!-- !evaluationTypes 追评内容 -->
                          <el-col v-else :span="24">
                            {{ row.contentAppend }}
                          </el-col>
                        </el-row>
                      </el-footer>
                      <el-footer height="20px" style="padding: 0px;">
                        <el-row>
                          <!-- !evaluationAnonymous 实名时显示时间 -->
                          <el-col
                            v-if="row.evaluationAnonymous === '0'"
                            :span="6"
                          >
                            <!-- evaluationTypes 首评时间 -->
                            <span v-if="+row.evaluationType">{{
                              row.createDt
                            }}</span>
                            <!-- !evaluationTypes 追评时间 -->
                            <span v-else>{{ row.createTimeAppend }}</span>
                            <span
                              v-if="!+row.evaluationType"
                              class="evaluationTypes"
                              >[追加评论]</span
                            >
                          </el-col>
                        </el-row>
                      </el-footer>
                    </el-container>
                  </el-main>
                </el-container>
              </template>
            </ht-table-column>
          </ht-table>
        </el-row>
      </el-main>
    </el-container>
    <!-- 点将师服务项目 -->
    <dj-service-project
      ref="serviceProjects"
      @onConfirmRow="startDj"
    ></dj-service-project>
  </div>
</template>

<script>
import req from "@/request.js";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import FullCalendar from "vue-fullcalendar";
import utils from "@/utils.js";
import { filePreviewUrl } from "@/helper/tool.js";
import { mapState } from "vuex";
import moment from "moment"; //日期格式化插件
import deepmerge from "deepmerge";
import Permission from "@/mixins/permission.js";
import downloadAliyunFilesMixins from "@/mixins/downloadAliyunFiles.js";
import { OpImagePreview } from "@oppein/oppein-component";
import djServiceProject from "@/components/assp/djsSelect/components/djsServiceProject";
import OnChooseProject from "@/components/assp/djsSelect/components/chooseProject";
import authenticationList from "@/components/assp/djs/components/authenticationList";
import dj from "@/api/dj.js";
export default {
  name: "djsInfoGet",
  components: {
    HtSelectDic,
    FullCalendar,
    OpImagePreview,
    djServiceProject,
    authenticationList
  },
  mixins: [Permission, downloadAliyunFilesMixins],
  props: {
    dialogConfig: {
      type: Object,
      default: () => {}
    },
    isDialog: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      orgInfo: null,
      navgatorIndex: 0,
      navList: [
        {
          name: "个人简介",
          href: "#personal"
        },
        {
          name: "日程",
          href: "#programme"
        },
        {
          name: "评价",
          href: "#djsDealer"
        }
      ],
      selectConfig: {},
      curServiceData: {},
      djsDealerCommentsList: [],
      djFootprintList: [], // 点将足迹
      pageResult: {
        page: 1,
        pageSize: 10,
        total: 0
      },
      marketClassify: [],
      divisionList: [],
      djsList: [],
      isShowDjsDealer: false,
      userPhoto: "",
      brandCategorys: {
        "OP-ZZAO": {
          brand: "",
          category: "",
          name: "欧派-制造事业部"
        },
        "OP-JJYP0": {
          brand: "",
          category: "",
          name: "欧派-家居用品"
        },
        "OP-BNS0": {
          brand: "brand_baunis",
          category: "",
          name: "欧派-意大利miform整体家居"
        },
        "OP-RZ0": {
          brand: "brand_oppein",
          category: "category_qiangshi",
          name: "欧派-软装"
        },
        "OP-YG0": {
          brand: "brand_oppein",
          category: "category_yigui",
          name: "欧派-衣柜"
        },
        "OP-CG0": {
          brand: "brand_oppein",
          category: "category_chugui",
          name: "欧派-厨房"
        },
        "OB-OBL1": {
          brand: "brand_oboli",
          category: "",
          name: "欧派-欧铂丽"
        },
        "OP-DJG1": {
          brand: "",
          category: "",
          name: "整装大家居"
        },
        "OP-MM0": {
          brand: "brand_oboni",
          category: "category_mumen",
          name: "欧铂尼-木门"
        },
        "OP-WY0": {
          brand: "brand_oppein",
          category: "category_weiyu",
          name: "欧派-卫浴"
        },
        "OP-CXFZ0": {
          brand: "",
          category: "",
          name: "欧派-创新发展"
        },
        "OP-YXZNBM": {
          brand: "",
          category: "",
          name: "欧派-营销职能"
        },
        "OP-JSMC0": {
          brand: "brand_oppein",
          category: "category_jinshumenchuang",
          name: "欧铂尼-金属门窗"
        }
      },
      userWechatQRCode: "",
      djsId: "",
      dynamicTags: [],
      inputVisible: false,
      inputValue: "",
      data: { djsInfo: {}, djsCaseList: [], serviceItenVoList: [] },
      monthData: [],
      djsinfoParams: null
    };
  },
  computed: {
    markets() {
      const orgClassify = this.orgInfo.reduce((prev, cur) => {
        prev.push(cur.orgBelongMarketClassify);
        return prev;
      }, []);
      const marketsArray = Array.from(new Set(orgClassify));
      return marketsArray.join(",");
    },
    isYG() {
      return this.curServiceData.businessLineId === "OP-YG0";
    },
    ossPath() {
      return req.getContext().oss;
    },
    jobLevel: function() {
      if (this.curServiceData.businessLineId != undefined) {
        return (
          this.curServiceData.businessLineId + "_" + this.curServiceData.djType
        );
      } else {
        return "";
      }
    },
    speciality: function() {
      return utils.ZYDicKey(
        this.curServiceData.businessLineId,
        this.curServiceData.djType
      );
    },
    isDJG() {
      // 整装大家居
      return this.curServiceData.businessLineId === "OP-DJG1";
    },
    isDJGZDYXDJ() {
      // 整装大家居主动营销
      return (
        this.curServiceData.businessLineId === "OP-DJG1" &&
        this.curServiceData.djType === "ZDYXDJ"
      );
    },
    isDJGPXDJ() {
      // 整装大家居培训点将
      return (
        this.curServiceData.businessLineId === "OP-DJG1" &&
        this.curServiceData.djType === "PXDJ"
      );
    }
  },
  created() {
    this.initData();
  },
  mounted() {
    document
      .querySelector("#djsInfoWrap")
      .addEventListener("scroll", this.handleScroll);
  },
  methods: {
    formatDeptName(value) {
      return value ? value.split(",") : [];
    },
    djCheck(row) {
      const h = this.$createElement;
      if (this.data.djsInfo.existence === 0) {
        this.$message.warning("该点将师暂时无法提供服务，不可发起点将");
        return;
      }
      this.$store.dispatch("dj/djCheck").then(res => {
        if (res.code === "212008") {
          this.$msgbox({
            title: "",
            message: h("div", null, [
              h(
                "h3",
                { style: "text-indent:32px;" },
                "本商场有未评价的点将单，需评价才能发起点将。如当前账号有未评价的点将单，请您点击下方去评价按钮，去评价！"
              ),
              h(
                "p",
                { style: "color: gray;text-indent:30px;" },
                " 注：如本商场其他账号有未评价的点将单，请联系商场系统管理员admin，给admin权限，能查看该商场下全部未评价点将单！"
              )
            ]),
            showCancelButton: true,
            confirmButtonText: "去评价",
            cancelButtonText: "取消",
            beforeClose: (action, instance, done) => {
              if (action === "confirm") {
                this.$router.push({ name: "v-todo" }); // 待办页面
                done();
              } else {
                done();
              }
            }
          });
        } else if (
          this.curServiceData.djType === "JTCXMSDJ" &&
          !this.isDialog
        ) {
          // this.checkServiceProject(index);
          // this.currentIndex = index;
          // 服务项目弹窗
          this.$refs.serviceProjects.checkServiceProject(
            this.data.djsInfo,
            row
          );
        } else if (
          this.curServiceData.businessLineId === "OP-ZZAO" &&
          !this.isDialog
        ) {
          this.ZZdj(row);
        } else {
          this.startDj(row);
        }
      });
    },
    async ZZdj(row) {
      const projectDetail = await OnChooseProject({
        djsId: this.data.djsInfo.id,
        djType: this.curServiceData.djType,
        markets: this.markets
      });
      this.startDj(row, projectDetail);
    },
    onPreview(item) {
      let url = "";
      if (item.attachmentUrl) {
        url = item.attachmentUrl;
      } else {
        url = this.ossPath + item.filePath;
      }
      filePreviewUrl(url);
    },
    handleScroll() {
      let scrollTop = document.querySelector("#djsInfoWrap").scrollTop;
      // const domHeight = document.querySelector("#djsInfoWrap").clientHeight;
      // const personalTop = 40;
      const programmeTop = this.$refs.programme.getBoundingClientRect().top;
      // const djsDealerTop = this.$refs.djsDealer.getBoundingClientRect().top;
      if (scrollTop < programmeTop) {
        this.navgatorIndex = 0;
      } else if (scrollTop >= programmeTop && programmeTop >= 0) {
        this.navgatorIndex = 1;
      } else if (programmeTop < 0) {
        this.navgatorIndex = 2;
      }
    },
    toHref(href, index) {
      this.navgatorIndex = index;
      document.querySelector(href).scrollIntoView(true);
    },
    async initData() {
      let params = null;
      if (this.$route) {
        params = this.$route.params;
      } else {
        params = this.dialogConfig;
      }
      if (params) {
        this.selectConfig.whetherCrossRegional = params.whetherCrossRegional;
        this.selectConfig.whetherOverlap = params.whetherOverlap;
      }
      this.djsinfoParams = await this.$store.dispatch(
        "ucenterDic/actionDjsinfoParams",
        params
      );

      this.$store.dispatch("ucenterDic/loadMarketClassify").then(resp => {
        this.marketClassify = resp;
        // 过滤职能部门，并且加上 orgBelongMarketClassify 的值
        this.divisionList = this.marketClassify.reduce((prev, cur) => {
          if (cur.type === "business_division") {
            prev.push(cur.belongMarketClassify);
          }
          return prev;
        }, []);
      });

      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        res["djlx"].forEach(item => {
          this.djsList[item.key] = item.name;
        });
      });
      this.djsId = this.djsinfoParams.id;

      if (this.djsId) {
        this.isShowDjsDealer = true;
        let url =
          window.context.portal +
          "/assp/djsInfo/v1/getJson?id=" +
          this.djsId +
          "&associated=true";
        req.get(url).then(res => {
          if (!res.status) return;
          if (res.data.djsInfo.goodServiceItem) {
            this.dynamicTags = res.data.djsInfo.goodServiceItem.split(",");
          }
          this.data = res.data;
          this.userPhoto = this.data.djsInfo.photo
            ? req.getContext().oss + this.data.djsInfo.photo
            : "/img/u833.png";
          if (this.data.djsInfo.selfIntroduction) {
            var selfIntroList = JSON.parse(this.data.djsInfo.selfIntroduction);
            if (selfIntroList && selfIntroList[0]) {
              if (!this.data.attachmentList)
                this.data.attachmentList = selfIntroList;
              else this.data.attachmentList.unshift(selfIntroList[0]);
            }
          }
          this.userWechatQRCode =
            this.data.djsInfo.wechatQrCode == undefined ||
            this.data.djsInfo.wechatQrCode == ""
              ? "/img/u836.png"
              : req.getContext().oss + this.data.djsInfo.wechatQrCode;
          // 处理 案例图片素材，json转数组
          this.data.djsCaseList.map(item => {
            item.caseMaterials = this.formatFilePath(item.caseMaterials);
            return item;
          });
          var djsServiceInfoList = this.data.djsInfo.djsServiceInfoList || [];
          var orgBelongMarketClassify = this.djsinfoParams.selectClassify
              .orgBelongMarketClassify,
            djType = this.djsinfoParams.selectDjType.key;
          for (let i = 0; i < djsServiceInfoList.length; i++) {
            if (
              djsServiceInfoList[i].businessLineId == orgBelongMarketClassify &&
              djsServiceInfoList[i].djType == djType
            ) {
              this.curServiceData = djsServiceInfoList[i];
              this.curServiceData.serviceItemVoList = [];
              break;
            }
          }
          this.getOrgInfo(); // 根据点将师事业部去查经销商信息
          this.getServiceItemVoList(this.curServiceData);
          if (this.curServiceData.businessLineId === "OP-DJG1") {
            // 获取点将足迹
            this.getDjFootprint(
              this.djsId,
              this.curServiceData.djType,
              this.curServiceData.businessLineId
            );
          }
        });
      }
    },
    getServiceItemVoList(curServiceData) {
      let data = {
        businessLineId: this.curServiceData.businessLineId,
        djType: this.curServiceData.djType,
        djsId: this.data.djsInfo.id,
        isFilter: true
      };
      if (this.isDialog && this.dialogConfig.ORG_ID_) {
        data.orgNo = this.dialogConfig.ORG_ID_;
      }
      req
        .post("${portal}/assp/djsServiceItems/v1/getListByDjsAndDjType", data)
        .then(res => {
          if (res && res.data && res.data.rows) {
            curServiceData.serviceItemVoList = res.data.rows;
            this.curServiceData = curServiceData;
          }
        });
    },
    getDjFootprint(djsId, djsType, businessOnlineId) {
      // 点将足迹
      let url = window.context.portal + "/assp/djApplyBase/v1/getDjFootprint";
      req.post(url, { djsId, djsType, businessOnlineId }).then(res => {
        if (res.status) {
          this.djFootprintList = res.data;
        }
      });
    },
    downloadFile(tag) {
      // req.downloadFile(req.getContext().oss + tag.filePath, tag.fileName);
      let fileData = {
        path: tag.filePath,
        type: tag.extName,
        name: tag.fileName
      };
      this.downLoadItem(fileData);
    },
    formatFilePath(array) {
      if (array) {
        return JSON.parse(array);
      }
      return [];
    },
    getOrgInfo() {
      const user = JSON.parse(sessionStorage.getItem("currentUser"));
      let orgBelongMarketClassify = JSON.parse(
        JSON.stringify(this.curServiceData.businessLineId)
      );
      if (this.divisionList.includes(this.curServiceData.businessLineId)) {
        orgBelongMarketClassify = ""; // 职称部门的经销商信息查询不传事业线参数
      }
      // FIXME: 这里存在多品牌品类的问题，后续要改成交互选择
      // let brandCategory = this.brandCategorys[this.data.djsInfo.businessLineId];
      let url =
        "${ucenterapi}/internal/org/getOrgBrandListByOrgId?orgId=" +
        user.attributes.orgId +
        // "&orgBrand=" +
        // brandCategory.brand +
        // "&orgCategory=" +
        // brandCategory.category +
        "&orgBelongMarketClassify=" +
        orgBelongMarketClassify;
      this.$http.get(url).then(response => {
        if (response.data.status) {
          const orgInfo = response.data.data || [];
          this.orgInfo = orgInfo.filter(item => item.orgForbiddenStatus == 0);
        }
      });
    },
    async getBoData() {
      let queryOb = {};
      let djs = this.data.djsInfo;
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      // 是否跨区域点将
      queryOb["whetherCrossRegional"] = this.selectConfig.whetherCrossRegional;
      //是否重叠点将
      queryOb["whetherOverlap"] = this.selectConfig.whetherOverlap;
      queryOb["user"] = user;

      let res = await this.$store.dispatch("ucenterDic/actionLoadBpmDic");
      if (res) {
        if (this.curServiceData.speciality) {
          const key = utils.ZYDicKey(
            this.curServiceData.businessLineId,
            this.curServiceData.djType
          );
          let specialityList = res[key] || [];
          let item = specialityList.find(v => {
            return v.key == this.curServiceData.speciality;
          });
          if (item) {
            this.curServiceData.specialityValue = item.name;
          }
        }

        if (this.curServiceData.jobLevel) {
          let key =
            this.curServiceData.businessLineId +
            "_" +
            this.curServiceData.djType;
          let jobLevelList = res[key];
          let item = jobLevelList.find(v => {
            return v.key == this.curServiceData.jobLevel;
          });
          if (item) {
            this.curServiceData.jobLevelValue = item.name;
          }
        }
      }

      queryOb["djs"] = Object.assign({}, djs, this.curServiceData);
      queryOb["djs"].id = this.curServiceData.djsId;
      queryOb["djType"] = {
        name: this.djsList[this.curServiceData.djType],
        key: this.curServiceData.djType
      };
      if (
        user.attributes.departmentType != "oppein" &&
        (!this.orgInfo || !this.orgInfo[0])
      ) {
        this.$message.warning("该商场无经营权，请联系管理员！");
        return false;
      }
      if (
        this.curServiceData.businessLineId == "OP-CG0" &&
        !["ZSSJDJ", "PMSJDJ"].includes(this.curServiceData.djType)
      ) {
        if (await dj.hasFlowByNodeId(user.attributes.departmentNo)) {
          this.$alert(
            "您有在途的欧派营销第二事业部项目制点将流程在第三节点未通过，不可发起点将！请联系商场管理员！",
            "提示",
            {
              confirmButtonText: "确定",
              showClose: false,
              type: "warning"
            }
          );
          return false;
        }
      }
      queryOb["org"] = this.orgInfo[0];
      return queryOb;
    },

    async startDj(row, project) {
      // 整装大家居 培训点将 要求岗位必填
      // if (this.isDJGPXDJ && !this.data.djsInfo.positionName) {
      //   this.$message.warning("没有配置岗位，请联系管理员！");
      //   return;
      // }

      if (this.curServiceData.canStartFlow != "1") {
        this.$message.warning("该点将师不可选择，请联系管理员！");
        return;
      }

      // const containSpecial = this.specialityList.some(_ => { return _.spec === this.data.djsInfo.speciality })
      if (
        utils.judgeSpeciality(
          this.curServiceData.businessLineId,
          this.curServiceData.djType
        ) &&
        !this.curServiceData.speciality
      ) {
        this.$message.warning("没有配置专业，请联系管理员！");
        return;
      }
      if (
        utils.judgeJobLevel(
          this.curServiceData.businessLineId,
          this.curServiceData.djType
        ) &&
        !this.curServiceData.jobLevel
      ) {
        this.$message.warning("没有配置职称，请联系管理员！");
        return;
      }
      let boData = await this.getBoData();
      if (!boData) return;
      boData["serviceItemId"] = row.id;
      boData["serviceItem"] = row;
      let brandCategory = this.brandCategorys[
        this.curServiceData.businessLineId
      ];
      boData["brandCategory"] = brandCategory;
      // 服务项目
      if (project) {
        boData["serviceProject"] = project;
      }
      if (boData.djs && boData.djs.refDepartment) {
        boData.djs.refDepartment = utils.getRefDepartmentName(boData.djs);
      }
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(boData))
      );
      if (row.flowDefId) {
        this.$router.push({
          path: "/agentStart/" + row.flowDefId + "/0"
        });
      } else {
        this.$http
          .post("${portal}/assp/flowSelect/v1/getList", {
            businessOnlineId: this.curServiceData.businessLineId,
            djType: this.curServiceData.djType
          })
          .then(res => {
            if (res.data.status) {
              let flowSelect = res.data.data[0] || {};
              this.$router.push({
                path: "/agentStart/" + flowSelect.flowDefId + "/0"
              });
            }
          });
      }
    },
    back() {
      let query = deepmerge({}, this.djsinfoParams.query, { clone: true });
      let selectClassify = deepmerge({}, this.djsinfoParams.selectClassify, {
        clone: true
      });
      let selectDjType = deepmerge({}, this.djsinfoParams.selectDjType, {
        clone: true
      });
      let obj = {
        name: "djsSelectList",
        params: {
          query: query,
          selectClassify: selectClassify,
          selectDjType: selectDjType
        }
      };
      this.$router.push(obj);
    },
    loadData(param, cb) {
      let postData = param;
      postData.querys[0].property = "djs_id";
      postData.sorter[0].property = "create_time";
      req
        .post("${portal}/assp/djsComment/v1/getDjsCommentList", postData)
        .then(response => {
          this.djsDealerCommentsList = response.data.data.rows;
          this.pageResult = {
            page: response.data.data.page,
            pageSize: response.data.data.pageSize,
            total: response.data.data.total
          };
        })
        .finally(() => cb());
    },
    // 选择月份
    async changeMonth(start, end, current) {
      this.monthData = [];
      let params = null;
      if (this.$route) {
        params = this.$route.params;
      } else {
        params = this.dialogConfig;
      }
      this.djsinfoParams = await this.$store.dispatch(
        "ucenterDic/actionDjsinfoParams",
        params
      );
      let djsId = this.djsinfoParams.id;
      let url =
        window.context.portal +
        "/assp/djsSchedule/v1/getListByDjsId?djsId=" +
        djsId +
        "&startDate=" +
        current;
      req.get(url).then(res => {
        let list = res.data;
        list.forEach(item => {
          this.monthData.push({
            title: item.desc,
            cssClass: item.status === "end" ? "gray" : "",
            start: moment(item.startTime).format("YYYY-MM-DD"),
            end: moment(item.endTime).format("YYYY-MM-DD")
          });
        });
      });
    },
    getImgSrc(src) {
      if (src) {
        return req.getContext().oss + src;
      }
      return "/img/u833.png";
    },
    // 点击事件
    eventClick(event, jsEvent, pos) {
      console.log("eventClick", event, jsEvent, pos);
    },
    // 点击当天
    dayClick(day, jsEvent) {
      console.log("dayClick", day, jsEvent);
      this.$router.push({
        name: "pointGeneralRecord",
        query: { id: this.djsId, name: this.data.djsInfo.fullName }
      });
    },
    // 查看更多
    moreClick(day, events, jsEvent) {
      console.log("moreCLick", day, events, jsEvent);
    }
  },
  beforeRouteEnter(to, from, next) {
    next(vm => {
      // this.initData();
    });
  },
  beforeRouteUpdate(to, from, next) {
    // 在当前路由改变，但是该组件被复用时调用
    // 举例来说，对于一个带有动态参数的路径 /foo/:id，在 /foo/1 和 /foo/2 之间跳转的时候，
    // 由于会渲染同样的 Foo 组件，因此组件实例会被复用。而这个钩子就会在这个情况下被调用。
    // 可以访问组件实例 `this`
    next(vm => {
      this.initData();
    });
  }
};
</script>

<style lang="scss" scoped>
.full-calendar-wrap {
  ::v-deep .full-calendar-body .dates .week-row .day-cell.today {
    background-color: yellow;
  }
}
.wrap {
  height: calc(100vh - 188px);
  overflow: scroll;
  ::v-deep .gray {
    background-color: #f2f2f2 !important;
  }
}
.full-name {
  h3 {
    font-size: 18px;
    margin: 10px 0;
    small {
      margin-left: 30px;
      color: #02a7f0;
    }
  }
}
.info-title {
  padding-left: 15px;
  padding-bottom: 5px;
  border-bottom: 2px solid #ccc;
}
.info-title-orange {
  border-bottom: 2px solid orange;
  span {
    display: inline-block;
    padding: 3px 28px;
    background-color: orange;
    color: #fff;
  }
  .tips {
    display: inline-block;
    color: red;
    font-size: 12px;
    margin: 0;
    margin-left: 15px;
  }
}
.case-img-wrap {
  display: inline-block;
  width: 54px;
  height: 54px;
  overflow: hidden;
  position: relative;
  margin-right: 5px;
  background-color: #fffbf6;
  .el-button {
    position: absolute;
    top: 0;
    right: 0;
    z-index: 9;
    border: none;
    background-color: transparent;
    padding: 5px;
    color: orange;
  }
}
.nav-header {
  display: flex;
  text-align: center;
  justify-content: space-around;
  li {
    flex: 1;
    a {
      display: inline-block;
      width: 100%;
      color: #666;
      padding: 5px;
      cursor: pointer;
      border-bottom: 2px solid #666;
      &.active {
        border-color: orange;
        color: orange;
      }
    }
  }
}
.headDiv {
  border-width: 0px;
  background-color: rgba(255, 255, 255, 0);
  font-family: "PingFang-SC-Bold", "PingFang SC Bold", "PingFang SC";
  font-weight: 700;
  font-style: normal;
  font-size: 16px;
}

body > .el-container {
  margin-bottom: 40px;
}

.el-container:nth-child(5) .el-aside,
.el-container:nth-child(6) .el-aside {
  line-height: 260px;
}

.el-container:nth-child(7) .el-aside {
  line-height: 320px;
}

.headFont {
  margin-right: 10px;
  font-family: PingFang-SC-Regular, "PingFang SC";
  font-weight: 400;
  font-style: normal;
  font-size: 12px;
  color: rgb(174, 174, 174);
}
.otherFileSmall {
  display: flex;
  height: 54px;
  justify-items: center;
  align-content: center;
  a {
    font-size: 12px;
    display: block;
    cursor: pointer;
    text-align: center;
    flex: 1;
    line-height: 54px;
    background: #f8f8f8;
  }
}
.otherFile {
  display: flex;
  height: 450px;
  justify-items: center;
  align-content: center;
  a {
    display: block;
    cursor: pointer;
    text-align: center;
    flex: 1;
    line-height: 450px;
    background: #f8f8f8;
  }
}
.evaluationTypes {
  color: red;
  margin-left: 5px;
}
.empty {
  display: flex;
  height: 450px;
  justify-content: center;
  background: #dcdcdc;
  align-items: center;
}
</style>
