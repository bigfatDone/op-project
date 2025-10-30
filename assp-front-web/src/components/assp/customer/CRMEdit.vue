<template>
  <div v-loading="fullscreenLoading">
    <el-form
      label-position="right"
      label-width="120px"
      :rules="rules"
      ref="ruleForm"
      :model="data"
    >
      <el-container>
        <el-header
          style="padding: 10px 0px;background-color: #F2F2F2;"
          height="50px"
        >
          <span
            style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
          >
            客户基本资料</span
          >
          <div style="float: right">
            <el-button
              type="primary"
              size="mini"
              style="margin-right: 20px"
              icon="el-icon-success"
              @click="save"
            >
              保存
            </el-button>
            <el-button
              size="mini"
              icon="el-icon-back"
              @click="$router.push('/CRMList')"
            >
              返回
            </el-button>
          </div>
        </el-header>
        <el-main>
          <el-row>
            <el-col :span="9">
              <el-form-item label="姓名" prop="fullName">
                <ht-input v-model="data.fullName"></ht-input>
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="联系电话" prop="phone">
                <el-input v-model="data.phone"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="性别">
                <ht-select
                  :options="[
                    { key: 'MALE', value: '男' },
                    { key: 'FEMALE', value: '女' }
                  ]"
                  v-model="data.sex"
                ></ht-select>
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="学历">
                <ht-select
                  :options="[
                    { key: '本科以上', value: '本科以上' },
                    { key: '本科', value: '本科' },
                    { key: '专科', value: '专科' },
                    { key: '专科以下', value: '专科以下' }
                  ]"
                  v-model="data.education"
                ></ht-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="身份证号码" prop="idCardNo">
                <ht-input v-model="data.idCardNo"></ht-input>
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="年龄">
                <ht-input v-model="data.age" type="numbe" :min="0">
                  <template slot="append"
                    >岁</template
                  >
                </ht-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="邮箱">
                <ht-input v-model="data.email"></ht-input>
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="所在城市">
                <el-row :gutter="3">
                  <el-col :span="10">
                    <ht-select
                      v-model="data.provinceCode"
                      :options="provinceList"
                      placeholder="请选择省"
                      :props="{ key: 'code', value: 'name' }"
                      @change="setValue($event, provinceList, 'province')"
                    ></ht-select>
                  </el-col>
                  <el-col :span="10">
                    <ht-select
                      v-model="data.cityCode"
                      :options="cityList"
                      placeholder="请选择市"
                      :props="{ key: 'code', value: 'name' }"
                      @change="setValue($event, cityList, 'city')"
                    ></ht-select>
                  </el-col>
                </el-row>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="联系地址">
                <ht-input v-model="data.contactAddress"></ht-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-main>
      </el-container>
      <el-container>
        <el-header
          style="padding: 10px 0px;background-color: #F2F2F2;"
          height="50px"
        >
          <span
            style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
          >
            客户加盟信息</span
          >
        </el-header>
        <el-main>
          <el-row :gutter="0">
            <el-col :span="5">
              <el-form-item label="投资城市" prop="investmentProvinceCode">
                <ht-select
                  v-model="data.investmentProvinceCode"
                  :options="provinceList"
                  placeholder="请选择省"
                  :props="{ key: 'code', value: 'name' }"
                  @change="setValue($event, provinceList, 'investmentProvince')"
                ></ht-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label-width="5px" prop="investmentCityCode">
                <ht-select
                  v-model="data.investmentCityCode"
                  :options="investmentCityList"
                  placeholder="请选择地级市"
                  :props="{ key: 'code', value: 'name' }"
                  @change="
                    setValue($event, investmentCityList, 'investmentCity')
                  "
                ></ht-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label-width="5px">
                <ht-select
                  v-model="data.investmentCountyLevelCode"
                  :options="investmentCountyLevelList"
                  placeholder="请选择县"
                  :props="{ key: 'code', value: 'name' }"
                  @change="
                    setValue(
                      $event,
                      investmentCountyLevelList,
                      'investmentCountyLevel'
                    )
                  "
                ></ht-select>
              </el-form-item>
            </el-col>
            <el-col :span="4">
              <el-form-item label-width="5px">
                <ht-select
                  v-model="data.investmentCountryLevelCode"
                  :options="investmentCountryLevelList"
                  placeholder="请选择乡"
                  :props="{ key: 'code', value: 'name' }"
                  @change="
                    setValue(
                      $event,
                      investmentCountryLevelList,
                      'investmentCountryLevel'
                    )
                  "
                ></ht-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="招商区域" prop="investmentPromotionArea">
                <ht-select
                  v-model="data.investmentPromotionArea"
                  :options="promotionAreaList"
                  placeholder="请选择招商区域"
                  clearable
                >
                  <template slot-scope="{ options }">
                    <el-option
                      v-for="item in options"
                      :key="item.orgMarketInvestmentAreaId"
                      :value="item.orgMarketInvestmentAreaId"
                      :label="
                        item.orgMarketInvestmentAreaName +
                          ' ' +
                          ' ' +
                          item.orgMarketInvestmentAreaBusinessCode
                      "
                    >
                    </el-option>
                  </template>
                </ht-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="市场级别">
                <ht-select
                  :options="marketLevelList"
                  v-model="data.marketLevel"
                ></ht-select>
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="欲投资品类" prop="category">
                <span v-for="item in selectCategory">
                  {{ item | format(marketClassify) }};
                </span>
                <el-button
                  size="mini"
                  @click="categoryDialogVisible = true"
                  v-if="data.id"
                  >推荐其他品类
                </el-button>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="6">
              <el-form-item label="经营模式">
                <ht-input v-model="data.managementModel"></ht-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="合作人数">
                <ht-input v-model="data.numberOfCooperators">
                  <template slot="append"
                    >人</template
                  >
                </ht-input>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="本人持股比例">
                <ht-input v-model="data.shareholdingRatio">
                  <template slot="append"
                    >%</template
                  >
                </ht-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-form-item label="目前经营品类">
              <el-checkbox-group v-model="data.currentBusinessCategoryList">
                <el-checkbox
                  v-for="item in currentBusinessCategoryList"
                  :label="item.key"
                  :key="item.key"
                  >{{ item.name }}
                </el-checkbox>
              </el-checkbox-group>
            </el-form-item>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="职业">
                <ht-select
                  :options="occupationList"
                  v-model="data.occupation"
                ></ht-select>
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="客户资质">
                <ht-input
                  v-model="data.customerQualification"
                  placeholder="输入非负数，支持小数点后2位"
                ></ht-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-form-item label="招商联系人">
              <span style="text-decoration:none;">{{ businessContact }}</span>
            </el-form-item>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="录入类型">
                <HtSelectDic
                  v-model="data.type"
                  dickey="typeKey"
                  placeholder="请选择录入类型"
                  permission="r"
                  style="display: inline-block;"
                />
                <span v-if="data.type == 'glylr'" style="margin-left: 5px;"
                  >{{ data.createName }}-{{ data.createAccount }}</span
                >
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="来源渠道">
                <HtSelectDic
                  v-model="data.channel"
                  dickey="channelKey"
                  placeholder="请选择来源渠道"
                  permission="r"
                  style="display: inline-block;"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-form-item label="工作/经商经历">
              <el-row>
                <el-col :span="15">
                  <div class="my_table">
                    <el-table
                      :data="data.opCustomerExperienceList"
                      :show-header="false"
                    >
                      <el-table-column prop="date" label="时间" width="200">
                        <template v-slot="{ row }">
                          {{ row.startDate | dataFormat("YYYY-MM-DD") }}~{{
                            row.endDate | dataFormat("YYYY-MM-DD")
                          }}
                        </template>
                      </el-table-column>
                      <el-table-column prop="operator">
                        <template v-slot="{ row }">
                          单位:{{ row.company }}
                        </template>
                      </el-table-column>
                      <el-table-column prop="operation" width="180">
                        <template v-slot="{ row }">
                          职务:{{ row.job }}
                        </template>
                      </el-table-column>
                      <el-table-column width="180">
                        <template slot-scope="scope">
                          <el-button
                            type="text"
                            style="margin-left: 5px"
                            @click="
                              editOpCustomerExperience(scope.row, scope.$index)
                            "
                            >编辑</el-button
                          >
                          <el-button
                            type="text"
                            @click="
                              data.opCustomerExperienceList.remove(scope.row)
                            "
                            >删除</el-button
                          >
                        </template>
                      </el-table-column>
                    </el-table>
                  </div>
                </el-col>
              </el-row>
              <el-row>
                <el-button
                  type="primary"
                  size="mini"
                  icon="el-icon-plus"
                  @click="
                    dialogVisible = true;
                    opCustomerExperience = {
                      startDate: '',
                      endDate: ''
                    };
                    index = -1;
                  "
                  >添加
                </el-button>
              </el-row>
            </el-form-item>
          </el-row>
        </el-main>
      </el-container>
      <el-container>
        <el-header
          style="padding: 10px 0px;background-color: #F2F2F2;"
          height="50px"
        >
          <span
            style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
          >
            招商跟进信息</span
          >
        </el-header>
        <el-main>
          <el-row>
            <el-col :span="9">
              <el-form-item label="招商类型">
                <HtSelectDic
                  v-model="data.investmentType"
                  dickey="investmentType"
                  placeholder="请选择招商类型"
                  style="display: inline-block;"
                />
              </el-form-item>
            </el-col>
            <el-col :span="9">
              <el-form-item label="加盟成功日期">
                <ht-date
                  v-model="data.successfulDateOfJoin"
                  format="yyyy-MM-dd"
                  value-format="yyyy-MM-dd HH:mm:ss"
                ></ht-date>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="9">
              <el-form-item label="跟进状态">
                <HtSelectDic
                  v-model="data.followUpStatus"
                  dickey="followUpStatus"
                  placeholder="请选择跟进状态"
                  style="display: inline-block;"
                />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row style="margin-top: 10px;" v-if="data.id">
            <el-form-item label="跟进信息">
              <el-row>
                <el-col :span="15">
                  <div class="my_table none_table">
                    <el-table :data="data.opFollowUpInfoList">
                      <el-table-column prop="date" label="跟进时间" width="200">
                        <template v-slot="{ row }">
                          {{ row.createTime | dataFormat }}
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="followUpPerson"
                        label="跟进人"
                        width="120"
                      ></el-table-column>
                      <el-table-column label="语音备注" width="80">
                        <template v-slot="{ row }">
                          <img
                            @click="playFile(row.voiceNotes)"
                            src="/img/play.png"
                          />
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="date"
                        label="下次跟进日期"
                        width="200"
                      >
                        <template v-slot="{ row }">
                          {{ row.nextFollowUpDate | dataFormat("YYYY-MM-DD") }}
                        </template>
                      </el-table-column>
                      <el-table-column
                        prop="followUpRemark"
                        label="跟进说明"
                      ></el-table-column>
                    </el-table>
                  </div>
                </el-col>
              </el-row>
              <el-row>
                <el-button
                  type="primary"
                  size="mini"
                  @click="
                    urgingObj = { nextFollowUpDate: '', urgingContent: '' };
                    urgingDialogVisible = true;
                  "
                >
                  催办
                </el-button>
              </el-row>
            </el-form-item>
          </el-row>
        </el-main>
      </el-container>
      <span
        style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
      >
        相关附件</span
      >
      <el-divider style="margin: 10px 0px;"></el-divider>
      <el-row>
        <el-col :span="15">
          <el-table :data="data.relatedAttachmentsList" border>
            <el-table-column type="index" width="50" label="序号" />
            <el-table-column label="附件名称">
              <template v-slot="{ row }">
                <el-row>
                  <el-col :span="16">
                    <span
                      style="text-decoration:none;font-size: 12px;text-align: left;"
                      >&nbsp;{{ row.fileName }}&nbsp;
                    </span>
                    <span
                      style="text-decoration:none;color:#BCBCBC;font-size: 12px;text-align: left;"
                      >{{ row.size }}</span
                    >
                  </el-col>
                  <el-col :span="8">
                    <el-button
                      size="small"
                      icon="el-icon-delete"
                      type="primary"
                      plain
                      @click="removeFile(row)"
                      >删除
                    </el-button>
                    <el-button
                      size="small"
                      icon="el-icon-download"
                      type="success"
                      plain
                      @click="downloadFile(row)"
                      >下载
                    </el-button>
                  </el-col>
                </el-row>
              </template>
            </el-table-column>
            <el-table-column prop="createName" label="上传人" width="100" />
            <el-table-column prop="operation" label="上传时间" width="200">
              <template v-slot="{ row }">
                {{ row.createTime | dataFormat }}
              </template>
            </el-table-column>
          </el-table>
          <HtFileUpload
            uploadType="OpCustomerRelatedAttachments"
            name="添加附件"
            @uploadSuccess="uploadSuccess"
          ></HtFileUpload>
        </el-col>
      </el-row>
      <div class="my_table none_table" style="margin-top: 10px;">
        <span
          style="font-family: 'Arial';  font-weight: 400; font-style: normal; font-size: 16px;"
        >
          历史操作记录</span
        >
        <el-divider></el-divider>
        <el-table :data="data.opOperationRecordList">
          <el-table-column prop="date" label="时间" width="180">
            <template v-slot="{ row }">
              {{ row.createTime | dataFormat }}
            </template>
          </el-table-column>
          <el-table-column prop="operator" label="操作者" width="100" />
          <el-table-column prop="operation" label="操作" width="300" />
        </el-table>
      </div>
    </el-form>
    <el-dialog
      destroy-on-close
      :visible.sync="dialogVisible"
      title="添加工作/经商经历"
    >
      <el-form
        label-position="right"
        ref="dialogForm"
        :model="opCustomerExperience"
        :rules="dialogRules"
        label-width="100px"
      >
        <el-form-item label="开始时间" prop="startDate">
          <el-date-picker
            v-model="opCustomerExperience.startDate"
            type="date"
            placeholder="选择日期"
            format="yyyy-MM-dd"
            :picker-options="pickerOptions"
            value-format="yyyy-MM-dd HH:mm:ss"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="结束时间" prop="endDate">
          <el-date-picker
            v-model="opCustomerExperience.endDate"
            type="date"
            placeholder="选择日期"
            format="yyyy-MM-dd"
            :picker-options="pickerOptions"
            value-format="yyyy-MM-dd HH:mm:ss"
          ></el-date-picker>
        </el-form-item>
        <el-form-item label="单位">
          <ht-input
            v-model="opCustomerExperience.company"
            style="display:inline-block;"
          ></ht-input>
        </el-form-item>
        <el-form-item label="职务">
          <ht-input
            v-model="opCustomerExperience.job"
            style="display:inline-block;"
          ></ht-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="dialogVisibleOk">确 定</el-button>
        <el-button @click="dialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>

    <el-dialog
      destroy-on-close
      :visible.sync="categoryDialogVisible"
      title="推荐其它品类"
    >
      <el-tree
        :data="treeData"
        :props="{ label: 'name', children: 'children' }"
        show-checkbox
        ref="tree"
        node-key="key"
      >
      </el-tree>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="categoryDialogOk">确 定</el-button>
        <el-button @click="categoryDialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>

    <el-dialog
      destroy-on-close
      :visible.sync="urgingDialogVisible"
      title="创建催办提醒"
    >
      <el-form
        label-position="right"
        ref="urgingForm"
        :model="urgingObj"
        :rules="urgingRules"
        label-width="130px"
      >
        <el-form-item label="下次跟进日期" prop="nextFollowUpDate">
          <ht-date
            v-model="urgingObj.nextFollowUpDate"
            format="yyyy-MM-dd"
            value-format="yyyy-MM-dd HH:mm:ss"
          ></ht-date>
        </el-form-item>
        <el-form-item label="催办内容" prop="urgingContent">
          <el-input
            type="textarea"
            :rows="4"
            placeholder="请输入内容"
            v-model="urgingObj.urgingContent"
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="urgingDialogOk">确 定</el-button>
        <el-button @click="urgingDialogVisible = false">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import CurrentUser from "@/currentUser.js";
