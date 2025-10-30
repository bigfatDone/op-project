<template>
  <div v-loading.fullscreen.lock="loading" class="addInvestmentCustomer">
    <div
      class="bar"
      :style="hideTab ? 'width: 100%;margin: 0;right: -30px;' : ''"
    >
      <el-tabs v-model="activeName" @tab-click="handleTabClick" v-if="!hideTab">
        <el-tab-pane label="招商信息" name="Investment"></el-tab-pane>
        <el-tab-pane label="商场信息" name="marketInfo"></el-tab-pane>
        <el-tab-pane label="合同信息" name="contractInfo"></el-tab-pane>
        <el-tab-pane label="操作记录" name="historyRecord"></el-tab-pane>
      </el-tabs>
      <div class="btn">
        <el-button size="mini" icon="el-icon-back" @click="goBack()">
          返回
        </el-button>
      </div>
    </div>
    <div class="content">
      <el-form
        v-if="activeName == 'Investment'"
        label-position="right"
        label-width="190px"
        :rules="rules"
        :disabled="route.query.type == 'view'"
        ref="customerDetailForm"
        :model="params"
        v-form
      >
        <el-collapse
          :value="[
            'basic',
            'costMsg',
            'areaMsg',
            'workMsg',
            'areaAnalyse',
            'planPromise',
            'dataAttachment',
            'followRecord',
            'recommendMsg',
            'investmentPersonInfo'
          ]"
        >
          <el-collapse-item name="basic" id="basic">
            <template slot="title">
              <div class="title">基本信息</div>
            </template>
            <el-row>
              <el-col :span="10">
                <el-form-item label="是否体系内经销商" prop="hasSysAgency">
                  <el-radio-group v-model="params.hasSysAgency">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="客户意向" prop="hasCustomerIntend">
                  <el-radio-group v-model="params.hasCustomerIntend">
                    <el-radio :label="true">有意向</el-radio>
                    <el-radio :label="false">无意向</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="来源渠道" prop="sourceChannel">
                  <el-select v-model="params.sourceChannel" placeholder="请选择">
                    <el-option
                      v-for="item in optionsList.sourceChannels"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="是否见面" prop="hasMeeting">
                  <el-radio-group v-model="params.hasMeeting">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="客户姓名" prop="customerName">
                  <el-input
                    v-model="params.customerName"
                    maxlength="50"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="客户手机号码" prop="customerMobile">
                  <el-input
                    v-model="params.customerMobile"
                    maxlength="20"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="性别" prop="gender">
                  <el-select
                    v-model="params.gender"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.sexs"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="学历" prop="educationalQualifications">
                  <el-select
                    v-model="params.educationalQualifications"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.educations"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="婚姻状况" prop="maritalStatus">
                  <el-select
                    v-model="params.maritalStatus"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.maritalStatus"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="结婚证" prop="marriageCertificateUrl">
                  <div class="tips">
                    只能上传JPG、PNG、jpg格式文件，限制1个
                  </div>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    :isUpload="true"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.marriageCertificateUrl"
                    size="small"
                    multi-part
                    :max-length="1"
                    business-type="apply"
                    accept="pdf,jpg,png"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="配偶身份证" prop="spouseIdCardUrl">
                  <div class="tips">
                    只能上传JPG、PNG、jpg格式文件，限制1个
                  </div>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    :isUpload="true"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.spouseIdCardUrl"
                    size="small"
                    multi-part
                    :max-length="1"
                    business-type="apply"
                    accept="pdf,jpg,png"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="民族" prop="ethnic">
                  <el-input
                    v-model="params.ethnic"
                    maxlength="50"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="出生日期" prop="birthDate">
                  <el-date-picker
                    v-model="params.birthDate"
                    type="date"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="年龄" prop="age">
                  <el-input
                    v-model="params.age"
                    placeholder="请输入内容"
                    disabled
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="身份证号码" prop="idCard">
                  <el-input
                    v-model="params.idCard"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="邮箱" prop="email">
                  <el-input
                    v-model="params.email"
                    maxlength="50"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="户籍所在城市" prop="houseCountyCode">
                  <el-row :gutter="2">
                    <el-col :span="7">
                      <el-select
                        v-model="params.houseProvinceCode"
                        placeholder="请选择"
                        @change="val => regoinHouseChange(val, 'houseProvince')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.houseProvince"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                    <el-col :span="7">
                      <el-select
                        v-model="params.houseCityCode"
                        placeholder="请选择"
                        @change="val => regoinHouseChange(val, 'houseTown')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.houseTown"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                    <el-col :span="7">
                      <el-select
                        v-model="params.houseCountyCode"
                        placeholder="请选择"
                        @change="val => regoinHouseChange(val, 'houseDistrict')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.houseDistrict"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="详细地址" prop="address">
                  <el-input
                    v-model="params.address"
                    maxlength="100"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="costMsg" id="costMsg">
            <template slot="title">
              <div class="title">费用信息</div>
            </template>
            <el-row>
              <el-col :span="10">
                <el-form-item
                  label="应缴履约保证金金额(元)"
                  prop="performanceBondAmount"
                >
                  <el-input-number
                    :precision="2"
                    :min="0.01"
                    :max="99999999"
                    v-model="params.performanceBondAmount"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="是否已交保证金" prop="hasEarnestMoney">
                  <el-radio-group v-model="params.hasEarnestMoney">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10" v-if="params.hasEarnestMoney">
                <el-form-item
                  label="实缴履约保证金金额(元)"
                  prop="intentDepositAmount"
                >
                  <el-input-number
                    :precision="2"
                    :min="0.01"
                    :max="99999999"
                    v-model="params.intentDepositAmount"
                  ></el-input-number>
                  <div class="keyTips">
                    已开收款金额：{{ params.totalReceivedAmount }}元
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="10" v-if="params.hasEarnestMoney">
                <el-form-item
                  label="保证金金额收据"
                  prop="intentDepositAttment"
                >
                  <div class="tips">
                    只能上传JPG、PNG、jpg格式文件，限制20个
                  </div>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    :isUpload="true"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.intentDepositAttment"
                    size="small"
                    multi-part
                    :max-length="20"
                    business-type="apply"
                    accept="pdf,jpg,png"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="退款金额(元)" prop="refundAmount">
                  <el-input-number
                    :precision="2"
                    :min="0.01"
                    :max="99999999"
                    v-model="params.refundAmount"
                  ></el-input-number>
                  <div class="keyTips">
                    已开退款金额：{{ params.totalRefundAmount }}元
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="退款支付凭证" prop="refundVoucherUrl">
                  <div class="tips">
                    只能上传JPG、PNG、jpg格式文件，限制20个
                  </div>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    :isUpload="true"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.refundVoucherUrl"
                    size="small"
                    multi-part
                    :max-length="5"
                    business-type="apply"
                    accept="pdf,jpg,png"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="退款说明" prop="tkRemark">
                  <el-input
                    v-model="params.tkRemark"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    maxlength="1000"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="areaMsg" id="areaMsg">
            <template slot="title">
              <div class="title">招商区域信息</div>
            </template>
            <el-row v-if="route.query.type == 'add'">
              <el-col :span="24">
                <div class="table-title">
                  申请加盟区域信息
                </div>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所属事业部" prop="belongMarketClassify">
                  <el-select
                    v-model="params.belongMarketClassify"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in belongClassifyList"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商渠道" prop="channel">
                  <el-select
                    v-model="params.channel"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.investmentChannels"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item
                  label="欲投资品牌-品类"
                  prop="intendedBrandCategoryCodes"
                >
                  <el-select
                    v-model="params.intendedBrandCategoryCodes"
                    placeholder="请先选择招商渠道！"
                    multiple
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in brandCategoryFilter()"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="欲投资城市" prop="intendedCountyCode">
                  <el-row :gutter="3">
                    <el-col :span="3">
                      <el-select
                        v-model="params.intendedProvinceCode"
                        placeholder="请选择"
                        @change="val => regoinChange(val, 'province')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.province"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                    <el-col :span="3">
                      <el-select
                        v-model="params.intendedCityCode"
                        placeholder="请选择"
                        @change="val => regoinChange(val, 'town')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.town"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                    <el-col :span="3">
                      <el-select
                        v-model="params.intendedCountyCode"
                        placeholder="请选择"
                        @change="val => regoinChange(val, 'district')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.district"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <div class="table-title">
                  实际加盟信息
                </div>
              </el-col>
              <el-col :span="8">
                <el-form-item label="合作商类型" prop="partnerType">
                  <el-select
                    v-model="params.partnerType"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.shopAgentType"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="实际加盟渠道" prop="franchiseChannel">
                  <el-select
                    v-model="params.franchiseChannel"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.franchiseChannels"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="加盟类型" prop="franchiseType">
                  <el-select
                    v-model="params.franchiseType"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.jionType"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row v-else-if="params.regionInfo">
              <el-col :span="24">
                <div class="table-title">
                  申请加盟区域信息
                </div>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所属事业部:">
                  <div>{{ params.regionInfo.belongMarketClassifyName }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商渠道:">
                  <div>{{ filterChannel(params.regionInfo.channel) }}</div>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
              >
                <el-form-item
                  label="欲投资品牌-品类"
                  prop="intendedBrandCategoryCodes"
                >
                  <el-select
                    v-model="params.intendedBrandCategoryCodes"
                    placeholder="请先选择招商渠道！"
                    multiple
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in brandCategoryFilter()"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="欲投资城市" prop="intendedCountyCode">
                  <el-row :gutter="3">
                    <el-col :span="3">
                      <el-select
                        v-model="params.intendedProvinceCode"
                        placeholder="请选择"
                        @change="val => regoinChange(val, 'province')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.province"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                    <el-col :span="3">
                      <el-select
                        v-model="params.intendedCityCode"
                        placeholder="请选择"
                        @change="val => regoinChange(val, 'town')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.town"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                    <el-col :span="3">
                      <el-select
                        v-model="params.intendedCountyCode"
                        placeholder="请选择"
                        @change="val => regoinChange(val, 'district')"
                        clearable
                        filterable
                      >
                        <el-option
                          v-for="item in optionsList.district"
                          :key="item.id"
                          :label="item.name"
                          :value="item.code"
                        >
                        </el-option>
                      </el-select>
                    </el-col>
                  </el-row>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="欲加盟区域名称:">
                  <div>{{ params.regionInfo.name }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商类型:">
                  <div>{{ filterInvestmentType(params.regionInfo.type) }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="品牌-品类:">
                  <div>{{ params.regionInfo.brandCategoryName }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="欲加盟城市:">
                  <div>
                    {{
                      params.regionInfo.province +
                        params.regionInfo.city +
                        params.regionInfo.county
                    }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商座机:">
                  <div>{{ params.regionInfo.telephone }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商开始日期:">
                  {{
                    params.regionInfo.startDt &&
                      moment(params.regionInfo.startDt).format(
                        "YYYY-MM-DD HH:mm:ss"
                      )
                  }}
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商结束日期:">
                  {{
                    params.regionInfo.endDt &&
                      moment(params.regionInfo.endDt).format(
                        "YYYY-MM-DD HH:mm:ss"
                      )
                  }}
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <div class="table-title">
                  实际加盟信息
                </div>
              </el-col>
              <el-col :span="8">
                <el-form-item label="合作商类型" prop="partnerType">
                  <el-select
                    v-model="params.partnerType"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.shopAgentType"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="实际加盟渠道" prop="franchiseChannel">
                  <el-select
                    v-model="params.franchiseChannel"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.franchiseChannels"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="加盟类型" prop="franchiseType">
                  <el-select
                    v-model="params.franchiseType"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.jionType"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="经营区域:" prop="businessAreaName">
                  <el-input
                    v-model="params.businessAreaName"
                    placeholder="请选择"
                    @focus="handleMarketAreaList"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="实际加盟区域名称:">
                  <div>{{ params.actualJoinAreaName }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="事业线区域编码:">
                  <div>{{ params.businessLineAreaCode }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所属线别:" prop="belongLineName">
                  <el-input
                    v-model="params.belongLineName"
                    maxlength="5"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="市场级别:">
                  <div>{{ params.marketLevel }}</div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="workMsg" id="workMsg">
            <template slot="title">
              <div class="title">工作/经商信息</div>
            </template>
            <el-row>
              <el-col :span="10">
                <el-form-item label="是否装企公司" prop="hasDecorationCompany">
                  <el-radio-group v-model="params.hasDecorationCompany">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="是否竞品经销商"
                  prop="hasCompetitiveProductAgents"
                >
                  <el-radio-group v-model="params.hasCompetitiveProductAgents">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="当前经营品牌" prop="currentBrand">
                  <el-input
                    v-model="params.currentBrand"
                    maxlength="50"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="当前经营品类" prop="currentCategory">
                  <el-select
                    v-model="params.currentCategory"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.businessCategory"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="定制合作品牌" prop="customCooperateBrand">
                  <el-input
                    v-model="params.customCooperateBrand"
                    maxlength="50"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="合作价格(元)" prop="cooperatePrice">
                  <el-input-number
                    :precision="2"
                    v-model="params.cooperatePrice"
                    :max="99999999"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="当前经营店面面积(㎡)"
                  prop="currentShopArea"
                >
                  <el-input-number
                    :precision="2"
                    :max="99999999"
                    v-model="params.currentShopArea"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="当前经营项目年度销售业绩(㎡)"
                  prop="currentTurnover"
                >
                  <el-input-number
                    :precision="2"
                    :max="99999999"
                    v-model="params.currentTurnover"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="团队情况" prop="teamSituation">
                  <el-input
                    v-model="params.teamSituation"
                    maxlength="300"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="备注" prop="remark">
                  <el-input v-model="params.remark" maxlength="300"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="公司名称" prop="companyName">
                  <el-input
                    v-model="params.companyName"
                    maxlength="100"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="公司地址" prop="companyAddress">
                  <el-input
                    v-model="params.companyAddress"
                    maxlength="100"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="公司经营模式" prop="companyModel">
                  <el-select
                    v-model="params.companyModel"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.businessModel"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="法人姓名" prop="legalPersonName">
                  <el-input
                    v-model="params.legalPersonName"
                    maxlength="50"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="与法人关系" prop="legalPersonRela">
                  <el-select
                    v-model="params.legalPersonRela"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.legalRelation"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="本人股权占比(%)" prop="stockRightRatio">
                  <el-input-number
                    :precision="2"
                    :min="0"
                    :max="100"
                    v-model="params.stockRightRatio"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="经商年限" prop="businessAge">
                  <el-input-number
                    :precision="1"
                    :min="0.1"
                    :max="100"
                    v-model="params.businessAge"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="员工数量" prop="employeeNum">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="999999"
                    v-model="params.employeeNum"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="门店数量" prop="shopNum">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="999999"
                    v-model="params.shopNum"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="门店总面积(m²)" prop="shopAreaSum">
                  <el-input-number
                    :precision="2"
                    :min="0"
                    :max="99999999"
                    v-model="params.shopAreaSum"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="门店地址" prop="shopAddress">
                  <el-input
                    v-model="params.shopAddress"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    maxlength="200"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="门店租赁情况" prop="shopRentSituation">
                  <el-input
                    v-model="params.shopRentSituation"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    maxlength="500"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <div class="table-title">
                  历年工作/经商信息
                  <el-button
                    style="margin-left: 20px"
                    size="mini"
                    icon="el-icon-plus"
                    type="primary"
                    @click="handleWorkClick('add')"
                    >新增
                  </el-button>
                </div>
                <op-table
                  :data="params.workBusinessHis"
                  :maxHeight="200"
                  style="margin-left: 150px;width: 90%;"
                >
                  <op-column
                    v-for="column in workHeader"
                    :key="column.prop"
                    :type="column.type"
                    :width="column.width"
                    :label="column.label"
                    :template="column.template"
                    :tooltip-template="column.tooltipTemplate"
                    :prop="column.prop"
                    :fixed="column.fixed"
                    :show-tooltip="column.showTooltip"
                    :nested="column.nested"
                  ></op-column>
                  <op-column label="操作" width="200" fixed="right">
                    <template slot-scope="scope">
                      <el-button
                        type="text"
                        size="small"
                        @click="handleWorkClick('edit', scope)"
                        >编辑</el-button
                      >
                      <el-button
                        type="text"
                        size="small"
                        @click="handleWorkClick('delete', scope)"
                        >删除</el-button
                      >
                    </template>
                  </op-column>
                </op-table>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="areaAnalyse" id="areaAnalyse">
            <template slot="title">
              <div class="title">加盟区域经营分析</div>
            </template>
            <el-row>
              <el-col :span="10">
                <el-form-item
                  label="上年度转让门店业绩"
                  prop="previousYearTransferredSales"
                >
                  <el-input
                    v-model="params.previousYearTransferredSales"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="截止转让时当年度业绩"
                  prop="currentYearSalesAtTransfer"
                >
                  <el-input
                    v-model="params.currentYearSalesAtTransfer"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="当地市场分析" prop="localMarketAnalysis">
                  <el-input
                    v-model="params.localMarketAnalysis"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="上一年度GDP情况描述"
                  prop="previousYearGdpDesc"
                >
                  <template slot="label"
                    >上一年度GDP情况描述<el-tooltip
                      content="请输入加盟区域经济、人口、交房、卖场情况!"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <el-input
                    v-model="params.previousYearGdpDesc"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="上一年度人口数量"
                  prop="previousYearPopulation"
                >
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="99999999"
                    v-model="params.previousYearPopulation"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="交房情况描述" prop="houseDeliveryDesc">
                  <el-input
                    v-model="params.houseDeliveryDesc"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="卖场情况描述" prop="shoppingMallDesc">
                  <el-input
                    v-model="params.shoppingMallDesc"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="大商业绩情况"
                  prop="largeBusinessPerformance"
                >
                  <el-input
                    v-model="params.largeBusinessPerformance"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="竞品布局及业绩情况"
                  prop="competitorLayoutAndSales"
                >
                  <el-input
                    v-model="params.competitorLayoutAndSales"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="当地装修公司情况"
                  prop="localDecorationCompanies"
                >
                  <el-input
                    v-model="params.localDecorationCompanies"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="装修公司名称" prop="decorationCompanyName">
                  <el-input
                    v-model="params.decorationCompanyName"
                    type="textarea"
                    :autosize="{ minRows: 2, maxRows: 5 }"
                    placeholder="请输入内容"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="当地排名" prop="localRanking">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="99999999"
                    v-model="params.localRanking"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="完工户数" prop="completedHouseholds">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="99999999"
                    v-model="params.completedHouseholds"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="店面面积(m²)" prop="storeArea">
                  <el-input-number
                    :precision="2"
                    :min="1"
                    :max="999999.99"
                    v-model="params.storeArea"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="均单值（万元）" prop="averageOrderValue">
                  <el-input-number
                    v-model="params.averageOrderValue"
                    :max="99999999"
                  ></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="planPromise" id="planPromise">
            <template slot="title">
              <div class="title">加盟经营计划与承诺</div>
            </template>
            <el-row>
              <el-col :span="10">
                <el-form-item
                  label="是否公司名义申请"
                  prop="companyApplication"
                >
                  <el-radio-group v-model="params.companyApplication">
                    <el-radio :label="true">是</el-radio>
                    <el-radio :label="false">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="申请公司名称" prop="applicationCompanyName">
                  <el-input
                    v-model="params.applicationCompanyName"
                    maxlength="100"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="公司成立时间"
                  prop="applicationCompanyEstablishmentDate"
                >
                  <el-date-picker
                    v-model="params.applicationCompanyEstablishmentDate"
                    type="date"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="申请公司地址"
                  prop="applicationCompanyAddress"
                >
                  <el-input
                    v-model="params.applicationCompanyAddress"
                    maxlength="100"
                    placeholder="请输入内容"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="加盟经营模式" prop="franchiseMode">
                  <el-select
                    v-model="params.franchiseMode"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.joinBusinessModel"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="合作人数" prop="cooperationPeopleCount">
                  <el-input-number
                    :precision="0"
                    :min="1"
                    :max="10"
                    v-model="params.cooperationPeopleCount"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="本人持股比例(%)" prop="personalShareRatio">
                  <el-input-number
                    :precision="1"
                    :min="0"
                    :max="100"
                    v-model="params.personalShareRatio"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="计划投入资金(万元)" prop="plannedInvestment">
                  <el-input-number
                    :precision="1"
                    :min="1"
                    :max="9999999.9"
                    v-model="params.plannedInvestment"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="年度销售计划(万元)" prop="annualSalesPlan">
                  <el-input-number
                    :precision="1"
                    :min="1"
                    :max="9999999.9"
                    v-model="params.annualSalesPlan"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="自愿放弃竞品合作终止日期"
                  prop="voluntaryCompetitorTerminationDate"
                  :required="!!params.hasCompetitiveProductAgents"
                >
                  <el-date-picker
                    v-model="params.voluntaryCompetitorTerminationDate"
                    type="date"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="合作成功日期"
                  prop="cooperationSuccessDate"
                >
                  <el-date-picker
                    v-model="params.cooperationSuccessDate"
                    type="date"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd HH:mm:ss"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <Plan-promise-table
                  :permissionMap="permissionMap"
                  v-model="params.potentialStoreLayoutList"
                ></Plan-promise-table>
              </el-col>
              <el-col :span="22">
                <Throw-promise-table
                  :permissionMap="permissionMap"
                  v-model="params.potentialAdvertisingList"
                ></Throw-promise-table>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="dataAttachment" id="dataAttachment">
            <template slot="title">
              <div class="title">加盟相关资料附件</div>
            </template>
            <el-row>
              <el-col :span="10">
                <el-form-item label="身份证正面" prop="idCardFront">
                  <div class="tips">
                    只能上传JPG、PNG、jpg格式文件文件,限制1个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.idCardFront"
                    size="small"
                    multi-part
                    :max-length="1"
                    business-type="apply"
                    accept="jpg,png"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="身份证反面" prop="idCardBack">
                  <div class="tips">
                    只能上传JPG、PNG、jpg格式文件文件,限制1个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.idCardBack"
                    size="small"
                    multi-part
                    :max-length="1"
                    business-type="apply"
                    accept="jpg,png"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item label="相关学历附件" prop="educationCertificate">
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.educationCertificate"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item label="个人资产证明附件" prop="personalAssetProof">
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.personalAssetProof"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item label="信用报告附件" prop="creditReport">
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.creditReport"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item label="税务记录附件" prop="taxRecords">
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.taxRecords"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item
                  label="店铺租赁合同/产权证明（如有）"
                  prop="leaseContractOrPropertyProof"
                >
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.leaseContractOrPropertyProof"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item label="营业执照附件（如有）" prop="businessLicense">
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.businessLicense"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="20">
                <el-form-item
                  label="加盟类签订协议"
                  prop="franchiseeFairnessCommitment"
                >
                  <el-button
                    type="primary"
                    size="mini"
                    style="margin-bottom: 8px;"
                    @click="selectFile('franchiseeFairnessCommitment')"
                    >选择</el-button
                  >
                  <op-table
                    :data="params.franchiseeFairnessCommitment"
                    :maxHeight="300"
                    style="width: 90%;"
                  >
                    <op-column
                      v-for="column in eleTableHeader"
                      :key="column.prop"
                      :type="column.type"
                      :width="column.width"
                      :label="column.label"
                      :template="column.template"
                      :tooltip-template="column.tooltipTemplate"
                      :prop="column.prop"
                      :fixed="column.fixed"
                      :show-tooltip="column.showTooltip"
                      :nested="column.nested"
                    ></op-column>
                    <op-column label="操作" width="160" fixed="right">
                      <template slot-scope="scope">
                        <el-button
                          type="text"
                          size="small"
                          @click="handlePreview(scope.row)"
                          >预览</el-button
                        >
                        <el-button
                          type="text"
                          size="small"
                          @click="
                            handleDelete(
                              scope.row,
                              scope.$index,
                              'franchiseeFairnessCommitment'
                            )
                          "
                          >删除</el-button
                        >
                      </template>
                    </op-column>
                  </op-table>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item
                  label="其他支持材料（内部提供）"
                  prop="otherSupportMaterialsInternal"
                >
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.otherSupportMaterialsInternal"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="20">
                <el-form-item label="转让类签订协议" prop="exitAgreementUrl">
                  <el-button
                    type="primary"
                    size="mini"
                    style="margin-bottom: 8px;"
                    @click="selectFile('exitAgreementUrl')"
                    >选择</el-button
                  >
                  <op-table
                    :data="params.exitAgreementUrl"
                    :maxHeight="300"
                    style="width: 90%;"
                  >
                    <op-column
                      v-for="column in eleTableHeader"
                      :key="column.prop"
                      :type="column.type"
                      :width="column.width"
                      :label="column.label"
                      :template="column.template"
                      :tooltip-template="column.tooltipTemplate"
                      :prop="column.prop"
                      :fixed="column.fixed"
                      :show-tooltip="column.showTooltip"
                      :nested="column.nested"
                    ></op-column>
                    <op-column label="操作" width="160" fixed="right">
                      <template slot-scope="scope">
                        <el-button
                          type="text"
                          size="small"
                          @click="handlePreview(scope.row)"
                          >预览</el-button
                        >
                        <el-button
                          type="text"
                          size="small"
                          @click="
                            handleDelete(
                              scope.row,
                              scope.$index,
                              'exitAgreementUrl'
                            )
                          "
                          >删除</el-button
                        >
                      </template>
                    </op-column>
                  </op-table>
                </el-form-item>
              </el-col>
              <el-col :span="22">
                <el-form-item
                  label="其他支持材料（客户提供）"
                  prop="otherSupportMaterialsCustomer"
                >
                  <div class="tips">
                    只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件文件,限制10个
                  </div>
                  <op-file-upload
                    :isUpload="true"
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.otherSupportMaterialsCustomer"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls,doc,docx"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="followRecord" id="followRecord">
            <template slot="title">
              <div class="title">跟进记录</div>
            </template>
            <el-row>
              <el-col :span="20">
                <el-form-item label="跟进状态" prop="status">
                  <el-radio-group v-model="params.status">
                    <el-radio
                      v-for="item in followStatus"
                      :label="item.value"
                      :key="item.value"
                      >{{ item.label }}</el-radio
                    >
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="22" style="margin-top: 10px;">
                <op-table
                  :data="params.followRecordInfoList"
                  :maxHeight="200"
                  style="margin-left: 150px;width: 90%;"
                >
                  <op-column
                    v-for="column in recordHeader"
                    :key="column.prop"
                    :type="column.type"
                    :width="column.width"
                    :label="column.label"
                    :template="column.template"
                    :tooltip-template="column.tooltipTemplate"
                    :prop="column.prop"
                    :fixed="column.fixed"
                    :show-tooltip="column.showTooltip"
                    :nested="column.nested"
                  ></op-column>
                </op-table>
                <el-button
                  style="margin-left: 150px;margin-top: 15px;"
                  size="mini"
                  icon="el-icon-plus"
                  type="primary"
                  @click="handleRecordAdd"
                  >新增
                </el-button>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item name="recommendMsg" id="recommendMsg">
            <template slot="title">
              <div class="title">推荐人信息</div>
            </template>
            <el-row>
              <el-col :span="10">
                <el-form-item
                  label="是否为推荐加盟"
                  prop="recommendedFranchise"
                >
                  <el-radio-group v-model="params.recommendedFranchise">
                    <el-radio label="是">是</el-radio>
                    <el-radio label="否">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="推荐类型" prop="recommendationType">
                  <el-select
                    v-model="params.recommendationType"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.recommendationTypes"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="推荐人姓名" prop="recommenderName">
                  <op-user-selector
                    style="cursor: pointer;"
                    v-model="params.recommenderName"
                    single
                    :config="{
                      account: 'params.recommenderNo',
                      mobile: 'params.recommenderPhone'
                    }"
                    checked-status-key="account"
                  ></op-user-selector>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="推荐人工号" prop="recommenderNo">
                  <span
                    style="display: block; white-space: pre-wrap; word-break: break-word;"
                    >{{ params.recommenderNo }}</span
                  >
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="推荐人电话" prop="recommenderPhone">
                  <span
                    style="display: block; white-space: pre-wrap; word-break: break-word;"
                    >{{ params.recommenderPhone }}</span
                  >
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item
                  label="是否核算招商提成"
                  prop="calculateCommission"
                >
                  <el-radio-group v-model="params.calculateCommission">
                    <el-radio label="是">是</el-radio>
                    <el-radio label="否">否</el-radio>
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col :span="10">
                <el-form-item label="首套下样时间" prop="gloveSampleTime">
                  <el-date-picker
                    v-model="params.gloveSampleTime"
                    type="datetime"
                    placeholder="选择日期时间"
                    format="yyyy-MM-dd HH:mm:ss"
                    value-format="timestamp"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            name="investmentPersonInfo"
            id="investmentPersonInfo"
            v-if="route.query.type != 'add' && params.assignCO"
          >
            <template slot="title">
              <div class="title">
                招商专员信息
              </div>
            </template>
            <el-row>
              <el-col :span="8">
                <el-form-item label="招商专员姓名">
                  <div>{{ params.assignCO.staffName }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商专员工号">
                  <div>{{ params.assignCO.staffNo }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="招商专员手机号码">
                  <div>{{ params.assignCO.staffMobile }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="职位状态">
                  <div>
                    {{ filterPositionStatus(params.assignCO.staffStatus) }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="所属部门">
                  <div>{{ params.assignCO.staffDepartment }}</div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-form>
      <div v-if="activeName == 'marketInfo'">
        <Market-info ref="marketInfo"></Market-info>
      </div>
      <div v-if="activeName == 'contractInfo'">
        <Contract-info ref="contractInfo"></Contract-info>
      </div>
      <div v-if="activeName == 'historyRecord'">
        <History-record></History-record>
      </div>
      <div class="fixBtn" v-if="activeName == 'Investment'">
        <div class="scrollBox" @click="changeHashWithoutReloading('basic')">
          <img src="@/assets/img/customer/1.png" alt="" />
          <div>基本资料</div>
        </div>
        <div class="scrollBox" @click="changeHashWithoutReloading('costMsg')">
          <img src="@/assets/img/customer/fyxx.png" alt="" />
          <div>费用信息</div>
        </div>
        <div class="scrollBox" @click="changeHashWithoutReloading('areaMsg')">
          <img src="@/assets/img/customer/2.png" alt="" />
          <div>招商区域</div>
        </div>
        <div class="scrollBox" @click="changeHashWithoutReloading('workMsg')">
          <img src="@/assets/img/customer/3.png" alt="" />
          <div>工作信息</div>
        </div>
        <div
          class="scrollBox"
          @click="changeHashWithoutReloading('areaAnalyse')"
        >
          <img src="@/assets/img/customer/4.png" alt="" />
          <div>加盟分析</div>
        </div>
        <div
          class="scrollBox"
          @click="changeHashWithoutReloading('planPromise')"
        >
          <img src="@/assets/img/customer/5.png" alt="" />
          <div>加盟计划</div>
        </div>
        <div
          class="scrollBox"
          @click="changeHashWithoutReloading('dataAttachment')"
        >
          <img src="@/assets/img/customer/6.png" alt="" />
          <div>加盟资料</div>
        </div>
        <div
          class="scrollBox"
          @click="changeHashWithoutReloading('followRecord')"
        >
          <img src="@/assets/img/customer/gjjl.png" alt="" />
          <div>跟进记录</div>
        </div>
        <div
          class="scrollBox"
          @click="changeHashWithoutReloading('recommendMsg')"
        >
          <img src="@/assets/img/customer/tjrxx.png" alt="" />
          <div>推荐人信息</div>
        </div>
        <div
          class="scrollBox"
          @click="changeHashWithoutReloading('investmentPersonInfo')"
        >
          <img src="@/assets/img/customer/7.png" alt="" />
          <div>招商专员</div>
        </div>
      </div>
      <add-record-info
        ref="addRecordInfo"
        @handleRecordEmit="handleRecordEmit"
      ></add-record-info>
      <market-area-list
        ref="marketAreaListRef"
        @updataMarketArea="updataMarketArea"
      ></market-area-list>
      <fullViewPdf ref="fullViewPdf" :pdfUrl="pdfUrl"></fullViewPdf>
    </div>
  </div>
</template>
<script>
import {
  defineComponent,
  ref,
  onMounted,
  watch,
  getCurrentInstance,
  computed,
  onActivated
} from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Notification } from "element-ui";
import { useClassify } from "@/views/groupInvestment/composables/useClassify";
import SearchArea from "@/components/list/SearchArea.vue";
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import AddWorkInfo from "./components/AddWorkInfo";
import AddRecordInfo from "./components/AddRecordInfo";
import SelectSignature from "./components/SelectSignature";
import PlanPromiseTable from "./components/PlanPromiseTable";
import ThrowPromiseTable from "./components/ThrowPromiseTable";
import DataCollection from "./components/DataCollection";
import RelateProcess from "./components/RelateProcess";
import SignatureFile from "./components/SignatureFile";
import HistoryRecord from "./components/HistoryRecord";
import MarketAreaList from "./components/MarketAreaList/index.vue";
import fullViewPdf from "@/views/infoFeedbackManage/components/fullViewPdf";
import MarketInfo from "./components/MarketInfo";
import ContractInfo from "./components/ContractInfo";
import { followStatus } from "./constract/dic";
import investment from "@/api/investment";
import uc from "@/api/uc";
import moment from "moment"; //日期格式化插件
import Permission from "@/mixins/permission.js";
import MoreOperate from "./components/MoreOperate";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;

import {
  investmentChannels,
  franchiseChannels,
  sexs,
  educations,
  maritalStatus,
  businessCategory,
  businessModel,
  legalRelation,
  brandCategories,
  followType,
  sourceChannels,
  investmentType,
  positionStatus,
  jionType,
  joinBusinessModel,
  currrentProgress,
  shopAgentType,
  recommendationTypes
} from "./constract/dic";
export default defineComponent({
  name: "customerDetail",
  mixins: [Permission],
  components: {
    SearchArea,
    HtSelectDic,
    AddRecordInfo,
    PlanPromiseTable,
    DataCollection,
    RelateProcess,
    SignatureFile,
    ThrowPromiseTable,
    HistoryRecord,
    MoreOperate,
    MarketAreaList,
    MarketInfo,
    ContractInfo,
    fullViewPdf
  },
  setup() {
    const { getDictData, ROOT_SHOP_AGENT_TYPE, ROOT_MARKET_FRANCHISE_TYPE } = useDictData([
      "ROOT_SHOP_AGENT_TYPE",
      "ROOT_MARKET_FRANCHISE_TYPE"
    ]);
    getDictData();
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const { belongClassifyList, hasInvestmentAdmin } = useClassify();
    const loading = ref(false);
    // 权限配置映射
    const permissionMap = ref({});
    const permissionConfig = ref([]);
    const contractInfo = ref(null);
    const InvestmentCustommerForm = ref(null);
    const activeName = ref("Investment");
    const addRecordInfo = ref(null);
    const tableData = ref([]);
    const marketAreaListRef = ref(null);
    const hideTab = route.query.hideTab ? true : false;
    const params = ref({
      currentProgress: null,
      hasSysAgency: null,
      hasCustomerIntend: null,
      hasEarnestMoney: null,
      performanceBondAmount: undefined,
      intentDepositAmount: undefined,
      intentDepositAttment: [],
      refundAmount: undefined,
      refundVoucherUrl: [],
      sourceChannel: null,
      hasMeeting: null,
      intendedProvince: null,
      intendedProvinceCode: null,
      intendedCity: null,
      intendedCityCode: null,
      intendedCounty: null,
      intendedCountyCode: null,
      intendedBrandCategoryNames: [],
      intendedBrandCategoryCodes: [],
      customerName: null,
      customerMobile: null,
      gender: null,
      educationalQualifications: null,
      maritalStatus: null,
      ethnic: null,
      birthDate: null,
      age: null,
      idCard: null,
      email: null,
      houseProvince: null,
      houseProvinceCode: null,
      houseCity: null,
      houseCityCode: null,
      houseCounty: null,
      houseCountyCode: null,
      address: null,
      belongMarketClassify: null,
      channel: null,
      hasDecorationCompany: null,
      hasCompetitiveProductAgents: null,
      currentBrand: null,
      currentCategory: null,
      customCooperateBrand: null,
      cooperatePrice: undefined,
      currentShopArea: undefined,
      currentTurnover: undefined,
      teamSituation: null,
      remark: null,
      companyName: null,
      companyAddress: null,
      companyModel: null,
      legalPersonName: null,
      legalPersonRela: null,
      stockRightRatio: undefined,
      businessAge: undefined,
      employeeNum: undefined,
      shopNum: undefined,
      shopAreaSum: undefined,
      shopAddress: null,
      shopRentSituation: null,
      workBusinessHis: [],
      previousYearTransferredSales: null,
      currentYearSalesAtTransfer: null,
      localMarketAnalysis: null,
      previousYearGdpDesc: null,
      previousYearPopulation: undefined,
      houseDeliveryDesc: null,
      shoppingMallDesc: null,
      largeBusinessPerformance: null,
      competitorLayoutAndSales: null,
      localDecorationCompanies: null,
      decorationCompanyName: null,
      localRanking: undefined,
      completedHouseholds: undefined,
      storeArea: undefined,
      averageOrderValue: undefined,
      franchiseType: null,
      companyApplication: null,
      applicationCompanyName: null,
      applicationCompanyEstablishmentDate: null,
      applicationCompanyAddress: null,
      franchiseMode: null,
      cooperationPeopleCount: undefined,
      personalShareRatio: undefined,
      plannedInvestment: undefined,
      annualSalesPlan: undefined,
      potentialStoreLayoutList: [],
      potentialAdvertisingList: [],
      voluntaryCompetitorTerminationDate: null,
      idCardFront: [],
      idCardBack: [],
      educationCertificate: [],
      personalAssetProof: [],
      creditReport: [],
      taxRecords: [],
      leaseContractOrPropertyProof: [],
      businessLicense: [],
      franchiseeFairnessCommitment: [],
      otherSupportMaterialsInternal: [],
      exitAgreementUrl: [],
      otherSupportMaterialsCustomer: [],
      status: null,
      followRecordInfoList: [],
      businessAreaName: null,
      businessAreaId: null,
      actualJoinAreaName: null,
      marketLevel: null,
      businessLineAreaCode: null,
      belongLineName: null,
      marriageCertificateUrl: [],
      spouseIdCardUrl: [],
      partnerType: null,
      franchiseChannel: null,
      cooperationSuccessDate: null,
      recommendedFranchise: null,
      recommendationType: null,
      recommenderNo: null,
      recommenderName: null,
      recommenderPhone: null,
      calculateCommission: null,
      gloveSampleTime: null,
      totalReceivedAmount: null,
      totalRefundAmount: null,
      transferAgreementUrl: []
    });
    const optionsList = ref({
      province: [],
      town: [],
      district: [],
      houseProvince: [],
      houseTown: [],
      houseDistrict: [],
      category: [],
      sexs: sexs,
      educations: educations,
      maritalStatus: maritalStatus,
      investmentChannels: investmentChannels,
      franchiseChannels: franchiseChannels,
      businessCategory: businessCategory,
      businessModel: businessModel,
      legalRelation: legalRelation,
      sourceChannels: sourceChannels,
      investmentType: investmentType,
      positionStatus: positionStatus,
      jionType: ROOT_MARKET_FRANCHISE_TYPE,
      joinBusinessModel: joinBusinessModel,
      currrentProgress: currrentProgress,
      shopAgentType: ROOT_SHOP_AGENT_TYPE,
      recommendationTypes: recommendationTypes
    });
    const workHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "city",
        label: "公司所在城市"
      },
      {
        prop: "scale",
        label: "公司经营规模"
      },
      {
        prop: "startDate",
        label: "任职开始日期"
      },
      {
        prop: "endDate",
        label: "任职结束日期"
      },
      {
        prop: "yearsOfService",
        label: "任职年限"
      },
      {
        prop: "position",
        label: "任职岗位"
      },
      {
        prop: "numberOfPeopleManaged",
        label: "管理人数"
      },
      {
        prop: "jobDescription",
        label: "工作内容"
      }
    ]);
    const recordHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 50
      },
      {
        prop: "followDt",
        label: "跟进日期",
        template: (h, props) => {
          return h("span", moment(props.row.followDt).format("YYYY-MM-DD"));
        }
      },
      {
        prop: "type",
        label: "跟进形式",
        template: (h, props) => {
          const peek = followType.find(item => item.value == props.row.type);
          return h("span", peek ? peek.label : "");
        }
      },
      {
        prop: "situationDesc",
        label: "跟进情况描述"
      },
      {
        prop: "nextStep",
        label: "下一步计划"
      },
      {
        prop: "nextStepRemindDt",
        label: "下一步跟进计划提醒",
        template: (h, props) => {
          return h(
            "span",
            props.row.nextStepRemindDt &&
              moment(props.row.nextStepRemindDt).format("YYYY-MM-DD")
          );
        }
      },
      {
        prop: "followPersonName",
        label: "跟进人"
      },
      {
        prop: "followPersonNo",
        label: "跟进人工号"
      },
      {
        prop: "createDt",
        label: "跟进记录时间",
        template: (h, props) => {
          return h(
            "span",
            props.row.createDt &&
              moment(props.row.createDt).format("YYYY-MM-DD HH:mm:ss")
          );
        }
      }
    ]);
    const pdfUrl = ref("");
    const fullViewPdf = ref(null);
    const eleTableHeader = ref([
      {
        type: "index",
        label: "序号",
        width: 100
      },
      {
        prop: "name",
        label: "文件名称"
      },
      {
        prop: "suffix",
        label: "格式",
        width: 100
      }
    ]);
    const rules = computed(() => {
      if (route.query.startCheckedType == "canInitiateQualificationAudit") {
        return {
          hasSysAgency: [
            {
              required: true,
              message: "请选择是否体系内经销商",
              trigger: ["blur", "change"]
            }
          ],
          customerName: [
            {
              required: true,
              message: "请输入客户姓名",
              trigger: ["blur", "change"]
            }
          ],
          customerMobile: [
            {
              required: true,
              message: "请输入客户手机号码",
              trigger: ["blur", "change"]
            }
          ]
        };
      } else if (route.query.startCheckedType == "canInitiateJoinAudit") {
        return {
          hasSysAgency: [
            {
              required: true,
              message: "请选择是否体系内经销商",
              trigger: ["blur", "change"]
            }
          ],
          customerName: [
            {
              required: true,
              message: "请输入客户姓名",
              trigger: ["blur", "change"]
            }
          ],
          customerMobile: [
            {
              required: true,
              message: "请输入客户手机号码",
              trigger: ["blur", "change"]
            }
          ],
          businessAreaName: [
            {
              required: true,
              message: "请选择经营区域",
              trigger: ["blur", "change"]
            }
          ],
          franchiseeFairnessCommitment: [
            {
              required: true,
              message: "请上传加盟类签订协议",
              trigger: ["blur", "change"]
            }
          ],
          transferAgreementUrl: [
            {
              required: true,
              message: "请上传转让类签订协议",
              trigger: ["blur", "change"]
            }
          ]
        };
      } else {
        return {
          hasCustomerIntend: [
            {
              required: true,
              message: "请选择客户意向",
              trigger: ["blur", "change"]
            }
          ],
          hasEarnestMoney: [
            {
              required: true,
              message: "请选择是否已交保证金",
              trigger: ["blur", "change"]
            }
          ],
          intentDepositAmount: [
            {
              required: true,
              message: "请输入实缴履约保证金金额",
              trigger: ["blur", "change"]
            }
          ],
          intentDepositAttment: [
            {
              required: true,
              message: "请上传保证金金额收据",
              trigger: ["blur", "change"]
            }
          ],
          sourceChannel: [
            {
              required: true,
              message: "请选择来源渠道",
              trigger: ["blur", "change"]
            }
          ],
          hasMeeting: [
            {
              required: true,
              message: "请选择是否见面",
              trigger: ["blur", "change"]
            }
          ],
          intendedCountyCode: [
            { required: true, message: "请选择欲投资城市", trigger: "change" }
          ],
          intendedBrandCategoryCodes: [
            {
              required: true,
              message: "请选择欲投资品牌-品类",
              trigger: ["blur", "change"]
            }
          ],
          marriageCertificateUrl: [
            {
              required: params.value.maritalStatus == "已婚",
              message: "请上传结婚证",
              trigger: ["blur", "change"]
            }
          ],
          spouseIdCardUrl: [
            {
              required: params.value.maritalStatus == "已婚",
              message: "请上传配偶身份证",
              trigger: ["blur", "change"]
            }
          ],
          customerName: [
            {
              required: true,
              message: "请输入客户姓名",
              trigger: ["blur", "change"]
            }
          ],
          customerMobile: [
            {
              required: true,
              message: "请输入客户手机号码",
              trigger: ["blur", "change"]
            }
          ],
          belongMarketClassify: [
            {
              required: true,
              message: "请选择所属事业部",
              trigger: ["blur", "change"]
            }
          ],
          channel: [
            {
              required: true,
              message: "请选择招商渠道",
              trigger: ["blur", "change"]
            }
          ],
          currentBrand: [
            {
              required: true,
              message: "请输入当前经营品牌",
              trigger: ["change", "blur"]
            }
          ],
          currentCategory: [
            {
              required: true,
              message: "请选择当前经营品类",
              trigger: ["change", "blur"]
            }
          ],
          idCard: [
            {
              required: false,
              message: "请输入身份证号码",
              trigger: ["blur", "change"]
            },
            {
              validator: (rule, value, callback) => {
                if (value) {
                  var reg = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
                  if (reg.test(value) === false) {
                    callback(new Error("身份证不合法"));
                  } else {
                    callback();
                  }
                } else {
                  callback();
                }
              },
              message: "请输入身份证号码",
              trigger: ["blur", "change"]
            }
          ],
          companyApplication: [
            {
              required: true,
              message: "请选择是否公司名义申请",
              trigger: "change"
            }
          ],
          applicationCompanyName: [
            {
              required: !!params.value.companyApplication,
              message: "请输入申请公司名称",
              trigger: "blur"
            }
          ],
          applicationCompanyEstablishmentDate: [
            {
              required: !!params.value.companyApplication,
              message: "请选择公司成立时间",
              trigger: "change"
            }
          ],
          applicationCompanyAddress: [
            {
              required: !!params.value.companyApplication,
              message: "请输入申请公司地址",
              trigger: "blur"
            }
          ],
          cooperationPeopleCount: [
            {
              required: params.value.franchiseMode != "INDIVIDUAL",
              message: "请输入合作人数",
              trigger: "blur"
            }
          ],
          personalShareRatio: [
            {
              required: params.value.franchiseMode != "INDIVIDUAL",
              message: "请输入本人持股比例",
              trigger: "blur"
            }
          ],
          previousYearTransferredSales: [
            {
              required: params.value.franchiseType != "BLANK_INVESTMENT",
              message: "请输入上年度转让门店业绩",
              trigger: "blur"
            }
          ],
          currentYearSalesAtTransfer: [
            {
              required: params.value.franchiseType != "BLANK_INVESTMENT",
              message: "请输入截止转让时当年度业绩",
              trigger: "blur"
            }
          ],
          decorationCompanyName: [
            {
              required: params.value.channel == "OVERALL",
              message: "请输入装修公司名称",
              trigger: "blur"
            }
          ],
          localRanking: [
            {
              required: params.value.channel == "OVERALL",
              message: "请输入当地排名",
              trigger: "blur"
            }
          ],
          completedHouseholds: [
            {
              required: params.value.channel == "OVERALL",
              message: "请输入完工户数",
              trigger: "blur"
            }
          ],
          storeArea: [
            {
              required: params.value.channel == "OVERALL",
              message: "请输入店面面积",
              trigger: "blur"
            }
          ],
          hasDecorationCompany: [
            {
              required: true,
              message: "请选择是否装企公司",
              trigger: "change"
            }
          ],
          hasCompetitiveProductAgents: [
            {
              required: true,
              message: "请选择是否竞品经销商",
              trigger: "change"
            }
          ],
          voluntaryCompetitorTerminationDate: [
            {
              validator: (rule, value, callback) => {
                if (params.value.hasCompetitiveProductAgents) {
                  if (value) {
                    callback();
                  } else {
                    callback(new Error("请选择自愿放弃竞品合作终止日期"));
                  }
                } else {
                  callback();
                }
              },
              message: "请选择自愿放弃竞品合作终止日期",
              trigger: ["blur", "change"]
            }
          ],
          status: [
            { required: true, message: "请选择跟进状态", trigger: "change" }
          ]
        };
      }
    });
    const signatureFile = ref(null);
    watch(
      () => params.value.intendedProvinceCode,
      val => {
        if (!loading.value) {
          params.value.intendedCity = "";
          params.value.intendedCityCode = "";
          params.value.intendedCounty = "";
          params.value.intendedCountyCode = "";
          optionsList.value.town = [];
          optionsList.value.district = [];
        }
      }
    );
    watch(
      () => params.value.intendedCityCode,
      val => {
        if (!loading.value) {
          params.value.intendedCounty = "";
          params.value.intendedCountyCode = "";
          optionsList.value.district = [];
        }
      }
    );
    watch(
      () => params.value.houseProvinceCode,
      val => {
        if (!loading.value) {
          params.value.houseCity = "";
          params.value.houseCityCode = "";
          params.value.houseCounty = "";
          params.value.houseCountyCode = "";
          optionsList.value.houseTown = [];
          optionsList.value.houseDistrict = [];
        }
      }
    );
    watch(
      () => params.value.houseCityCode,
      val => {
        if (!loading.value) {
          params.value.houseCounty = "";
          params.value.houseCountyCode = "";
          optionsList.value.houseDistrict = [];
        }
      }
    );
    watch(
      () => params.value.category,
      val => {
        if (val) {
          ["op_zz_djj", "obl_zz_djj", "obn_djj"].includes(val)
            ? (params.value.channel = investmentChannels[1].value)
            : (params.value.channel = investmentChannels[0].value);
        } else {
          params.value.channel = "";
        }
      }
    );
    watch(
      () => params.value.birthDate,
      val => {
        if (val) {
          params.value.age = moment().diff(val, "years");
        } else {
          params.value.age = "";
        }
      }
    );
    watch(
      () => belongClassifyList.value,
      val => {
        if (
          belongClassifyList.value.length == 1 &&
          !hasInvestmentAdmin() &&
          route.query.type == "add"
        ) {
          params.value.belongMarketClassify = belongClassifyList.value[0].value;
        }
      }
    );
    watch(
      () => params.value.legalPersonRela,
      val => {
        if (val == "本人") {
          params.value.stockRightRatio = 100;
        }
      }
    );
    function handleTabClick(val) {}
    function goBack() {
      if (hideTab) {
        router.go(-1);
        return;
      }
      let currentRouteName = router.currentRoute.name;
      let crumbsList = sessionStorage.getItem("crumbsList") || "[]";
      crumbsList = JSON.parse(crumbsList);
      let otherCrumbsList = [];
      crumbsList.forEach(item => {
        if (item.name !== currentRouteName) {
          otherCrumbsList.push(item);
        }
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(otherCrumbsList));
      router.push({
        name: "groupInvestmentCustomerManage"
      });
    }

    async function getDetails() {
      loading.value = true;
      params.value.regionInfo = {};
      params.value.assignCO = {};
      const res = await investment.intendedCustomerDetail({
        id: route.query.potentialCustomerId
      });
      if (res.status) {
        params.value.id = "";
        Object.keys(params.value).forEach(key => {
          if (res.data[key] !== undefined && res.data[key] !== null) {
            params.value[key] = res.data[key];
          }
          if (
            [
              "birthDate",
              "applicationCompanyEstablishmentDate",
              "voluntaryCompetitorTerminationDate"
            ].includes(key) &&
            params.value[key]
          ) {
            params.value[key] = moment(params.value[key]).format(
              "YYYY-MM-DD HH:mm:ss"
            );
          }
          // 工作、经商信息
          if (key == "workBusinessHis") {
            if (typeof params.value[key] === "string") {
              if (params.value[key].indexOf("[") == -1) {
                params.value[key] = [];
              } else {
                params.value[key] = JSON.parse(params.value[key]);
              }
            } else {
              params.value[key] = params.value[key] || [];
            }
          }
          if (key == "potentialStoreLayoutList" && params.value[key]) {
            params.value[key].forEach(item => {
              Object.keys(item).forEach(k => {
                if (
                  [
                    "openingOrRenovationDeadline",
                    "displayDesignDeadline",
                    "sampleCompletionDeadline"
                  ].includes(k) &&
                  item[k]
                ) {
                  item[k] = moment(item[k]).format("YYYY-MM-DD HH:mm:ss");
                }
              });
            });
          }
          // 跟进记录
          if (key == "followRecordInfoList" && res.data.followRecordCOList) {
            params.value[key] = res.data.followRecordCOList;
          }
          if (key == "intendedProvinceCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "intendedCityCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "intendedCountyCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "houseProvinceCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "houseCityCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (key == "houseCountyCode" && params.value[key]) {
            params.value[key] = String(params.value[key]);
          }
          if (
            key == "intendedBrandCategoryNames" &&
            params.value[key] &&
            !Array.isArray(params.value[key])
          ) {
            params.value[key] = params.value[key].split(",");
          }
          if (key == "intendedBrandCategoryCodes" && params.value[key] && !Array.isArray(params.value[key])) {
            params.value[key] = params.value[key].split(",");
          }
          if (key == "status" && res.data.currentFollowStatus) {
            params.value[key] = res.data.currentFollowStatus;
          }
        });
        if (params.value.regionInfo) {
          params.value.channel = params.value.regionInfo.channel;
        }
        transformStringArray(params.value, "toArray");
        setTimeout(() => {
          loading.value = false;
        }, 500);
        Object.keys(params.value).forEach(async key => {
          if (key == "intendedProvinceCode" && params.value[key]) {
            optionsList.value.town = await getRegoin(params.value[key]);
          }
          if (key == "intendedCityCode" && params.value[key]) {
            optionsList.value.district = await getRegoin(params.value[key]);
          }
          if (key == "houseProvinceCode" && params.value[key]) {
            optionsList.value.houseTown = await getRegoin(params.value[key]);
          }
          if (key == "houseCityCode" && params.value[key]) {
            optionsList.value.houseDistrict = await getRegoin(
              params.value[key]
            );
          }
        });
        if (route.query.startCheckedType) {
          // 触发校验
          InvestmentCustommerForm.value.validate();
        }
        await getDetailConfig();
      }
    }
    async function getDetailConfig() {
      if (route.query.type == "add" && !params.value.belongMarketClassify) {
        permissionConfig.value = [];
        permissionMap.value = {};
        return;
      }
      loading.value = true;
      const paramsData = {
        pageNo: 1,
        pageSize: 10,
        belongMarketClassify:
          params.value.belongMarketClassify ||
          params.value.regionInfo.belongMarketClassify
      };
      const res = await investment.pageFindByCriteria(paramsData);
      if (res.status && res.data.records.length) {
        permissionConfig.value = JSON.parse(res.data.records[0].confJson);
        permissionConfig.value.forEach(item => {
          permissionMap.value[item.key] = item;
        });
      } else {
        permissionConfig.value = [];
        permissionMap.value = {};
      }
      loading.value = false;
    }
    function save() {
      InvestmentCustommerForm.value.validate(async valid => {
        if (valid) {
          let paramsData = JSON.parse(JSON.stringify(params.value));
          transformStringArray(paramsData, "toString");
          paramsData.workBusinessHis = JSON.stringify(
            params.value.workBusinessHis
          );
          paramsData.intendedBrandCategoryNames = paramsData.intendedBrandCategoryNames.join(
            ","
          );
          paramsData.intendedBrandCategoryCodes = paramsData.intendedBrandCategoryCodes.join(
            ","
          );
          loading.value = true;
          if (route.query.type == "add") {
            const res = await investment.intendedCustomerCreate(paramsData);
            if (res.status) {
              Message.success("新增意向客户成功");
              goBack();
            }
          } else {
            const res = await investment.intendedCustomerModify(paramsData);
            if (res.status) {
              Message.success("编辑意向客户成功");
              if (route.query.startCheckedType) {
                loading.value = false;
                toStart(route.query.startCheckedType);
                return;
              } else {
                goBack();
              }
            }
          }
          loading.value = false;
        } else {
          Notification.warning({
            message: "请检查页面必填项，带*号需填写完才能保存",
            duration: 2500,
            showClose: false
          });
        }
      });
    }
    async function toStart(type) {
      let queryOb = {};
      let user = JSON.parse(sessionStorage.getItem("currentUser"));
      queryOb["user"] = user;
      queryOb["row"] = params.value;
      sessionStorage.setItem(
        "flowQueryOb",
        Base64.encode(JSON.stringify(queryOb))
      );
      router.push({
        name: "flowStart",
        query: {
          flowKey: type == "canInitiateJoinAudit" ? "ZSJMSHLC" : "ZSZZSHLC",
          type: "investment"
        }
      });
    }
    async function regoinChange(val, type) {
      if (val && ["province", "town"].includes(type)) {
        optionsList.value[
          type == "province" ? "town" : "district"
        ] = await getRegoin(val);
      }
      if (val) {
        let peek = optionsList.value[type].find(i => val == i.id);
        switch (type) {
          case "province":
            params.value.intendedProvince = peek.name;
            break;
          case "town":
            params.value.intendedCity = peek.name;
            break;
          case "district":
            params.value.intendedCounty = peek.name;
            break;
        }
      }
    }
    async function regoinHouseChange(val, type) {
      if (val && ["houseProvince", "houseTown"].includes(type)) {
        optionsList.value[
          type == "houseProvince" ? "houseTown" : "houseDistrict"
        ] = await getRegoin(val);
      }
      if (val) {
        let peek = optionsList.value[type].find(i => val == i.id);
        switch (type) {
          case "houseProvince":
            params.value.houseProvince = peek.name;
            break;
          case "houseTown":
            params.value.houseCity = peek.name;
            break;
          case "houseDistrict":
            params.value.houseCounty = peek.name;
            break;
        }
      }
    }
    async function getRegoin(val) {
      const res = await uc.getRegionListByPid({ regionPid: val });
      if (res.status) {
        return res.data;
      }
      return [];
    }
    function handleWorkClick(type, scope) {
      if (type == "add") {
        AddWorkInfo().then(form => {
          params.value.workBusinessHis.push(form);
        });
      } else if (type == "edit") {
        AddWorkInfo({
          row: scope.row
        }).then(form => {
          params.value.workBusinessHis.splice(scope.$index, 1, form);
        });
      } else {
        MessageBox.confirm("删除后不可恢复，请确认是否继续删除？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        }).then(() => {
          params.value.workBusinessHis.splice(scope.$index, 1);
        });
      }
    }
    function handleRecordAdd(form) {
      addRecordInfo.value.showDialog();
    }
    function handleRecordEmit(form) {
      params.value.followRecordInfoList.push({
        ...form
      });
    }
    function changeHashWithoutReloading(newHash) {
      const elMain = document.getElementsByClassName("el-main");
      const element = document.getElementById(newHash);
      if (element) {
        element.scrollIntoView();
        elMain[0].scrollBy(0, route.query.type == "add" ? -100 : -150);
      }
    }
    function changeBrandCategory(val) {
      if (val) {
        const peek = [];
        brandCategories.forEach(i => {
          if (val.includes(i.value)) {
            peek.push(i.label);
          }
        });
        params.value.intendedBrandCategoryNames = peek;
      } else {
        params.value.intendedBrandCategoryNames = [];
      }
    }
    function brandCategoryFilter() {
      if (params.value.channel) {
        let retails = [
          "欧派橱柜",
          "欧派整家",
          "欧派卫浴",
          "欧派零售大家居",
          "欧铂丽大家居",
          "欧铂尼大家居",
          "欧图门窗",
          "软装",
          "海外招商"
        ];
        let overal = [
          "欧派整装大家居(仅限装修公司)",
          "欧铂丽整装大家居(仅限装修公司)",
          "铂尼思大家居"
        ];
        let list = params.value.channel == "RETAIL" ? retails : overal;
        return brandCategories.filter(i => list.includes(i.label));
      }
      return [];
    }
    function changeChannel() {
      params.value.intendedBrandCategoryNames = [];
      params.value.intendedBrandCategoryCodes = [];
    }
    function filterChannel(val) {
      const peek = optionsList.value.investmentChannels.find(
        i => val == i.value
      );
      return peek ? peek.label : "";
    }
    function filterInvestmentType(val) {
      const peek = optionsList.value.investmentType.find(i => val == i.value);
      return peek ? peek.label : "";
    }
    function filterPositionStatus(val) {
      const peek = optionsList.value.positionStatus.find(i => val == i.value);
      return peek ? peek.label : "";
    }
    /**
     * type toString 转成字符串
     * type toArray 转成数组
     */
    function transformStringArray(sourceData, type) {
      let list = [
        "intentDepositAttment",
        "idCardFront",
        "idCardBack",
        "educationCertificate",
        "personalAssetProof",
        "creditReport",
        "taxRecords",
        "leaseContractOrPropertyProof",
        "businessLicense",
        "franchiseeFairnessCommitment",
        "otherSupportMaterialsInternal",
        "exitAgreementUrl",
        "otherSupportMaterialsCustomer",
        "marriageCertificateUrl",
        "spouseIdCardUrl",
        "refundVoucherUrl",
        "transferAgreementUrl"
      ];
      Object.keys(sourceData).forEach(key => {
        if (list.includes(key)) {
          if (type == "toString") {
            if (
              sourceData[key] == null ||
              sourceData[key] == undefined ||
              sourceData[key] == ""
            ) {
              sourceData[key] = "[]";
            } else {
              sourceData[key] = JSON.stringify(sourceData[key]);
            }
          } else {
            if (
              sourceData[key] == null ||
              sourceData[key] == undefined ||
              sourceData[key] == ""
            ) {
              sourceData[key] = [];
            } else if (!Array.isArray(sourceData[key])) {
              sourceData[key] = JSON.parse(sourceData[key]);
              // 上传文件是否允许删除
              sourceData[key].forEach(item => {
                item.isDelete = !getDisabled(
                  key != "intentDepositAttment" ? "isQualify" : ""
                );
              });
            }
          }
        }
      });
    }
    function refreshSignature() {
      signatureFile.value.search();
    }
    function transformName(val, alias) {
      if (!val) {
        return val;
      }
      const peek = optionsList.value[alias].find(item => {
        return item.value === val;
      });
      return peek ? peek.label : val;
    }
    function selectFile(key) {
      SelectSignature({ detail: params.value, key: key }).then(async res => {
        if (res.length) {
          params.value[key] = [];
          res.forEach(async item => {
            params.value[key].push({
              name: `${item.docTitle}.pdf`,
              filename: `${item.docTitle}.pdf`,
              suffix: "pdf",
              id: item.id,
              isDownload: false,
              url: item.flowDocOssKey
            });
          });
        }
      });
    }
    async function handlePreview(row) {
      const previewUrl = await vm.proxy.$upload.downloadPath(
        `${row.url}`,
        `${row.name}.pdf`,
        1
      );
      pdfUrl.value = `https://fileview.oppein.com/onlinePreview?url=${window.encodeURIComponent(
        Base64.encode(previewUrl)
      )}`;
      fullViewPdf.value.openDialog(row);
    }
    function getDisabled(type) {
      if (route.query.type == "view") {
        return true;
      }
      if (route.query.isQualify && route.query.isJoin) {
        return type == "all" ? false : true;
      }
      if (route.query.isQualify && !route.query.isJoin) {
        return type == "isQualify" || type == "all" ? false : true;
      }
      return false;
    }
    function handleMarketAreaList() {
      marketAreaListRef.value.openDialog(params.value);
    }
    function updataMarketArea(row) {
      params.value.businessAreaName = row.regionStrName;
      params.value.businessAreaId = row.id;
      params.value.actualJoinAreaName = row.name;
      params.value.marketLevel = row.marketRankName;
      params.value.businessLineAreaCode = row.code;
    }
    function refreshContractInfo() {
      contractInfo.value.search();
    }
    onMounted(async () => {
      let provinces = await getRegoin(1);
      optionsList.value.province = provinces;
      optionsList.value.houseProvince = provinces;
      if (route.query.type != "add") {
        await getDetails();
        if (route.query.activeName == "record")
          changeHashWithoutReloading("followRecord");
      }
    });
    onActivated(async () => {
      await getDetails();
    });
    const handleDelete = (row, index, key) => {
      vm.proxy
        .$confirm("确认删除该条记录吗？", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          // 从数组中删除该条记录
          params.value[key].splice(index, 1);
          vm.proxy.$message({
            type: "success",
            message: "删除成功"
          });
        });
    };
    return {
      InvestmentCustommerForm,
      params,
      loading,
      optionsList,
      rules,
      route,
      investmentChannels,
      activeName,
      belongClassifyList,
      workHeader,
      followStatus,
      recordHeader,
      addRecordInfo,
      moment,
      tableData,
      signatureFile,
      marketAreaListRef,
      eleTableHeader,
      pdfUrl,
      fullViewPdf,
      contractInfo,
      changeHashWithoutReloading,
      changeBrandCategory,
      handleWorkClick,
      regoinChange,
      regoinHouseChange,
      handleTabClick,
      save,
      goBack,
      hideTab,
      handleRecordEmit,
      handleRecordAdd,
      brandCategoryFilter,
      filterChannel,
      filterInvestmentType,
      filterPositionStatus,
      changeChannel,
      refreshSignature,
      transformName,
      selectFile,
      getDisabled,
      handleMarketAreaList,
      updataMarketArea,
      handlePreview,
      handleDelete,
      refreshContractInfo,
      permissionMap
    };
  }
});
</script>
<style lang="scss" scoped>
.addInvestmentCustomer {
  .content {
    padding: 15px;
    padding-top: 60px;
  }
  .tips {
    color: #8e8c8c;
    font-size: 12px;
    padding-top: 1px;
  }
  .bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 15px;
    height: 50px;
    position: absolute;
    width: 86%;
    right: 20px;
    height: 52px;
    background-color: white;
    z-index: 999;
    margin-top: -7px;
  }
  .btn {
    margin-right: 30px;
    background-color: white;
    z-index: 999;
  }
  .title {
    font-size: 15px;
    font-weight: bold;
  }
  .table-title {
    font-size: 14px;
    font-weight: bold;
    margin-bottom: 10px;
    margin-left: 42px;
    margin-top: 10px;
  }
  .fixBtn {
    position: absolute;
    right: 50px;
    bottom: 30px;
    box-shadow: 0px 0px 10px rgb(0 0 0 / 35%);
    border-radius: 99px;
    background-color: #fff;
    padding: 0.5rem 0.4rem 0.25rem 0.4rem;
    text-align: center;
    z-index: 100;
    .scrollBox {
      border-bottom: 1px solid #eee;
      padding: 0.375rem 0;
      font-size: 0.7rem;
      cursor: pointer;
      img {
        width: 1.25rem;
      }
    }
    .toTopBtn {
      font-size: 30px;
    }
  }
}
</style>
