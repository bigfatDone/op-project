<template>
  <div class="page">
    <van-sticky>
      <HeaderBar ref="headerBar">
        <span slot="title">{{ route.query.title }}</span>
      </HeaderBar>
    </van-sticky>
    <div class="page_content" v-loading="loading">
      <el-form
        v-if="showForm"
        label-position="right"
        label-width="125px"
        :rules="rules"
        ref="ruleForm"
        :disabled="route.query.type == 'view'"
        :model="params"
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
          <el-collapse-item title="客户基本信息" name="basic" id="basic">
            <template slot="title">
              <div class="title">客户基本信息</div>
            </template>
            <el-row>
              <el-col :span="24" v-if="isFieldVisible('hasSysAgency')">
                <el-form-item label="是否体系内经销商" prop="hasSysAgency">
                  <el-select v-model="params.hasSysAgency" placeholder="请选择">
                    <el-option label="是" :value="true"> </el-option>
                    <el-option label="否" :value="false"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('hasCustomerIntend')">
                <el-form-item label="客户意向" prop="hasCustomerIntend">
                  <el-select
                    v-model="params.hasCustomerIntend"
                    placeholder="请选择"
                  >
                    <el-option label="有意向" :value="true"> </el-option>
                    <el-option label="无意向" :value="false"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('sourceChannel')">
                <el-form-item label="来源渠道" prop="sourceChannel">
                  <el-select
                    v-model="params.sourceChannel"
                    placeholder="请选择"
                  >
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
              <el-col :span="24" v-if="isFieldVisible('hasMeeting')">
                <el-form-item label="是否见面" prop="hasMeeting">
                  <el-select v-model="params.hasMeeting" placeholder="请选择">
                    <el-option label="是" :value="true"> </el-option>
                    <el-option label="否" :value="false"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('customerName')">
                <el-form-item label="客户姓名" prop="customerName">
                  <el-input
                    v-model="params.customerName"
                    placeholder="请输入"
                    maxlength="50"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('customerMobile')">
                <el-form-item label="客户手机号码" prop="customerMobile">
                  <el-input
                    v-model="params.customerMobile"
                    placeholder="请输入"
                    maxlength="20"
                    type="tel"
                  >
                    <template slot="append">
                      <a
                        style="color: rgb(240, 133, 25);"
                        :href="'tel:' + params.customerMobile"
                        @click="callPhone"
                        >拨号</a
                      >
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('gender')">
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
              <el-col
                :span="24"
                v-if="isFieldVisible('educationalQualifications')"
              >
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
              <el-col :span="24" v-if="isFieldVisible('maritalStatus')">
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
              <el-col
                :span="24"
                v-if="isFieldVisible('marriageCertificateUrl')"
              >
                <el-form-item label="结婚证" prop="marriageCertificateUrl">
                  <template slot="label"
                    >结婚证<el-tooltip
                      content="只能上传JPG、PNG、jpg格式文件文件,限制1个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.marriageCertificateUrl"
                    size="small"
                    multi-part
                    :max-length="1"
                    business-type="apply"
                    accept="jpg,png"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('spouseIdCardUrl')">
                <el-form-item prop="spouseIdCardUrl">
                  <template slot="label"
                    >配偶身份证<el-tooltip
                      content="只能上传JPG、PNG、jpg格式文件，限制1个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.spouseIdCardUrl"
                    size="small"
                    multi-part
                    :max-length="1"
                    business-type="apply"
                    accept="jpg,png"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('ethnic')">
                <el-form-item label="民族" prop="ethnic">
                  <el-input
                    v-model="params.ethnic"
                    maxlength="50"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('birthDate')">
                <el-form-item label="出生日期" prop="birthDate">
                  <el-date-picker
                    v-model="params.birthDate"
                    type="date"
                    placeholder="选择日期"
                    format="yyyy-MM-dd"
                    value-format="yyyy-MM-dd HH:mm:ss"
                    style="width: 100%"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('age')">
                <el-form-item label="年龄" prop="age">
                  <el-input
                    v-model="params.age"
                    placeholder="自动计算"
                    disabled
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('idCard')">
                <el-form-item label="身份证号码" prop="idCard">
                  <el-input
                    v-model="params.idCard"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('email')">
                <el-form-item label="邮箱" prop="email">
                  <el-input
                    v-model="params.email"
                    maxlength="50"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('houseCountyCode')">
                <el-form-item label="户籍所在城市" prop="houseCountyCode">
                  <el-row :gutter="2">
                    <el-col :span="22">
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
                    <el-col :span="22" style="padding-top: 5px;">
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
                    <el-col :span="22" style="padding-top: 5px;">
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
              <el-col :span="24" v-if="isFieldVisible('address')">
                <el-form-item label="详细地址" prop="address">
                  <el-input
                    v-model="params.address"
                    maxlength="100"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item title="费用信息" name="costMsg" id="costMsg">
            <template slot="title">
              <div class="title">费用信息</div>
            </template>
            <el-row>
              <el-col :span="24" v-if="isFieldVisible('performanceBondAmount')">
                <el-form-item
                  label="应缴履约保证金金额(元)"
                  prop="performanceBondAmount"
                >
                  <el-input-number
                    :precision="2"
                    :min="0.01"
                    :max="99999999"
                    v-model="params.performanceBondAmount"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('hasEarnestMoney')">
                <el-form-item label="是否已交保证金" prop="hasEarnestMoney">
                  <el-select
                    v-model="params.hasEarnestMoney"
                    placeholder="请选择"
                  >
                    <el-option label="是" :value="true"> </el-option>
                    <el-option label="否" :value="false"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="
                  params.hasEarnestMoney &&
                    isFieldVisible('intentDepositAmount')
                "
              >
                <el-form-item
                  label="实缴履约保证金金额(元)"
                  prop="intentDepositAmount"
                >
                  <el-input-number
                    :precision="2"
                    :min="0.01"
                    :max="99999999"
                    v-model="params.intentDepositAmount"
                    style="width: 100%"
                  ></el-input-number>
                  <div style="color: red; font-size: 12px; margin-top: 5px;">
                    已开收款金额：{{ params.totalReceivedAmount }}元
                  </div>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="
                  params.hasEarnestMoney &&
                    isFieldVisible('intentDepositAttment')
                "
              >
                <el-form-item
                  label="保证金金额收据"
                  prop="intentDepositAttment"
                >
                  <template slot="label"
                    >保证金金额收据<el-tooltip
                      content="只能上传JPG、PNG、jpg格式文件文件,限制20个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.intentDepositAttment"
                    size="small"
                    multi-part
                    :max-length="20"
                    business-type="apply"
                    accept="pdf,jpg,png"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('refundAmount')">
                <el-form-item label="退款金额(元)" prop="refundAmount">
                  <el-input-number
                    :precision="2"
                    :min="0.01"
                    :max="99999999"
                    v-model="params.refundAmount"
                    style="width: 100%"
                  ></el-input-number>
                  <div style="color: red; font-size: 12px; margin-top: 5px;">
                    已开退款金额：{{ params.totalRefundAmount }}元
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('refundVoucherUrl')">
                <el-form-item label="退款支付凭证" prop="refundVoucherUrl">
                  <template slot="label"
                    >退款支付凭证<el-tooltip
                      content="只能上传JPG、PNG、jpg格式文件文件,限制20个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.refundVoucherUrl"
                    size="small"
                    multi-part
                    :max-length="20"
                    business-type="apply"
                    accept="pdf,jpg,png"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('tkRemark')">
                <el-form-item label="退款说明" prop="tkRemark">
                  <el-input
                    v-model="params.tkRemark"
                    type="textarea"
                    :rows="2"
                    maxlength="1000"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item title="招商区域信息" name="areaMsg" id="areaMsg">
            <template slot="title">
              <div class="title">招商区域信息</div>
            </template>
            <el-row v-if="route.query.type == 'add'">
              <el-col :span="24">
                <div class="sub-title">
                  申请加盟区域信息
                </div>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('belongMarketClassify')">
                <el-form-item label="所属事业部" prop="belongMarketClassify">
                  <el-select
                    v-model="params.belongMarketClassify"
                    placeholder="请选择"
                    clearable
                    filterable
                    @change="getDetailConfig()"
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
              <el-col :span="24" v-if="isFieldVisible('channel')">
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
              <el-col
                :span="24"
                v-if="isFieldVisible('intendedBrandCategoryCodes')"
              >
                <el-form-item
                  label="品牌品类"
                  prop="intendedBrandCategoryCodes"
                >
                  <el-select
                    v-model="params.intendedBrandCategoryCodes"
                    placeholder="请先选择招商渠道！"
                    multiple
                    clearable
                    filterable
                    @change="changeBrandCategory"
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
              <el-col :span="24" v-if="isFieldVisible('intendedCountyCode')">
                <el-form-item label="欲投资城市" prop="intendedCountyCode">
                  <el-row :gutter="2">
                    <el-col :span="22">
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
                    <el-col :span="22" style="padding-top: 5px;">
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
                    <el-col :span="22" style="padding-top: 5px;">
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
                <div class="sub-title">
                  实际加盟信息
                </div>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('partnerType')">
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
              <el-col :span="24" v-if="isFieldVisible('franchiseChannel')">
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
              <el-col :span="24" v-if="isFieldVisible('franchiseType')">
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
                <div class="sub-title">
                  申请加盟区域信息
                </div>
              </el-col>
              <el-col :span="24">
                <el-form-item label="所属事业部:">
                  <div>{{ params.regionInfo.belongMarketClassifyName }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="招商渠道:">
                  <div>{{ filterChannel(params.regionInfo.channel) }}</div>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('intendedBrandCategoryCodes')"
              >
                <el-form-item
                  label="品牌品类"
                  prop="intendedBrandCategoryCodes"
                >
                  <el-select
                    v-model="params.intendedBrandCategoryCodes"
                    placeholder="请先选择招商渠道！"
                    multiple
                    clearable
                    filterable
                    @change="changeBrandCategory"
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
              <el-col :span="24" v-if="isFieldVisible('intendedCountyCode')">
                <el-form-item label="欲投资城市" prop="intendedCountyCode">
                  <el-row :gutter="2">
                    <el-col :span="22">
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
                    <el-col :span="22" style="padding-top: 5px;">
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
                    <el-col :span="22" style="padding-top: 5px;">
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
                <el-form-item label="欲加盟区域名称:">
                  <div>{{ params.regionInfo.name }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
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
              <el-col :span="24">
                <div class="sub-title">
                  实际加盟信息
                </div>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('partnerType')">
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
              <el-col :span="24" v-if="isFieldVisible('franchiseChannel')">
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
              <el-col :span="24" v-if="isFieldVisible('franchiseType')">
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
              <el-col :span="24" v-if="isFieldVisible('businessAreaName')">
                <el-form-item label="经营区域:" prop="businessAreaName">
                  <el-input
                    v-model="params.businessAreaName"
                    placeholder="请选择"
                    @focus="handleMarketAreaList"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="实际加盟区域名称:">
                  <div>{{ params.actualJoinAreaName }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="事业线区域编码:">
                  <div>{{ params.businessLineAreaCode }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('belongLineName')">
                <el-form-item label="所属线别:" prop="belongLineName">
                  <el-input
                    v-model="params.belongLineName"
                    maxlength="5"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="市场级别:">
                  <div>{{ params.marketLevel }}</div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            title="客户工作/经商信息"
            name="workMsg"
            id="workMsg"
          >
            <template slot="title">
              <div class="title">客户工作/经商信息</div>
            </template>
            <el-row>
              <el-col :span="24" v-if="isFieldVisible('hasDecorationCompany')">
                <el-form-item label="是否装企公司" prop="hasDecorationCompany">
                  <el-select
                    v-model="params.hasDecorationCompany"
                    placeholder="请选择"
                  >
                    <el-option label="是" :value="true"> </el-option>
                    <el-option label="否" :value="false"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('hasCompetitiveProductAgents')"
              >
                <el-form-item
                  label="是否竞品经销商"
                  prop="hasCompetitiveProductAgents"
                >
                  <el-select
                    v-model="params.hasCompetitiveProductAgents"
                    placeholder="请选择"
                  >
                    <el-option label="是" :value="true"> </el-option>
                    <el-option label="否" :value="false"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('currentBrand')">
                <el-form-item label="当前经营品牌" prop="currentBrand">
                  <el-input
                    v-model="params.currentBrand"
                    maxlength="50"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('currentCategory')">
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
              <el-col
                :span="24"
                v-if="isFieldVisible('customCooperateCategory')"
              >
                <el-form-item
                  label="定制合作品类"
                  prop="customCooperateCategory"
                >
                  <el-input
                    v-model="params.customCooperateCategory"
                    maxlength="50"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('cooperatePrice')">
                <el-form-item label="定制合作价格" prop="cooperatePrice">
                  <el-input-number
                    :precision="2"
                    v-model="params.cooperatePrice"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('currentShopArea')">
                <el-form-item label="当前经营店面面积" prop="currentShopArea">
                  <el-input-number
                    :precision="2"
                    v-model="params.currentShopArea"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('currentTurnover')">
                <el-form-item
                  label="当前经营项目年度销售业绩"
                  prop="currentTurnover"
                >
                  <el-input-number
                    :precision="2"
                    v-model="params.currentTurnover"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('teamSituation')">
                <el-form-item label="团队情况" prop="teamSituation">
                  <el-input
                    type="textarea"
                    :rows="2"
                    v-model="params.teamSituation"
                    placeholder="请填写"
                    maxlength="300"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('remark')">
                <el-form-item label="备注" prop="remark">
                  <el-input
                    type="textarea"
                    :rows="2"
                    v-model="params.remark"
                    placeholder="请填写"
                    maxlength="300"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('companyName')">
                <el-form-item label="公司名称" prop="companyName">
                  <el-input
                    v-model="params.companyName"
                    maxlength="100"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('companyAddress')">
                <el-form-item label="公司地址" prop="companyAddress">
                  <el-input
                    v-model="params.companyAddress"
                    maxlength="100"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('companyModel')">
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
              <el-col :span="24" v-if="isFieldVisible('legalPersonName')">
                <el-form-item label="法人姓名" prop="legalPersonName">
                  <el-input
                    v-model="params.legalPersonName"
                    maxlength="50"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('legalPersonRela')">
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
              <el-col :span="24" v-if="isFieldVisible('stockRightRatio')">
                <el-form-item label="本人股权占比(%)" prop="stockRightRatio">
                  <el-input-number
                    :precision="2"
                    :min="0"
                    :max="100"
                    v-model="params.stockRightRatio"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('businessAge')">
                <el-form-item label="经商年限" prop="businessAge">
                  <el-input-number
                    :precision="1"
                    :min="0.1"
                    :max="100"
                    v-model="params.businessAge"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('employeeNum')">
                <el-form-item label="员工数量" prop="employeeNum">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="999999"
                    v-model="params.employeeNum"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('shopNum')">
                <el-form-item label="门店数量" prop="shopNum">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="999999"
                    v-model="params.shopNum"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('shopAreaSum')">
                <el-form-item label="门店总面积(m²)" prop="shopAreaSum">
                  <el-input-number
                    :precision="2"
                    :min="0"
                    :max="99999999"
                    v-model="params.shopAreaSum"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('shopAddress')">
                <el-form-item label="门店地址" prop="shopAddress">
                  <el-input
                    v-model="params.shopAddress"
                    type="textarea"
                    :rows="2"
                    maxlength="200"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('shopRentSituation')">
                <el-form-item label="门店租赁情况" prop="shopRentSituation">
                  <el-input
                    v-model="params.shopRentSituation"
                    type="textarea"
                    :rows="2"
                    maxlength="500"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" style="margin-top: 20px;">
                <div class="sub-title">
                  历年工作/经商信息
                  <el-button
                    style="margin-left: 20px"
                    size="mini"
                    type="primary"
                    @click="handleWorkAdd"
                    v-if="route.query.type != 'view'"
                    >新增
                  </el-button>
                </div>
                <el-collapse v-model="workName">
                  <div
                    v-for="(work, index) in params.workBusinessHis"
                    :key="work.id || index"
                  >
                    <el-collapse-item
                      :title="'工作记录' + (index + 1)"
                      :name="index"
                    >
                      <template slot="title">
                        <div class="title">{{ "工作记录" + (index + 1) }}</div>
                        <el-button
                          size="mini"
                          type="danger"
                          style="padding: 5px 15px;margin-left: 10px;"
                          @click="handleWorkDelete(index)"
                          v-if="route.query.type != 'view'"
                          >删除</el-button
                        >
                      </template>
                      <el-row>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('workBusinessHis.city')"
                        >
                          <el-form-item
                            label="公司所在城市"
                            :prop="'workBusinessHis.' + index + '.city'"
                            :rules="{
                              required: isFieldRequired('workBusinessHis.city'),
                              message: '请输入公司所在城市',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="work.city"
                              placeholder="请输入"
                              maxlength="100"
                            ></el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('workBusinessHis.scale')"
                        >
                          <el-form-item
                            label="公司经营规模"
                            :prop="'workBusinessHis.' + index + '.scale'"
                            :rules="{
                              required: isFieldRequired(
                                'workBusinessHis.scale'
                              ),
                              message: '请输入公司经营规模',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="work.scale"
                              placeholder="请输入"
                              maxlength="100"
                            ></el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('workBusinessHis.startDate')"
                        >
                          <el-form-item
                            label="任职开始日期"
                            :prop="'workBusinessHis.' + index + '.startDate'"
                            :rules="[
                              {
                                required: isFieldRequired(
                                  'workBusinessHis.startDate'
                                ),
                                message: '请选择开始日期',
                                trigger: ['blur', 'change']
                              },
                              {
                                validator: (rule, value, callback) =>
                                  validateWorkStartDate(work, value, callback),
                                trigger: ['blur', 'change']
                              }
                            ]"
                          >
                            <el-date-picker
                              v-model="work.startDate"
                              type="date"
                              placeholder="选择日期"
                              format="yyyy-MM-dd"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              style="width: 100%"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('workBusinessHis.endDate')"
                        >
                          <el-form-item
                            label="任职结束日期"
                            :prop="'workBusinessHis.' + index + '.endDate'"
                            :rules="[
                              {
                                required: isFieldRequired(
                                  'workBusinessHis.endDate'
                                ),
                                message: '请选择结束日期',
                                trigger: ['blur', 'change']
                              },
                              {
                                validator: (rule, value, callback) =>
                                  validateWorkEndDate(work, value, callback),
                                trigger: ['blur', 'change']
                              }
                            ]"
                          >
                            <el-date-picker
                              v-model="work.endDate"
                              type="date"
                              placeholder="选择日期"
                              format="yyyy-MM-dd"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              style="width: 100%"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible('workBusinessHis.yearsOfService')
                          "
                        >
                          <el-form-item label="任职年限">
                            <div>{{ work.yearsOfService }} 年</div>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('workBusinessHis.position')"
                        >
                          <el-form-item
                            label="任职岗位"
                            :prop="'workBusinessHis.' + index + '.position'"
                            :rules="{
                              required: isFieldRequired(
                                'workBusinessHis.position'
                              ),
                              message: '请输入任职岗位',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="work.position"
                              placeholder="请输入"
                              maxlength="50"
                            ></el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'workBusinessHis.numberOfPeopleManaged'
                            )
                          "
                        >
                          <el-form-item
                            label="管理人数"
                            :prop="
                              'workBusinessHis.' +
                                index +
                                '.numberOfPeopleManaged'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'workBusinessHis.numberOfPeopleManaged'
                              ),
                              message: '请输入管理人数',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input-number
                              v-model.number="work.numberOfPeopleManaged"
                              :max="999999999"
                              :min="1"
                              :precision="0"
                              style="width: 100%"
                            ></el-input-number>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible('workBusinessHis.jobDescription')
                          "
                        >
                          <el-form-item
                            label="工作内容"
                            :prop="
                              'workBusinessHis.' + index + '.jobDescription'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'workBusinessHis.jobDescription'
                              ),
                              message: '请输入工作内容',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="work.jobDescription"
                              type="textarea"
                              :rows="2"
                              placeholder="请输入"
                              maxlength="300"
                            ></el-input>
                          </el-form-item>
                        </el-col>
                      </el-row>
                    </el-collapse-item>
                  </div>
                </el-collapse>
                <div
                  v-if="
                    !params.workBusinessHis ||
                      params.workBusinessHis.length === 0
                  "
                  style="text-align: center; color: #999; padding: 20px;"
                >
                  暂无工作记录
                </div>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            title="加盟区域经营分析"
            name="areaAnalyse"
            id="areaAnalyse"
          >
            <template slot="title">
              <div class="title">加盟区域经营分析</div>
            </template>
            <el-row>
              <el-col
                :span="24"
                v-if="isFieldVisible('previousYearTransferredSales')"
              >
                <el-form-item
                  label="上年度转让门店业绩"
                  prop="previousYearTransferredSales"
                >
                  <el-input
                    v-model="params.previousYearTransferredSales"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('currentYearSalesAtTransfer')"
              >
                <el-form-item
                  label="截止转让时当年度业绩"
                  prop="currentYearSalesAtTransfer"
                >
                  <el-input
                    v-model="params.currentYearSalesAtTransfer"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('localMarketAnalysis')">
                <el-form-item label="当地市场分析" prop="localMarketAnalysis">
                  <el-input
                    v-model="params.localMarketAnalysis"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('previousYearGdpDesc')">
                <el-form-item
                  label="上一年度GDP情况描述"
                  prop="previousYearGdpDesc"
                >
                  <el-input
                    v-model="params.previousYearGdpDesc"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入加盟区域经济、人口、交房、卖场情况"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('previousYearPopulation')"
              >
                <el-form-item
                  label="上一年度人口数量"
                  prop="previousYearPopulation"
                >
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="99999999"
                    v-model="params.previousYearPopulation"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('houseDeliveryDesc')">
                <el-form-item label="交房情况描述" prop="houseDeliveryDesc">
                  <el-input
                    v-model="params.houseDeliveryDesc"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('shoppingMallDesc')">
                <el-form-item label="卖场情况描述" prop="shoppingMallDesc">
                  <el-input
                    v-model="params.shoppingMallDesc"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="1000"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('largeBusinessPerformance')"
              >
                <el-form-item
                  label="大商业绩情况"
                  prop="largeBusinessPerformance"
                >
                  <el-input
                    v-model="params.largeBusinessPerformance"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('competitorLayoutAndSales')"
              >
                <el-form-item
                  label="竞品布局及业绩情况"
                  prop="competitorLayoutAndSales"
                >
                  <el-input
                    v-model="params.competitorLayoutAndSales"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('localDecorationCompanies')"
              >
                <el-form-item
                  label="当地装修公司情况"
                  prop="localDecorationCompanies"
                >
                  <el-input
                    v-model="params.localDecorationCompanies"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('decorationCompanyName')">
                <el-form-item label="装修公司名称" prop="decorationCompanyName">
                  <el-input
                    v-model="params.decorationCompanyName"
                    type="textarea"
                    :rows="2"
                    placeholder="请输入"
                    maxlength="500"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('localRanking')">
                <el-form-item label="当地排名" prop="localRanking">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="99999999"
                    v-model="params.localRanking"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('completedHouseholds')">
                <el-form-item label="完工户数" prop="completedHouseholds">
                  <el-input-number
                    :precision="0"
                    :min="0"
                    :max="99999999"
                    v-model="params.completedHouseholds"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('storeArea')">
                <el-form-item label="店面面积(m²)" prop="storeArea">
                  <el-input-number
                    :precision="2"
                    :min="1"
                    :max="999999.99"
                    v-model="params.storeArea"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('averageOrderValue')">
                <el-form-item label="均单值（万元）" prop="averageOrderValue">
                  <el-input-number
                    v-model="params.averageOrderValue"
                    :max="99999999"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            title="加盟经营计划与承诺"
            name="planPromise"
            id="planPromise"
          >
            <template slot="title">
              <div class="title">加盟经营计划与承诺</div>
            </template>
            <el-row>
              <el-col :span="24" v-if="isFieldVisible('companyApplication')">
                <el-form-item
                  label="是否公司名义申请"
                  prop="companyApplication"
                >
                  <el-select
                    v-model="params.companyApplication"
                    placeholder="请选择"
                  >
                    <el-option label="是" :value="true"> </el-option>
                    <el-option label="否" :value="false"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('applicationCompanyName')"
              >
                <el-form-item
                  label="申请公司名称"
                  prop="applicationCompanyName"
                >
                  <el-input
                    v-model="params.applicationCompanyName"
                    maxlength="100"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('applicationCompanyEstablishmentDate')"
              >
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
              <el-col
                :span="24"
                v-if="isFieldVisible('applicationCompanyAddress')"
              >
                <el-form-item
                  label="申请公司地址"
                  prop="applicationCompanyAddress"
                >
                  <el-input
                    v-model="params.applicationCompanyAddress"
                    maxlength="100"
                    placeholder="请输入"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('franchiseMode')">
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
              <el-col
                :span="24"
                v-if="isFieldVisible('cooperationPeopleCount')"
              >
                <el-form-item label="合作人数" prop="cooperationPeopleCount">
                  <el-input-number
                    :precision="0"
                    :min="1"
                    :max="10"
                    v-model="params.cooperationPeopleCount"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('personalShareRatio')">
                <el-form-item label="本人持股比例(%)" prop="personalShareRatio">
                  <el-input-number
                    :precision="1"
                    :min="0"
                    :max="100"
                    v-model="params.personalShareRatio"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('plannedInvestment')">
                <el-form-item
                  label="计划投入资金(万元)"
                  prop="plannedInvestment"
                >
                  <el-input-number
                    :precision="1"
                    :min="1"
                    :max="9999999.9"
                    v-model="params.plannedInvestment"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('annualSalesPlan')">
                <el-form-item label="年度销售计划(万元)" prop="annualSalesPlan">
                  <el-input-number
                    :precision="1"
                    :min="1"
                    :max="9999999.9"
                    v-model="params.annualSalesPlan"
                    style="width: 100%"
                  ></el-input-number>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('voluntaryCompetitorTerminationDate')"
              >
                <el-form-item
                  label="自愿放弃竞品合作终止日期"
                  prop="voluntaryCompetitorTerminationDate"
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
              <el-col
                :span="24"
                v-if="isFieldVisible('cooperationSuccessDate')"
              >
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
              <el-col :span="24" style="margin-top: 20px;">
                <div class="sub-title">
                  布局计划/承诺
                  <el-button
                    style="margin-left: 20px"
                    size="mini"
                    type="primary"
                    @click="handlePlanAdd"
                    v-if="route.query.type != 'view'"
                    >新增
                  </el-button>
                </div>
                <el-collapse v-model="planName">
                  <div
                    v-for="(plan, index) in params.potentialStoreLayoutList"
                    :key="plan.id || index"
                  >
                    <el-collapse-item
                      :title="'布局计划' + (index + 1)"
                      :name="index"
                    >
                      <template slot="title">
                        <div class="title">{{ "布局计划" + (index + 1) }}</div>
                        <el-button
                          size="mini"
                          type="danger"
                          style="padding: 5px 15px;margin-left: 10px;"
                          @click="handlePlanDelete(index)"
                          v-if="route.query.type != 'view'"
                          >删除</el-button
                        >
                      </template>
                      <el-row>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.storeAddressCode'
                            )
                          "
                        >
                          <el-form-item
                            label="店面地址"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.storeAddressCode'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.storeAddressCode'
                              ),
                              message: '请选择店面地址',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <op-region-select
                              v-model="plan.storeAddressCode"
                              @chooseRegionData="
                                pid => handlePlanRegionChange(pid, index)
                              "
                              :type="3"
                            ></op-region-select>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.detailedStoreAddress'
                            )
                          "
                        >
                          <el-form-item
                            label="店面详细地址"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.detailedStoreAddress'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.detailedStoreAddress'
                              ),
                              message: '请输入店面详细地址',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="plan.detailedStoreAddress"
                              type="textarea"
                              :rows="2"
                              placeholder="请输入店面详细地址"
                              maxlength="100"
                            ></el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.renovationType'
                            )
                          "
                        >
                          <el-form-item
                            label="整改类型"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.renovationType'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.renovationType'
                              ),
                              message: '请选择整改类型',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-select
                              v-model="plan.renovationType"
                              placeholder="请选择"
                              clearable
                              filterable
                              @change="
                                value =>
                                  handlePlanSelectChange(
                                    value,
                                    index,
                                    'renovationTypeName',
                                    'reformtype'
                                  )
                              "
                            >
                              <el-option
                                v-for="item in optionsList.reformtype"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                              >
                              </el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.storeNature'
                            )
                          "
                        >
                          <el-form-item
                            label="店面性质"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.storeNature'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.storeNature'
                              ),
                              message: '请选择店面性质',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-select
                              v-model="plan.storeNature"
                              placeholder="请选择"
                              clearable
                              filterable
                              @change="
                                value =>
                                  handlePlanSelectChange(
                                    value,
                                    index,
                                    'storeNatureName',
                                    'storeNature'
                                  )
                              "
                            >
                              <el-option
                                v-for="item in optionsList.storeNature"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                              >
                              </el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.oldStoreName'
                            )
                          "
                        >
                          <el-form-item
                            label="承接老商店面名称"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.oldStoreName'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.oldStoreName'
                              ),
                              message: '请输入承接老商店面名称',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="plan.oldStoreName"
                              type="textarea"
                              :rows="2"
                              placeholder="请输入承接老商店面名称"
                              maxlength="100"
                            ></el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.storeChannel'
                            )
                          "
                        >
                          <el-form-item
                            label="店面属性"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.storeChannel'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.storeChannel'
                              ),
                              message: '请选择店面属性',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-select
                              v-model="plan.storeChannel"
                              placeholder="请选择"
                              clearable
                              filterable
                              @change="
                                value =>
                                  handlePlanSelectChange(
                                    value,
                                    index,
                                    'storeChannelName',
                                    'shopChannel'
                                  )
                              "
                            >
                              <el-option
                                v-for="item in optionsList.shopChannel"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                              >
                              </el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible('potentialStoreLayoutList.storeType')
                          "
                        >
                          <el-form-item
                            label="店面类型"
                            :prop="
                              'potentialStoreLayoutList.' + index + '.storeType'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.storeType'
                              ),
                              message: '请选择店面类型',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-select
                              v-model="plan.storeType"
                              placeholder="请选择"
                              clearable
                              filterable
                              @change="
                                value =>
                                  handlePlanSelectChange(
                                    value,
                                    index,
                                    'storeTypeName',
                                    'shopType'
                                  )
                              "
                            >
                              <el-option
                                v-for="item in optionsList.shopType"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                              >
                              </el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.staffingRequirements'
                            )
                          "
                        >
                          <el-form-item
                            label="人员配置要求"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.staffingRequirements'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.staffingRequirements'
                              ),
                              message: '请输入人员配置要求',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="plan.staffingRequirements"
                              type="textarea"
                              :rows="2"
                              placeholder="请输入人员配置要求"
                              maxlength="1000"
                            ></el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.plannedStoreArea'
                            )
                          "
                        >
                          <el-form-item
                            label="计划开店面积(m²)"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.plannedStoreArea'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.plannedStoreArea'
                              ),
                              message: '请输入计划开店面积',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input-number
                              v-model="plan.plannedStoreArea"
                              :precision="2"
                              :min="1"
                              :max="9999999.99"
                              style="width: 100%"
                            ></el-input-number>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.minStoreAreaRequirement'
                            )
                          "
                        >
                          <el-form-item
                            label="最低店面面积要求(m²)"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.minStoreAreaRequirement'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.minStoreAreaRequirement'
                              ),
                              message: '请输入最低店面面积要求',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input-number
                              v-model="plan.minStoreAreaRequirement"
                              :precision="2"
                              :min="1"
                              :max="9999999.99"
                              style="width: 100%"
                            ></el-input-number>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.openingOrRenovationDeadline'
                            )
                          "
                        >
                          <el-form-item
                            label="开店/整改截止时间"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.openingOrRenovationDeadline'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.openingOrRenovationDeadline'
                              ),
                              message: '请选择开店/整改截止时间',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-date-picker
                              v-model="plan.openingOrRenovationDeadline"
                              type="date"
                              placeholder="选择日期"
                              format="yyyy-MM-dd"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              style="width: 100%"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.displayDesignDeadline'
                            )
                          "
                        >
                          <el-form-item
                            label="展示设计点将截止时间"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.displayDesignDeadline'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.displayDesignDeadline'
                              ),
                              message: '请选择展示设计点将截止时间',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-date-picker
                              v-model="plan.displayDesignDeadline"
                              type="date"
                              placeholder="选择日期"
                              format="yyyy-MM-dd"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              style="width: 100%"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.sampleCompletionDeadline'
                            )
                          "
                        >
                          <el-form-item
                            label="完成下样截止时间"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.sampleCompletionDeadline'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.sampleCompletionDeadline'
                              ),
                              message: '请选择完成下样截止时间',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-date-picker
                              v-model="plan.sampleCompletionDeadline"
                              type="date"
                              placeholder="选择日期"
                              format="yyyy-MM-dd"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              style="width: 100%"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialStoreLayoutList.annualMinReturnTarget'
                            )
                          "
                        >
                          <el-form-item
                            label="本年度最低回款目标(万元)"
                            :prop="
                              'potentialStoreLayoutList.' +
                                index +
                                '.annualMinReturnTarget'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialStoreLayoutList.annualMinReturnTarget'
                              ),
                              message: '请输入本年度最低回款目标',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input-number
                              v-model="plan.annualMinReturnTarget"
                              :precision="2"
                              :min="1"
                              :max="9999999.99"
                              style="width: 100%"
                            ></el-input-number>
                          </el-form-item>
                        </el-col>
                      </el-row>
                    </el-collapse-item>
                  </div>
                </el-collapse>
                <div
                  v-if="
                    !params.potentialStoreLayoutList ||
                      params.potentialStoreLayoutList.length === 0
                  "
                  style="text-align: center; color: #999; padding: 20px;"
                >
                  暂无布局计划
                </div>
              </el-col>
              <el-col :span="24" style="margin-top: 20px;">
                <div class="sub-title">
                  广告投放计划/承诺
                  <el-button
                    style="margin-left: 20px"
                    size="mini"
                    type="primary"
                    @click="handleAdvertisingAdd"
                    v-if="route.query.type != 'view'"
                    >新增
                  </el-button>
                </div>
                <el-collapse v-model="advertisingName">
                  <div
                    v-for="(advertising,
                    index) in params.potentialAdvertisingList"
                    :key="advertising.id || index"
                  >
                    <el-collapse-item
                      :title="'广告投放' + (index + 1)"
                      :name="index"
                    >
                      <template slot="title">
                        <div class="title">{{ "广告投放" + (index + 1) }}</div>
                        <el-button
                          size="mini"
                          type="danger"
                          style="padding: 5px 15px;margin-left: 10px;"
                          @click="handleAdvertisingDelete(index)"
                          v-if="route.query.type != 'view'"
                          >删除</el-button
                        >
                      </template>
                      <el-row>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialAdvertisingList.placementDeadline'
                            )
                          "
                        >
                          <el-form-item
                            label="投放截止日期"
                            :prop="
                              'potentialAdvertisingList.' +
                                index +
                                '.placementDeadline'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialAdvertisingList.placementDeadline'
                              ),
                              message: '请选择投放截止日期',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-date-picker
                              v-model="advertising.placementDeadline"
                              type="date"
                              placeholder="选择日期"
                              format="yyyy-MM-dd"
                              value-format="yyyy-MM-dd HH:mm:ss"
                              style="width: 100%"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialAdvertisingList.minPlacementAmount'
                            )
                          "
                        >
                          <el-form-item
                            label="投放最低金额(万元)"
                            :prop="
                              'potentialAdvertisingList.' +
                                index +
                                '.minPlacementAmount'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialAdvertisingList.minPlacementAmount'
                              ),
                              message: '请输入投放最低金额',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input-number
                              v-model="advertising.minPlacementAmount"
                              :precision="2"
                              :min="1"
                              :max="9999999.99"
                              style="width: 100%"
                            ></el-input-number>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'potentialAdvertisingList.placementType'
                            )
                          "
                        >
                          <el-form-item
                            label="投放类型"
                            :prop="
                              'potentialAdvertisingList.' +
                                index +
                                '.placementType'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'potentialAdvertisingList.placementType'
                              ),
                              message: '请选择投放类型',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-select
                              v-model="advertising.placementType"
                              placeholder="请选择"
                              clearable
                              filterable
                            >
                              <el-option
                                v-for="item in optionsList.throwType"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                              >
                              </el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                      </el-row>
                    </el-collapse-item>
                  </div>
                </el-collapse>
                <div
                  v-if="
                    !params.potentialAdvertisingList ||
                      params.potentialAdvertisingList.length === 0
                  "
                  style="text-align: center; color: #999; padding: 20px;"
                >
                  暂无广告投放计划
                </div>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            title="加盟相关资料附件"
            name="dataAttachment"
            id="dataAttachment"
          >
            <template slot="title">
              <div class="title">加盟相关资料附件</div>
            </template>
            <el-row>
              <el-col :span="24" v-if="isFieldVisible('idCardFront')">
                <el-form-item prop="idCardFront">
                  <template slot="label"
                    >身份证正面<el-tooltip
                      content="只能上传JPG、PNG、jpg格式文件，限制1个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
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
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('idCardBack')">
                <el-form-item prop="idCardBack">
                  <template slot="label"
                    >身份证反面<el-tooltip
                      content="只能上传JPG、PNG、jpg格式文件，限制1个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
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
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('educationCertificate')">
                <el-form-item prop="educationCertificate">
                  <template slot="label"
                    >相关学历附件<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.educationCertificate"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('personalAssetProof')">
                <el-form-item prop="personalAssetProof">
                  <template slot="label"
                    >个人资产证明附件<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.personalAssetProof"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('creditReport')">
                <el-form-item prop="creditReport">
                  <template slot="label"
                    >信用报告附件<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.creditReport"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('taxRecords')">
                <el-form-item prop="taxRecords">
                  <template slot="label"
                    >税务记录附件<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.taxRecords"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('leaseContractOrPropertyProof')"
              >
                <el-form-item prop="leaseContractOrPropertyProof">
                  <template slot="label"
                    >店铺租赁合同/产权证明（如有）<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.leaseContractOrPropertyProof"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('businessLicense')">
                <el-form-item prop="businessLicense">
                  <template slot="label"
                    >营业执照附件（如有）<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.businessLicense"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="
                  isFieldVisible('franchiseeFairnessCommitment') &&
                    route.query.type != 'add'
                "
              >
                <el-form-item prop="franchiseeFairnessCommitment">
                  <template slot="label"
                    >加盟类签订协议<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.franchiseeFairnessCommitment"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="false"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('otherSupportMaterialsInternal')"
              >
                <el-form-item prop="otherSupportMaterialsInternal">
                  <template slot="label"
                    >其他支持材料（内部提供）<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.otherSupportMaterialsInternal"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="
                  isFieldVisible('exitAgreementUrl') &&
                    route.query.type != 'add'
                "
              >
                <el-form-item prop="exitAgreementUrl">
                  <template slot="label"
                    >转让类签订协议<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.exitAgreementUrl"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="false"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="isFieldVisible('otherSupportMaterialsCustomer')"
              >
                <el-form-item prop="otherSupportMaterialsCustomer">
                  <template slot="label"
                    >其他支持材料（客户提供）<el-tooltip
                      content="只能上传JPG、PNG、jpg、PDF、WORD、zip、txt、rar、xls、doc、docx格式文件，限制10个"
                      placement="top"
                    >
                      <i class="el-icon-question"></i> </el-tooltip
                  ></template>
                  <op-file-upload
                    appCode="ASSP"
                    subAppCode="ASSPPC001"
                    multiple
                    sysPlatForm="ASSP"
                    v-model="params.otherSupportMaterialsCustomer"
                    size="small"
                    multi-part
                    :max-length="10"
                    business-type="apply"
                    accept="jpg,png,pdf,doc,docx,zip,txt,rar,xls"
                    :isUpload="!getDisabled()"
                  ></op-file-upload>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            title="客户跟进记录"
            name="followRecord"
            id="followRecord"
          >
            <template slot="title">
              <div class="title">客户跟进记录</div>
            </template>
            <el-row>
              <el-col :span="24" v-if="isFieldVisible('status')">
                <el-form-item label="跟进状态" prop="status">
                  <el-select
                    v-model="params.status"
                    placeholder="请选择"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in optionsList.followStatus"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-button
                  size="mini"
                  type="primary"
                  icon="el-icon-plus"
                  style="margin-left: 20px;margin-bottom: 10px;"
                  @click="handleRecordAdd()"
                  >新增</el-button
                >
              </el-col>
              <el-col :span="23" style="margin: 0 10px;">
                <el-collapse v-model="recordName">
                  <div
                    v-for="(record, index) in params.followRecordInfoList"
                    :key="record.id"
                  >
                    <el-collapse-item
                      :title="'跟进记录' + (index + 1)"
                      :name="index"
                    >
                      <template slot="title">
                        <div class="title">{{ "跟进记录" + (index + 1) }}</div>
                        <el-button
                          size="mini"
                          type="danger"
                          style="padding: 5px 15px;margin-left: 20px;"
                          v-if="!hasId(record.id)"
                          @click="handleRecordDelete(index)"
                          >删除</el-button
                        >
                      </template>
                      <el-row>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('followRecordInfoList.followDt')"
                        >
                          <el-form-item
                            label="跟进日期"
                            :prop="
                              'followRecordInfoList.' + index + '.followDt'
                            "
                            :rules="[
                              {
                                required: isFieldRequired(
                                  'followRecordInfoList.followDt'
                                ),
                                message: '请选择跟进日期',
                                trigger: ['blur', 'change']
                              }
                            ]"
                          >
                            <el-date-picker
                              v-model="record.followDt"
                              type="date"
                              format="yyyy-MM-dd"
                              value-format="timestamp"
                              :disabled="hasId(record.id)"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('followRecordInfoList.type')"
                        >
                          <el-form-item
                            label="跟进形式"
                            :prop="'followRecordInfoList.' + index + '.type'"
                            :rules="{
                              required: isFieldRequired(
                                'followRecordInfoList.type'
                              ),
                              message: '请选择跟进形式',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-select
                              v-model="record.type"
                              placeholder="请选择"
                              clearable
                              filterable
                              :disabled="hasId(record.id)"
                            >
                              <el-option
                                v-for="item in optionsList.followType"
                                :key="item.value"
                                :label="item.label"
                                :value="item.value"
                              >
                              </el-option>
                            </el-select>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible('followRecordInfoList.situationDesc')
                          "
                        >
                          <el-form-item
                            label="跟进情况描述"
                            :prop="
                              'followRecordInfoList.' + index + '.situationDesc'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'followRecordInfoList.situationDesc'
                              ),
                              message: '请输入跟进情况描述',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="record.situationDesc"
                              type="textarea"
                              :row="2"
                              placeholder="请填写"
                              maxlength="1000"
                              :disabled="hasId(record.id)"
                            >
                            </el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="isFieldVisible('followRecordInfoList.nextStep')"
                        >
                          <el-form-item
                            label="下一步计划"
                            :prop="
                              'followRecordInfoList.' + index + '.nextStep'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'followRecordInfoList.nextStep'
                              ),
                              message: '请输入下一步计划',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-input
                              v-model="record.nextStep"
                              type="textarea"
                              :row="2"
                              placeholder="请填写"
                              maxlength="1000"
                              :disabled="hasId(record.id)"
                            >
                            </el-input>
                          </el-form-item>
                        </el-col>
                        <el-col
                          :span="24"
                          v-if="
                            isFieldVisible(
                              'followRecordInfoList.nextStepRemindDt'
                            )
                          "
                        >
                          <el-form-item
                            label="下一步跟进计划提醒"
                            :prop="
                              'followRecordInfoList.' +
                                index +
                                '.nextStepRemindDt'
                            "
                            :rules="{
                              required: isFieldRequired(
                                'followRecordInfoList.nextStepRemindDt'
                              ),
                              message: '请选择下一步跟进计划提醒',
                              trigger: ['blur', 'change']
                            }"
                          >
                            <el-date-picker
                              v-model="record.nextStepRemindDt"
                              type="date"
                              format="yyyy-MM-dd"
                              value-format="timestamp"
                              :disabled="hasId(record.id)"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                        <el-col :span="24">
                          <el-form-item label="跟进人">
                            <div>{{ record.followPersonName }}</div>
                          </el-form-item>
                        </el-col>
                        <el-col :span="24">
                          <el-form-item label="跟进人工号">
                            <div>{{ record.followPersonNo }}</div>
                          </el-form-item>
                        </el-col>
                        <el-col :span="24">
                          <el-form-item label="跟进记录时间">
                            <el-date-picker
                              v-model="record.createDt"
                              type="date"
                              disabled
                              format="yyyy-MM-dd HH:mm:ss"
                              value-format="timestamp"
                            ></el-date-picker>
                          </el-form-item>
                        </el-col>
                      </el-row>
                    </el-collapse-item>
                  </div>
                </el-collapse>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            title="推荐人信息"
            name="recommendMsg"
            id="recommendMsg"
          >
            <template slot="title">
              <div class="title">推荐人信息</div>
            </template>
            <el-row>
              <el-col :span="24" v-if="isFieldVisible('recommendedFranchise')">
                <el-form-item
                  label="是否为推荐加盟"
                  prop="recommendedFranchise"
                >
                  <el-select
                    v-model="params.recommendedFranchise"
                    placeholder="请选择"
                  >
                    <el-option label="是" value="是"> </el-option>
                    <el-option label="否" value="否"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('recommendationType')">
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
              <el-col :span="24" v-if="isFieldVisible('recommenderName')">
                <el-form-item label="推荐人姓名" prop="recommenderName">
                  <div>{{ params.recommenderName }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('recommenderNo')">
                <el-form-item label="推荐人工号" prop="recommenderNo">
                  <div>{{ params.recommenderNo }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('recommenderPhone')">
                <el-form-item label="推荐人电话" prop="recommenderPhone">
                  <div>{{ params.recommenderPhone }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('calculateCommission')">
                <el-form-item
                  label="是否核算招商提成"
                  prop="calculateCommission"
                >
                  <el-select
                    v-model="params.calculateCommission"
                    placeholder="请选择"
                  >
                    <el-option label="是" value="是"> </el-option>
                    <el-option label="否" value="否"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24" v-if="isFieldVisible('gloveSampleTime')">
                <el-form-item label="首套下样时间" prop="gloveSampleTime">
                  <el-date-picker
                    v-model="params.gloveSampleTime"
                    type="datetime"
                    placeholder="选择日期时间"
                    format="yyyy-MM-dd HH:mm:ss"
                    value-format="timestamp"
                    style="width: 100%"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item
            title="招商专员信息"
            name="investmentPersonInfo"
            v-if="route.query.type != 'add' && params.assignCO"
            id="investmentPersonInfo"
          >
            <template slot="title">
              <div class="title">招商专员信息</div>
            </template>
            <el-row>
              <el-col>
                <el-form-item label="招商专员姓名:" label-width="150px">
                  <div>{{ params.assignCO.staffName }}</div>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="招商专员工号:" label-width="150px">
                  <div>{{ params.assignCO.staffNo }}</div>
                </el-form-item>
              </el-col>
              <el-col>
                <el-form-item label="招商专员手机号码:" label-width="150px">
                  <div>{{ params.assignCO.staffMobile }}</div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="任职状态:" label-width="150px">
                  <div>
                    {{ filterPositionStatus(params.assignCO.staffStatus) }}
                  </div>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="所属部门:" label-width="150px">
                  <div>{{ params.assignCO.staffDepartment }}</div>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-form>
      <div class="page_footer" v-if="route.query.type != 'view'">
        <van-button
          type="primary"
          color="#f08519"
          size="normal"
          plain
          class="page_footer_btn"
          @click="goBack()"
          >返回</van-button
        >
        <van-button
          type="primary"
          size="normal"
          color="#f08519"
          class="page_footer_btn"
          style="width: 95px;"
          v-if="route.query.type != 'add'"
          @click="editMore()"
          >编辑更多</van-button
        >
        <van-button
          type="primary"
          size="normal"
          color="#f08519"
          class="page_footer_btn"
          @click="save()"
          >保存</van-button
        >
      </div>
    </div>
    <moreOperate
      :isShow.sync="isShow"
      :scopeRow="rowData"
      :isTarget="true"
    ></moreOperate>
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, watch, onMounted, computed } from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import investment from "@/api/investment.js";
import uc from "@/api/uc";
import dayjs from "dayjs";
import useUserInfo from "@/hooks/useUserInfo";
import moreOperate from "./components/moreOperate.vue";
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
  followStatus,
  jionType,
  joinBusinessModel,
  recommendationTypes,
  storeNature,
  throwType
} from "./constract/dic";
import { HookFunction } from "@oppein/oppein-component";
const { useDictData } = HookFunction;
import { useClassify } from "./composables/useClassify";
import { Toast, Sticky } from "vant";

Vue.use(Sticky);
export default defineComponent({
  components: { moreOperate },
  setup() {
    const {
      getDictData,
      ROOT_SHOP_AGENT_TYPE,
      ROOT_ASSP_reform_type,
      ROOT_ASSP_shop_channel,
      ROOT_MARKET_FRANCHISE_TYPE,
      ROOT_ASSP_new_shop_type
    } = useDictData([
      "ROOT_SHOP_AGENT_TYPE",
      "ROOT_ASSP_reform_type",
      "ROOT_ASSP_shop_channel",
      "ROOT_MARKET_FRANCHISE_TYPE",
      "ROOT_ASSP_new_shop_type"
    ]);
    getDictData();
    const router = useRouter();
    const route = useRoute();
    const isShow = ref(false);
    const rowData = ref({});
    const { belongClassifyList, hasInvestmentAdmin } = useClassify();
    const { userName, account } = useUserInfo();
    const loading = ref(false);
    const showForm = ref(route.query.type == "add" ? true : false);
    // 权限配置映射
    const permissionMap = ref({});
    const permissionConfig = ref([]);
    const recordName = ref([]);
    const workName = ref([]);
    const planName = ref([]);
    const throwName = ref([]);
    const advertisingName = ref([]);
    const ruleForm = ref(null);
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
      tkRemark: null,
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
      marriageCertificateUrl: [],
      spouseIdCardUrl: [],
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
      partnerType: null,
      franchiseChannel: null,
      franchiseType: null,
      businessAreaName: null,
      businessAreaId: null,
      actualJoinAreaName: null,
      marketLevel: null,
      businessLineAreaCode: null,
      belongLineName: null,
      hasDecorationCompany: null,
      hasCompetitiveProductAgents: null,
      currentBrand: null,
      currentCategory: null,
      customCooperateBrand: null,
      customCooperateCategory: null,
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
      cooperationSuccessDate: null,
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
      recommendedFranchise: null,
      recommendationType: null,
      recommenderNo: null,
      recommenderName: null,
      recommenderPhone: null,
      calculateCommission: null,
      gloveSampleTime: null,
      totalReceivedAmount: null,
      totalRefundAmount: null,
      transferAgreementUrl: [],
      status: null,
      followRecordInfoList: []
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
      followStatus: followStatus,
      followType: followType,
      jionType: ROOT_MARKET_FRANCHISE_TYPE,
      joinBusinessModel: joinBusinessModel,
      shopAgentType: ROOT_SHOP_AGENT_TYPE,
      recommendationTypes: recommendationTypes,
      reformtype: ROOT_ASSP_reform_type,
      storeNature: storeNature,
      shopChannel: ROOT_ASSP_shop_channel,
      shopType: ROOT_ASSP_new_shop_type,
      throwType: throwType
    });
    const rules = computed(() => {
      // 根据权限配置生成基础验证规则
      const baseRules = {};
      permissionConfig.value.forEach(config => {
        if (config.required && isFieldVisible(config.key)) {
          const fieldLabel = config.label;
          baseRules[config.key] = [
            {
              required: true,
              message: `请${
                config.fieldType === "Select" ||
                config.fieldType === "Radio" ||
                config.fieldType === "Upload"
                  ? "选择"
                  : "输入"
              }${fieldLabel}`,
              trigger: ["blur", "change"]
            }
          ];
        }
      });
      return {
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
        idCard: [
          {
            required: isFieldRequired("idCard"),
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
        applicationCompanyName: [
          {
            required: !!params.value.companyApplication,
            message: "请输入申请公司名称",
            trigger: ["blur", "change"]
          }
        ],
        applicationCompanyEstablishmentDate: [
          {
            required: !!params.value.companyApplication,
            message: "请选择公司成立时间",
            trigger: ["blur", "change"]
          }
        ],
        applicationCompanyAddress: [
          {
            required: !!params.value.companyApplication,
            message: "请输入申请公司地址",
            trigger: ["blur", "change"]
          }
        ],
        cooperationPeopleCount: [
          {
            required: params.value.franchiseMode != "INDIVIDUAL",
            message: "请输入合作人数",
            trigger: ["blur", "change"]
          }
        ],
        personalShareRatio: [
          {
            required: params.value.franchiseMode != "INDIVIDUAL",
            message: "请输入本人持股比例",
            trigger: ["blur", "change"]
          }
        ],
        previousYearTransferredSales: [
          {
            required: params.value.franchiseType != "BLANK_INVESTMENT",
            message: "请输入上年度转让门店业绩",
            trigger: ["blur", "change"]
          }
        ],
        currentYearSalesAtTransfer: [
          {
            required: params.value.franchiseType != "BLANK_INVESTMENT",
            message: "请输入截止转让时当年度业绩",
            trigger: ["blur", "change"]
          }
        ],
        decorationCompanyName: [
          {
            required: params.value.channel == "OVERALL",
            message: "请输入装修公司名称",
            trigger: ["blur", "change"]
          }
        ],
        localRanking: [
          {
            required: params.value.channel == "OVERALL",
            message: "请输入当地排名",
            trigger: ["blur", "change"]
          }
        ],
        completedHouseholds: [
          {
            required: params.value.channel == "OVERALL",
            message: "请输入完工户数",
            trigger: ["blur", "change"]
          }
        ],
        storeArea: [
          {
            required: params.value.channel == "OVERALL",
            message: "请输入店面面积",
            trigger: ["blur", "change"]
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
        ...baseRules
      };
    });
    watch(
      () => params.value.intendedProvinceCode,
      () => {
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
      () => {
        if (!loading.value) {
          params.value.intendedCounty = "";
          params.value.intendedCountyCode = "";
          optionsList.value.district = [];
        }
      }
    );
    watch(
      () => belongClassifyList.value,
      () => {
        if (
          belongClassifyList.value.length == 1 &&
          !hasInvestmentAdmin() &&
          route.query.type == "add"
        ) {
          params.value.belongMarketClassify = belongClassifyList.value[0].value;
          getDetailConfig();
        }
      }
    );
    watch(
      () => params.value.houseProvinceCode,
      () => {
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
      () => {
        if (!loading.value) {
          params.value.houseCounty = "";
          params.value.houseCountyCode = "";
          optionsList.value.houseDistrict = [];
        }
      }
    );

    // 监听工作记录的开始和结束日期，自动计算任职年限
    watch(
      () => params.value.workBusinessHis,
      newVal => {
        if (newVal && Array.isArray(newVal)) {
          newVal.forEach(work => {
            if (work.startDate && work.endDate) {
              const start = new Date(work.startDate);
              const end = new Date(work.endDate);
              const diffTime = Math.abs(end - start);
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              work.yearsOfService = Number((diffDays / 365).toFixed(1));
            }
          });
        }
      },
      { deep: true }
    );
    watch(
      () => params.value.birthDate,
      val => {
        if (val) {
          params.value.age = dayjs().diff(val, "years");
        } else {
          params.value.age = "";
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
    // 检查字段是否显示
    const isFieldVisible = fieldKey => {
      const config = permissionMap.value[fieldKey];
      if (!config) return true; // 如果没有配置，默认显示
      return config.permission && config.permission.FORM === "w";
    };

    // 检查字段是否必填
    const isFieldRequired = fieldKey => {
      const config = permissionMap.value[fieldKey];
      if (!config) return false; // 如果没有配置，默认不必填
      return config.required === true;
    };
    function goBack() {
      router.back();
    }
    async function getDetails() {
      loading.value = true;
      showForm.value = false;
      params.value.regionInfo = {};
      params.value.assignCO = {};
      const res = await investment.intendedCustomerDetail({
        id: route.query.id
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
              "voluntaryCompetitorTerminationDate",
              "cooperationSuccessDate"
            ].includes(key) &&
            params.value[key]
          ) {
            params.value[key] = dayjs(params.value[key]).format(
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
                  item[k] = dayjs(item[k]).format("YYYY-MM-DD HH:mm:ss");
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
          if (
            key == "intendedBrandCategoryCodes" &&
            params.value[key] &&
            !Array.isArray(params.value[key])
          ) {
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
          if (route.query.activeName == "record")
            changeHashWithoutReloading("followRecord");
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
        recordName.value = getRecordNames();
        workName.value = getWorkNames();
        planName.value = getPlanNames();
        throwName.value = getThrowNames();
        advertisingName.value = getAdvertisingNames();
        await getDetailConfig();
        showForm.value = true;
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
    function changeHashWithoutReloading(newHash) {
      const element = document.getElementById(newHash);
      element.scrollIntoView();
    }
    function save() {
      ruleForm.value.validate(async valid => {
        if (valid) {
          loading.value = true;
          let paramsData = JSON.parse(JSON.stringify(params.value));
          transformStringArray(paramsData, "toString");
          paramsData.workBusinessHis = JSON.stringify(
            params.value.workBusinessHis
          );
          if (
            paramsData.intendedBrandCategoryNames &&
            Array.isArray(paramsData.intendedBrandCategoryNames)
          ) {
            paramsData.intendedBrandCategoryNames = paramsData.intendedBrandCategoryNames.join(
              ","
            );
          }
          if (
            paramsData.intendedBrandCategoryCodes &&
            Array.isArray(paramsData.intendedBrandCategoryCodes)
          ) {
            paramsData.intendedBrandCategoryCodes = paramsData.intendedBrandCategoryCodes.join(
              ","
            );
          }
          if (route.query.type == "add") {
            const res = await investment.intendedCustomerCreate(paramsData);
            loading.value = false;
            if (res.status) {
              Toast.success("新增意向客户成功");
              goBack();
            }
          } else {
            const res = await investment.intendedCustomerModify(paramsData);
            loading.value = false;
            if (res.status) {
              Toast.success("编辑意向客户成功");
              goBack();
            }
          }
        } else {
          Toast.fail("请检查页面必填项，带*号需填写完才能保存！");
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
    function handleRecordAdd() {
      const record = {
        followDt: null,
        type: null,
        situationDesc: null,
        nextStep: null,
        nextStepRemindDt: null,
        followPersonName: userName.value,
        followPersonNo: account.value
      };
      params.value.followRecordInfoList.push(record);
      Toast("新增成功");
      recordName.value = [params.value.followRecordInfoList.length - 1];
    }
    function handleRecordDelete(index) {
      params.value.followRecordInfoList.splice(index, 1);
      Toast("删除成功");
    }
    function getRecordNames() {
      if (params.value.followRecordInfoList) {
        return params.value.followRecordInfoList.map((i, idx) => idx);
      }
      return [];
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
    function filterChannel(val) {
      const peek = optionsList.value.investmentChannels.find(
        i => val == i.value
      );
      return peek ? peek.label : "";
    }
    function filterPositionStatus(val) {
      const peek = optionsList.value.positionStatus.find(i => val == i.value);
      return peek ? peek.label : "";
    }
    function hasId(id) {
      return !!id;
    }
    /**
     * type toString 转成字符串
     * type toArray 转成数组
     */
    function transformStringArray(sourceData, type) {
      let list = [
        "intentDepositAttment",
        "refundVoucherUrl",
        "marriageCertificateUrl",
        "spouseIdCardUrl",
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
            }
          }
        }
      });
    }
    function editMore() {
      isShow.value = true;
      rowData.value = {
        ...params.value,
        id: route.query.id
      };
    }
    function callPhone() {
      const paramsData = {
        potentialCustomerId: params.value.id,
        regionId: params.value.regionInfo && params.value.regionInfo.id,
        type: "PHONE",
        followDt: dayjs().format("YYYY-MM-DD HH:mm:ss"),
        situationDesc: null,
        nextStep: null,
        nextStepRemindDt: null,
        followPersonName: userName.value,
        followPersonNo: account.value
      };
      investment.creatFollowRecord(paramsData);
    }
    function handleMarketAreaList() {
      // 这里需要引入相应的组件，暂时留空
      console.log("handleMarketAreaList");
    }
    function handleWorkAdd() {
      // 新增工作记录
      const newWork = {
        city: "",
        scale: "",
        startDate: "",
        endDate: "",
        yearsOfService: 0,
        position: "",
        numberOfPeopleManaged: "",
        jobDescription: ""
      };
      params.value.workBusinessHis.push(newWork);
      workName.value = [params.value.workBusinessHis.length - 1];
    }

    function handleWorkEdit() {
      // 编辑工作记录 - 打开弹窗
      // 这里可以添加弹窗逻辑，类似dialog.vue
      Toast("编辑功能待完善");
    }

    function handleWorkDelete(index) {
      params.value.workBusinessHis.splice(index, 1);
      Toast("删除成功");
    }

    function getWorkNames() {
      if (params.value.workBusinessHis) {
        return params.value.workBusinessHis.map((i, idx) => idx);
      }
      return [];
    }

    // 工作记录日期验证
    function validateWorkStartDate(work, value, callback) {
      if (!value) {
        if (isFieldRequired("workBusinessHis.startDate")) {
          callback(new Error("起始日期不能为空！"));
        } else {
          callback();
        }
      } else {
        // 如果结束日期没选，cb
        if (!work.endDate) {
          callback();
        } else {
          // 结束日期有，进行判断
          if (new Date(work.endDate).getTime() > new Date(value).getTime()) {
            // 如果起始在结束之前
            callback();
          } else {
            callback(new Error("起始日期不能在结束日期之后，请重新选择"));
          }
        }
      }
    }

    function validateWorkEndDate(work, value, callback) {
      if (!value) {
        if (isFieldRequired("workBusinessHis.endDate")) {
          callback(new Error("结束日期不能为空！"));
        } else {
          callback();
        }
      } else {
        if (!work.startDate) {
          callback();
        } else {
          // 起始日期有
          if (new Date(value).getTime() > new Date(work.startDate).getTime()) {
            callback();
          } else {
            callback(new Error("结束日期不能在起始日期之前，请重新选择"));
          }
        }
      }
    }

    // 布局计划相关方法
    function handlePlanAdd() {
      // 新增布局计划
      const newPlan = {
        storeAddress: null,
        storeAddressCode: null,
        detailedStoreAddress: null,
        renovationTypeName: null,
        renovationType: null,
        storeNatureName: null,
        storeNature: null,
        oldStoreName: null,
        storeChannelName: null,
        storeChannel: null,
        storeTypeName: null,
        storeType: null,
        staffingRequirements: null,
        plannedStoreArea: undefined,
        minStoreAreaRequirement: undefined,
        openingOrRenovationDeadline: null,
        displayDesignDeadline: null,
        sampleCompletionDeadline: null,
        annualMinReturnTarget: undefined
      };
      if (params.value.potentialStoreLayoutList.length >= 20) {
        Toast("最多添加20条");
        return;
      }
      params.value.potentialStoreLayoutList.push(newPlan);
      planName.value = [params.value.potentialStoreLayoutList.length - 1];
    }

    function handlePlanDelete(index) {
      params.value.potentialStoreLayoutList.splice(index, 1);
      Toast("删除成功");
    }

    function handlePlanRegionChange(pid, index) {
      params.value.potentialStoreLayoutList[index].storeAddress = pid.pidsName;
    }

    function handlePlanSelectChange(value, index, name, alias) {
      const peek = optionsList.value[alias].find(item => item.value == value);
      if (peek) {
        params.value.potentialStoreLayoutList[index][name] = peek.label;
      } else {
        params.value.potentialStoreLayoutList[index][name] = "";
      }
    }

    function getPlanNames() {
      if (params.value.potentialStoreLayoutList) {
        return params.value.potentialStoreLayoutList.map((i, idx) => idx);
      }
      return [];
    }
    function getThrowNames() {
      if (params.value.potentialThrowList) {
        return params.value.potentialThrowList.map((i, idx) => idx);
      }
      return [];
    }
    // 广告投放计划相关方法
    function handleAdvertisingAdd() {
      // 新增广告投放计划
      const newAdvertising = {
        placementDeadline: null,
        minPlacementAmount: undefined,
        placementType: null
      };
      if (params.value.potentialAdvertisingList.length >= 20) {
        Toast("最多添加20条");
        return;
      }
      params.value.potentialAdvertisingList.push(newAdvertising);
      advertisingName.value = [
        params.value.potentialAdvertisingList.length - 1
      ];
    }

    function handleAdvertisingDelete(index) {
      params.value.potentialAdvertisingList.splice(index, 1);
      Toast("删除成功");
    }

    function getAdvertisingNames() {
      if (params.value.potentialAdvertisingList) {
        return params.value.potentialAdvertisingList.map((i, idx) => idx);
      }
      return [];
    }
    function getDisabled() {
      return route.query.type == "view";
    }
    onMounted(async () => {
      let provinces = await getRegoin(1);
      optionsList.value.province = provinces;
      optionsList.value.houseProvince = provinces;
      if (route.query.type != "add") {
        await getDetails();
      }
    });

    return {
      ruleForm,
      loading,
      route,
      params,
      rules,
      optionsList,
      belongClassifyList,
      recordName,
      showForm,

      regoinChange,
      regoinHouseChange,
      handleRecordAdd,
      getRecordNames,
      filterChannel,
      save,
      goBack,
      hasId,
      handleRecordDelete,
      filterPositionStatus,
      editMore,
      isShow,
      rowData,
      changeBrandCategory,
      brandCategoryFilter,
      callPhone,
      handleMarketAreaList,
      handleWorkAdd,
      handleWorkEdit,
      handleWorkDelete,
      getWorkNames,
      validateWorkStartDate,
      validateWorkEndDate,
      workName,
      handlePlanAdd,
      handlePlanDelete,
      handlePlanRegionChange,
      handlePlanSelectChange,
      getPlanNames,
      planName,
      handleAdvertisingAdd,
      handleAdvertisingDelete,
      getAdvertisingNames,
      advertisingName,
      isFieldVisible,
      isFieldRequired,
      getDetailConfig,
      getDisabled
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  .title {
    font-weight: 600;
  }
  .sub-title {
    font-weight: 600;
    margin-bottom: 10px;
    margin-left: 10px;
  }
  &_content {
    margin: 0 10px;
  }
  &_footer {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 80px;
    position: sticky;
    bottom: 0;
    background-color: white;
    z-index: 999;
    &_btn {
      border-radius: 5px;
      margin: 0 10px;
      height: 32px;
      width: 80px;
    }
  }
}
::v-deep .el-select {
  width: 100% !important;
}
::v-deep .el-collapse-item__header {
  border-bottom: 1px solid #e9e9e9;
}
::v-deep .el-collapse-item__header.is-active {
  border-bottom-color: transparent;
}
::v-deep .el-input.is-disabled .el-input__inner {
  color: #000 !important;
}
::v-deep .el-textarea.is-disabled .el-textarea__inner {
  color: #000 !important;
}
</style>