import req from "@/request.js";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";
import utils from "@/utils.js";
import deepmerge from "deepmerge";
export default {
  name: "CRMEdit",
  components: { HtSelectDic, HtFileUpload },
  data() {
    var validateIdCardNo = (rule, value, callback) => {
      if (value) {
        var reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
        if (reg.test(value) === false) {
          callback(new Error("身份证不合法"));
        }
      } else {
        callback();
      }
    };
    let checkPhone = (rule, value, callback) => {
      let reg = /^1[345789]\d{9}$/;
      if (!reg.test(value)) {
        callback(new Error("请输入11位手机号"));
      } else {
        callback();
      }
    };
    return {
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() > Date.now();
        }
      },
      promotionAreaList: [],
      occupationList: [
        { key: "私营业主", value: "私营业主" },
        { key: "经销商", value: "经销商" },
        {
          key: "公务员",
          value: "公务员"
        },
        { key: "个体户", value: "个体户" },
        { key: "企业中高层管理者", value: "企业中高层管理者" },
        {
          key: "企业职员",
          value: "企业职员"
        },
        { key: "其他", value: "其他" }
      ],
      marketLevelList: [
        { key: "A1", value: "A1" },
        { key: "A2", value: "A2" },
        { key: "B1", value: "B1" },
        { key: "B2", value: "B2" },
        { key: "B3", value: "B3" },
        { key: "C1", value: "C1" },
        { key: "C2", value: "C2" },
        { key: "C3", value: "C3" },
        { key: "C4", value: "C4" }
      ],
      marketClassify: [],
      provinceList: [],
      cityList: [],
      data: { currentBusinessCategoryList: [] },
      fullscreenLoading: false,
      investmentCityList: [],
      investmentCountyLevelList: [],
      investmentCountryLevelList: [],
      currentBusinessCategoryList: [],
      rules: {
        fullName: [{ required: true, message: "请输入姓名", trigger: "blur" }],
        phone: [
          { required: true, message: "请输入联系电话", trigger: "blur" },
          {
            type: "number",
            validator: checkPhone,
            message: "请输入11位有效手机号号码",
            trigger: ["blur", "change"]
          }
        ],
        idCardNo: [
          {
            pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
            message: "身份证不合法",
            trigger: ["blur", "change"],
            required: false
          }
          // { validator: validateIdCardNo, trigger: ["blur", "change"] }
        ],
        investmentProvinceCode: [
          { required: true, message: "省级必填", trigger: "change" }
        ],
        investmentCityCode: [
          { required: true, message: "地级必填", trigger: "change" }
        ],
        category: [
          { required: true, message: "欲投资品类必填", trigger: "blur" }
        ],
        investmentPromotionArea: [
          { required: false, message: "请选择招商区域", trigger: "change" }
        ]
      },
      dialogRules: {
        startDate: [
          {
            required: true,
            validator: this.startDate,
            trigger: ["blur", "change"]
          }
        ],
        endDate: [
          {
            required: true,
            validator: this.endDate,
            trigger: ["blur", "change"]
          }
        ]
      },
      urgingRules: {
        nextFollowUpDate: [
          { required: true, message: "下次跟进日期必填", trigger: "blur" }
        ],
        urgingContent: [
          { required: true, message: "跟进内容必填", trigger: "blur" }
        ]
      },
      selectCategory: [],
      opCustomerExperience: { startDate: "", endDate: "" },
      index: -1,
      dialogVisible: false,
      urgingDialogVisible: false,
      urgingObj: { nextFollowUpDate: "", urgingContent: "" },
      businessContact: "",
      categoryDialogVisible: false
    };
  },
  watch: {
    "data.successfulDateOfJoin": function(newVal) {
      if (newVal) {
        this.rules.investmentPromotionArea[0].required = true;
      } else {
        this.rules.investmentPromotionArea[0].required = false;
      }
    },
    "data.provinceCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.cityList = await this.selectChange(newVal);
        this.isClean(this.cityList, "city", "cityCode");
      }
    },
    "data.investmentProvinceCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.investmentCityList = await this.selectChange(newVal);
        this.isClean(
          this.investmentCityList,
          "investmentCity",
          "investmentCityCode"
        );
      }
    },
    "data.investmentCityCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.getPromotionAreaList(newVal);
        this.investmentCountyLevelList = await this.selectChange(newVal);
        this.isClean(
          this.investmentCountyLevelList,
          "investmentCountyLevel",
          "investmentCountyLevelCode"
        );
        if (newVal) {
          let obj = {
            cityCode: newVal,
            provinceCode: this.data.investmentProvinceCode,
            categoryList: [this.data.distributionCategory]
          };
          this.getBusinessContact(obj);
        }
      }
    },
    "data.investmentCountyLevelCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.getPromotionAreaList(newVal);
        this.investmentCountryLevelList = await this.selectChange(newVal);
        this.isClean(
          this.investmentCountryLevelList,
          "investmentCountryLevel",
          "investmentCountryLevelCode"
        );
      }
    },
    "data.investmentCountryLevelCode": async function(newVal, oldVal) {
      if (newVal != oldVal) {
        this.getPromotionAreaList(newVal);
      }
    }
  },
  computed: {
    treeData: function() {
      return this.marketClassify.filter(
        item => this.selectCategory.indexOf(item.key) == -1
      );
    }
  },
  created() {
    this.init();
    if (this.$route.params.id) {
      this.getJson(this.$route.params.id);
    } else if (this.$route.params.distributionCategory) {
      let distributionCategory = this.$route.params.distributionCategory;
      this.data = {
        opCustomerExperienceList: [],
        opFollowUpInfoList: [],
        currentBusinessCategoryList: [],
        relatedAttachmentsList: [],
        provinceCode: "",
        cityCode: "",
        investmentProvinceCode: "",
        investmentCityCode: "",
        investmentCountyLevelCode: "",
        type: "glylr",
        channel: "rglr",
        investmentCountryLevelCode: ""
      };
      this.data.category = distributionCategory.key;
      this.data.distributionCategory = distributionCategory.key;
      this.selectCategory = [distributionCategory.key];
    }
  },
  methods: {
    editOpCustomerExperience(row, index) {
      let obj = deepmerge({}, row, { clone: true });
      this.index = index;
      this.dialogVisible = true;
      this.opCustomerExperience = obj;
    },
    getBusinessContact(obj) {
      if (obj.cityCode && obj.provinceCode && obj.categoryList) {
        let url = `${
          window.context.portal
        }/assp-investment/opBusinessContact/v1/getBusinessContact`;
        req.post(url, obj).then(res => {
          if (res.data) {
            let businessContact = [];
            res.data.forEach(item => {
              businessContact.push(
                item.investmentCommissioner +
                  item.investmentCommissionerMobile +
                  "(" +
                  this.getName(item.category) +
                  ")"
              );
            });
            this.businessContact = businessContact.join(";");
          }
        });
      } else {
        this.businessContact = "";
      }
    },
    getName(key) {
      if (key == "OP-DJG1") {
        return "整装大家居";
      }
      let resultLabel = [];
      this.marketClassify.forEach(val => {
        if (val.key == key) {
          resultLabel.push(val.name);
        }
      });
      return resultLabel.join(",");
    },
    getPromotionAreaList(addressCode) {
      if (!addressCode) {
        return;
      }
      this.promotionAreaList = [];
      let orgBelongMarketClassify = this.data.distributionCategory.split(
        "_"
      )[0];
      this.$http
        .get(
          `${
            window.context.ucenterapi
          }/internal/org/getOrgMarketInvestmentAreaListByOrgBelongMarketClassify?orgBelongMarketClassify=${orgBelongMarketClassify}&regexpRegionId=${addressCode}`
        )
        .then(resp => {
          this.promotionAreaList = resp.data.data;
        });
    },
    urgingDialogOk() {
      let this_ = this;
      this.$refs.urgingForm.validate(valid => {
        if (valid) {
          this.urgingObj.id = this.data.id;
          this.urgingDialogVisible = false;
          this_.fullscreenLoading = true;
          let url = `${
            window.context.portal
          }/assp-investment/opCustomerManagement/v1/updateData`;
          req.post(url, this.urgingObj).then(res => {
            if (res.data.state) {
              this.getJson(this.data.id);
              this.$notify({
                offset: 100,
                title: "成功",
                type: "success",
                message: "创建催办成功",
                onClose: function() {
                  this_.fullscreenLoading = false;
                }
              });
            }
          });
        } else {
          return false;
        }
      });
    },
    playFile(row) {
      if (row) {
        let file = JSON.parse(row)[0];
        req.downloadFile(req.getContext().oss + file.filePath, file.fileName);
      }
    },
    categoryDialogOk() {
      let this_ = this;
      let node = this.$refs.tree.getCheckedKeys();
      this.selectCategory = this.selectCategory.concat(node);
      let category = this.selectCategory.join(",");
      this.categoryDialogVisible = false;
      this.data.category = category;
      let obj = {
        id: this.data.id,
        category: category,
        recommendCategory: node
      };
      if (this.data.id) {
        this.fullscreenLoading = true;
        let url = `${
          window.context.portal
        }/assp-investment/opCustomerManagement/v1/recommendCategory`;
        req.post(url, obj).then(res => {
          if (res.data.state) {
            this.$notify({
              offset: 100,
              title: "成功",
              type: "success",
              message: "推荐其它品类成功",
              onClose: function() {
                this_.fullscreenLoading = false;
              }
            });
          }
        });
      }
    },
    dialogVisibleOk() {
      let this_ = this;
      this.$refs.dialogForm.validate(valid => {
        if (valid) {
          if (this_.index == -1) {
            this_.data.opCustomerExperienceList.push(
              this_.opCustomerExperience
            );
          } else {
            this_.data.opCustomerExperienceList[this_.index] =
              this_.opCustomerExperience;
            this_.data.opCustomerExperienceList.push({});
            this_.data.opCustomerExperienceList.pop();
          }
          this.dialogVisible = false;
        } else {
          return false;
        }
      });
    },
    uploadSuccess(data) {
      const user = sessionStorage.getItem("currentUser");
      const iUser = JSON.parse(user);
      let value = data.file;
      let size = utils.bigDecimal(value.size);
      let res = {
        fileName: value.fileName,
        filePath: value.filePath,
        size: size,
        createTime: new Date(),
        createName: iUser.fullname
      };
      this.data.relatedAttachmentsList.push(res);
    },
    removeFile(row) {
      this.data.relatedAttachmentsList.remove(row);
    },
    downloadFile(row) {
      req.downloadFile(req.getContext().oss + row.filePath, row.fileName);
    },
    isClean(list, value, key) {
      let obj = list.find(item => item.code == this.data[key]);
      if (!obj) {
        this.data[key] = "";
        this.data[value] = "";
      }
    },
    setValue(value, list, key) {
      let obj = list.find(item => item.code == value);
      if (obj) {
        this.data[key] = obj.name;
      } else {
        this.data[key] = "";
      }
    },
    selectChange(id) {
      if (!id) {
        return [];
      }
      return new Promise((resolve, reject) => {
        this.$http
          .get(
            `${
              window.context.ucenterapi
            }/internal/region/getRegionListByPid?regionPid=${id}`
          )
          .then(resp => {
            resolve(resp.data.data);
          });
      });
    },
    init() {
      let isClassifyManager = CurrentUser.isMarketClassifyManager();
      this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
        let marketClassify = res["categoryKey"];
        this.currentBusinessCategoryList = res["currentBusinessCategoryKey"];
        this.marketClassify = marketClassify;
      });

      this.$store.dispatch("ucenterDic/actionLoadProvince").then(res => {
        this.provinceList = res;
      });
    },
    save() {
      this.$refs.ruleForm.validate(valid => {
        if (valid) {
          this.fullscreenLoading = true;
          let url =
            `${
              window.context.portal
            }/assp-investment/opCustomerManagement/v1/checkPhone?phone=` +
            this.data.phone;
          if (!this.data.id) {
            req.get(url).then(res => {
              if (res.data) {
                this.$confirm("已有此手机号码的客户，是否继续保存？", "提示", {
                  confirmButtonText: "确定",
                  cancelButtonText: "取消",
                  type: "warning"
                })
                  .then(() => {
                    this.updateData();
                  })
                  .catch(() => {
                    this.fullscreenLoading = false;
                  });
              } else {
                this.updateData();
              }
            });
          } else {
            this.updateData();
          }
        } else {
          this.fullscreenLoading = false;
          this.$message.warning("表单校验不通过！请检查");
          return false;
        }
      });
    },
    getJson(id) {
      let url =
        `${
          window.context.portal
        }/assp-investment/opCustomerManagement/v1/getJson?id=` + id;
      req.get(url).then(res => {
        let data = res.data;
        let currentBusinessCategoryList = [];
        if (data.currentBusinessCategory) {
          currentBusinessCategoryList = data.currentBusinessCategory.split(",");
        }
        if (data.category) {
          this.selectCategory = data.category.split(",");
        }

        data.currentBusinessCategoryList = currentBusinessCategoryList;
        if (data.relatedAttachments) {
          data.relatedAttachmentsList = JSON.parse(data.relatedAttachments);
        } else {
          data.relatedAttachmentsList = [];
        }
        this.data = data;
      });
    },
    updateData() {
      let this_ = this;
      let msg = "添加客户成功";
      if (this.data.id) {
        msg = "更新客户";
      }
      this.data.currentBusinessCategory = this.data.currentBusinessCategoryList.join(
        ","
      );
      this_.data.relatedAttachments = JSON.stringify(
        this_.data.relatedAttachmentsList
      );
      req
        .post(
          `${
            window.context.portal
          }/assp-investment/opCustomerManagement/v1/save`,
          this.data
        )
        .then(res => {
          if (res.data.state) {
            this.$notify({
              offset: 100,
              duration: 2000,
              title: "成功",
              dangerouslyUseHTMLString: true,
              type: "success",
              message: msg,
              onClose: function() {
                this_.$router.push("/CRMList");
              }
            });
          }
        })
        .catch(() => {
          this.fullscreenLoading = false;
        });
    },
    startDate(rule, value, callback) {
      if (!value) {
        callback(new Error("起始日期不能为空！"));
      } else {
        // 如果结束日期没选，cb
        if (!this.opCustomerExperience.endDate) {
          callback();
        } else {
          // 结束日期有，进行判断
          if (this.compareDate(value, this.opCustomerExperience.endDate)) {
            // 如果起始在结束之前
            callback();
          } else {
            callback(new Error("起始日期不能在结束日期之后，请重新选择"));
          }
        }
      }
    },
    endDate(rule, value, callback) {
      if (!value) {
        callback(new Error("结束日期不能为空！"));
      } else {
        if (!this.opCustomerExperience.startDate) {
          callback();
        } else {
          // 起始日期有
          if (this.compareDate(this.opCustomerExperience.startDate, value)) {
            callback();
          } else {
            callback(new Error("结束日期不能在起始日期之前，请重新选择"));
          }
        }
      }
    },
    compareDate(start, end) {
      return new Date(end).getTime() > new Date(start).getTime();
    }
  },
  filters: {
    format(value, list) {
      let resultLabel = [];
      if (value) {
        let dictKeys = value.split(",");
        dictKeys.forEach(val => {
          var item = list.find(v => {
            return v.key == val;
          });
          if (item) {
            resultLabel.push(item.name);
          }
        });
      }
      return resultLabel.join(",");
    }
  }
};
</script>

<style scoped>
.my_table >>> .el-table th.is-leaf {
  /* 去除上边框 */
  border: none;
}

.my_table >>> .el-table::before {
  /* 去除下边框 */
  height: 0;
}

.none_table >>> .el-table__row > td {
  /* 去除表格线 */
  border: none;
}
</style>
