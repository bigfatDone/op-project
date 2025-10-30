<template>
  <div>
    <el-tabs v-model="activeName" tab-position="left">
      <el-tab-pane label="个人资料" name="personal">
        <div class="flex" style="justify-content: center">
          <div class="border">
            <el-row
              type="flex"
              justify="end"
              style="
                background: inherit;
                background-color: rgba(246, 244, 238, 1);
              "
            >
              <el-col :span="18" style="text-align: left">
                <el-button
                  type="primary"
                  @click="back()"
                  style="margin-right: 10px"
                  >返回</el-button
                >
                <span
                  style="
                    text-decoration: none;
                    color: #f59a23;
                    line-height: 40px;
                    padding-left: 10px;
                  "
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size: 14px; text-decoration: none"
                  >的个人资料</span
                >
              </el-col>
              <el-col :span="6" style="text-align: right">
                <el-button
                  :disabled="!hasPermission('pointGeneralManagementEdit')"
                  type="primary"
                  v-show="mainPower.infoEdit == '1'"
                  @click="save()"
                  >保存</el-button
                >
              </el-col>
            </el-row>
            <el-form
              class="mainForm"
              ref="form"
              :model="data.djsInfo"
              :rules="rules"
              label-position="right"
              label-width="120px"
              data-vv-scope
            >
              <el-row>
                <el-col :span="12">
                  <el-form-item label="头像：" class="phone">
                    <div class="block">
                      <el-image
                        style="width: 100px; height: 100px"
                        :src="userPhoto"
                        fit="cover"
                      ></el-image>
                      <div
                        class="uploadSection"
                        v-show="mainPower.infoEdit == '1'"
                        v-if="hasPermission('pointGeneralManagementEdit')"
                      >
                        <HtFileUpload
                          accept="jpg,png,ico,jpeg"
                          uploadType="UserPhoto"
                          name="更换头像"
                          :multiple="false"
                          :canShowList="false"
                          @uploadSuccess="userPhotoSuccess"
                        >
                        </HtFileUpload>
                        <p class="upload_intro">
                          只能添加一张，用于点将页面的点将师个人头像；参考：162px
                          * 162px尺寸
                        </p>
                      </div>
                    </div>
                  </el-form-item>
                  <div
                    :class="
                      mainPower.infoEdit == '1' ? 'block' : 'hideUpload block'
                    "
                  >
                    <el-form-item label="个人相册：">
                      <op-file-upload
                        appCode="ASSP"
                        subAppCode="ASSPPC001"
                        sysPlatForm="ASSP"
                        businessType="Public"
                        :props="propsFn"
                        :maxLength="5"
                        accept="jpg,png,ico,jpeg,mp4,mov,m4v,3gp,3g2,wmv,avi,asf,rm,rmvb,flv,mpeg,mpg"
                        v-model="photoAlbum"
                        :isUpload="hasPermission('pointGeneralManagementEdit')"
                        size="mini"
                      ></op-file-upload>
                      <p
                        class="upload_intro"
                        v-show="mainPower.infoEdit == '1'"
                      >
                        可添加图片和视频，最多可添加5个，图片参考尺寸：720px*360px
                      </p>
                    </el-form-item>
                  </div>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="个人介绍视频：">
                    <op-file-upload
                      appCode="ASSP"
                      subAppCode="ASSPPC001"
                      sysPlatForm="ASSP"
                      businessType="Public"
                      :props="propsFn"
                      :maxLength="1"
                      :maxSize="200"
                      accept="mp4"
                      v-model="selfIntroduction"
                      :isUpload="hasPermission('pointGeneralManagementEdit')"
                      size="mini"
                      :on-success="selfIntroductionSuccess"
                      :on-remove="selfIntroductionRemove"
                    ></op-file-upload>
                    <p class="upload_intro" v-show="mainPower.infoEdit == '1'">
                      只能上传1个视频,建议格式mp4,编码h264,分辨率1028:720
                    </p>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="12">
                  <el-form-item label="个人海报:">
                    <el-image
                      style="width: 100px;"
                      :src="djsPoster"
                      :preview-src-list="[djsPoster]"
                    >
                    </el-image>
                    <div class="img_bottom_btn">
                      <el-button type="text" @click="setDjsQrcode"
                        >刷新</el-button
                      >
                      <el-button
                        type="text"
                        @click="
                          downloadImg(
                            djsPoster,
                            data.djsInfo.fullName + '个人海报',
                            { width: 620, height: 930 }
                          )
                        "
                        >下载</el-button
                      >
                    </div>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="个人二维码:">
                    <el-image
                      style="width: 120px; height: 120px"
                      :src="djsQrcode"
                      :preview-src-list="[djsQrcode]"
                    >
                    </el-image>
                    <div class="img_bottom_btn">
                      <el-button type="text" @click="setDjsQrcode"
                        >刷新</el-button
                      >
                      <el-button
                        type="text"
                        @click="
                          downloadImg(
                            djsQrcode,
                            data.djsInfo.fullName + '二维码',
                            { width: 230, height: 230 }
                          )
                        "
                        >下载</el-button
                      >
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="姓名:">
                    <span>{{ data.djsInfo.fullName }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="性别:">
                    <span>{{ data.djsInfo.sex == "MALE" ? "男" : "女" }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="点将师类型:">
                    <span v-if="data.djsInfo.djsType === 1">外部点将师</span>
                    <span v-else-if="data.djsInfo.djsType === 0"
                      >内部点将师</span
                    >
                    <span v-else-if="data.djsInfo.djsType === 2"
                      >商场点将师</span
                    >
                    <span v-else>-</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="工号:">
                    <span>{{ data.djsInfo.jobNumber }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="点将师状态:">
                    <span>{{
                      data.djsInfo.status == 5 ? "离职" : "在职"
                    }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="所属公司:">
                    {{
                      data.djsInfo.djsType === 1
                        ? data.djsInfo.company
                        : "欧派家居集团"
                    }}
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="部门:">
                    <div
                      v-for="(item, index) in formatDeptName(
                        data.djsInfo.deptName
                      )"
                      :key="index"
                    >
                      {{
                        item && item.indexOf("/") == -1
                          ? data.djsInfo.businessLineName + "/" + item
                          : item
                      }}
                    </div>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="入职时间:">
                    {{ data.djsInfo.entryTime }}
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="在职年限:">
                    <span>{{ data.djsInfo.serviceDt }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="服务单数:">
                    <span>{{ data.djsInfo.serviceNumber || "-" }}单</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="服务商场数:">
                    <span>{{ data.djsInfo.serviceOrgNumber || "-" }}个</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="服务集团部门数:">
                    <span>{{ data.djsInfo.serviceDeptNumber }}个</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="当年点将天数:">
                    <span>{{ data.djsInfo.serviceDays || "-" }}天</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="点将总天数:">
                    <span>{{ data.djsInfo.serviceTotalDays || "-" }}天</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="平均满意度:">
                    <span>{{ data.djsInfo.satisfaction || "-" }}分</span>
                    <span class="rateSection">
                      <el-rate
                        v-if="data.djsInfo.satisfaction"
                        :disabled="true"
                        v-model="data.djsInfo.satisfaction"
                      ></el-rate>
                    </span>
                  </el-form-item>
                </el-col>

                <el-col :span="8">
                  <el-form-item label="手机:">
                    <ht-input
                      v-model="data.djsInfo.mobile"
                      style="display: inline-block"
                      :disabled="mainPower.infoEdit != '1'"
                    ></ht-input>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="23">
                  <el-form-item label="标签:">
                    <el-tag
                      :key="tag"
                      type="warning"
                      v-for="tag in dynamicTags"
                      closable
                      :disable-transitions="false"
                      @close="handleClose(tag)"
                    >
                      {{ tag }}
                    </el-tag>
                    <el-input
                      class="input-new-tag"
                      style="width: 200px"
                      v-if="inputVisible"
                      v-model="inputValue"
                      :maxlength="20"
                      show-word-limit
                      ref="saveTagInput"
                      size="small"
                      @keyup.enter.native="handleInputConfirm"
                      @blur="handleInputConfirm"
                    >
                    </el-input>
                    <el-button
                      v-else
                      class="button-new-tag"
                      size="small"
                      @click="showInput"
                      v-show="
                        mainPower.infoEdit == '1' && dynamicTags.length < 10
                      "
                      :disabled="!hasPermission('pointGeneralManagementEdit')"
                      >添加标签+
                    </el-button>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <el-form-item label="个人简介:" prop="content">
                    <op-editor
                      id="djsInfoEditPersonIntro"
                      v-model="data.djsInfo.personalDesc"
                      v-if="mainPower.infoEdit == '1'"
                    ></op-editor>
                    <p v-else v-html="data.djsInfo.personalDesc"></p>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-form-item label="职场履历:">
                  <template>
                    <el-button
                      v-if="mainPower.infoEdit == '1'"
                      :disabled="!hasPermission('pointGeneralManagementEdit')"
                      @click="addRecordList()"
                      >+添加履历</el-button
                    >
                  </template>
                </el-form-item>
              </el-row>
              <el-row>
                <el-table
                  :data="recordTableData"
                  border
                  style="width: 100%"
                  class="recordTable"
                >
                  <el-table-column
                    prop="company"
                    align="center"
                    label="公司"
                    width="180"
                  >
                  </el-table-column>
                  <el-table-column
                    prop="position"
                    align="center"
                    width="180"
                    label="职位"
                  >
                  </el-table-column>
                  <el-table-column label="工作时间" align="center">
                    <template v-if="scope.row" slot-scope="scope">
                      <span
                        >{{ scope.row.startDt }}至{{ scope.row.endDt }}</span
                      >
                    </template>
                  </el-table-column>
                  <el-table-column align="center" label="工作内容">
                    <template slot-scope="scope">
                      <div style="white-space: pre-line">
                        {{ scope.row.content }}
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column
                    label="操作"
                    width="150"
                    align="center"
                    v-if="mainPower.infoEdit == '1'"
                  >
                    <template slot-scope="scope" align="center">
                      <el-button
                        type="text"
                        size="small"
                        @click="editRecordList(scope.row, scope.$index)"
                        v-if="
                          !scope.row.edit === true && scope.row.add !== true
                        "
                        :disabled="!hasPermission('pointGeneralManagementEdit')"
                        >编辑</el-button
                      >
                      <el-button
                        type="text"
                        size="small"
                        v-if="scope.row.add !== true"
                        :disabled="!hasPermission('pointGeneralManagementEdit')"
                        @click="removeRecordList(scope.row, scope.$index)"
                        >删除</el-button
                      >
                    </template>
                  </el-table-column>
                </el-table>
                <el-dialog
                  :title="dialogTitle + '职场履历'"
                  :close-on-click-modal="false"
                  class="recordDialog"
                  width="500px"
                  :visible.sync="dialogFormVisible"
                >
                  <el-form
                    :model="addRecord"
                    :rules="recordRules"
                    ref="recordForm"
                    v-loading="dialogLoading"
                  >
                    <el-form-item label="公司" prop="company">
                      <el-input
                        v-model="addRecord.company"
                        maxlength="100"
                        autocomplete="off"
                      ></el-input>
                    </el-form-item>
                    <el-form-item label="职位" prop="position">
                      <el-input
                        maxlength="100"
                        v-model="addRecord.position"
                        autocomplete="off"
                      ></el-input>
                    </el-form-item>
                    <el-form-item label="工作时间" prop="time">
                      <el-date-picker
                        v-model="addRecord.time"
                        type="daterange"
                        value-format="yyyy-MM-dd"
                        format="yyyy-MM-dd"
                        range-separator="至"
                        start-placeholder="开始日期"
                        end-placeholder="结束日期"
                      >
                      </el-date-picker>
                    </el-form-item>
                    <el-form-item label="工作内容" prop="content">
                      <el-input
                        type="textarea"
                        :maxlength="1000"
                        show-word-limit
                        :rows="6"
                        v-model="addRecord.content"
                        autocomplete="off"
                      ></el-input>
                    </el-form-item>
                  </el-form>
                  <div slot="footer" class="dialog-footer">
                    <el-button @click="dialogFormVisible = false"
                      >取 消</el-button
                    >
                    <el-button
                      type="primary"
                      @click="confirmARecord()"
                      v-text="buttonText"
                    ></el-button>
                  </div>
                </el-dialog>
              </el-row>
              <djsAuthentication></djsAuthentication>
            </el-form>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="服务内容" name="service">
        <div class="flex" style="justify-content: center">
          <div class="border" style="border: 0">
            <el-row type="flex" justify="end" style="background-color: #f6f4ee">
              <el-col :span="18" style="text-align: left">
                <el-button
                  type="primary"
                  @click="back()"
                  style="margin-right: 10px"
                  >返回</el-button
                >
                <span
                  style="
                    text-decoration: none;
                    color: #f59a23;
                    line-height: 40px;
                    padding-left: 10px;
                  "
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size: 14px; text-decoration: none"
                  >的服务内容</span
                >
              </el-col>
              <el-col :span="6" style="text-align: right">
                <el-button
                  :disabled="!hasPermission('pointGeneralManagementEdit')"
                  type="primary"
                  @click="submitService"
                  icon="el-icon-plus"
                  v-if="servicePower.serviceEdit == '1'"
                  >保存
                </el-button>
              </el-col>
            </el-row>
            <div
              style="padding: 20px"
              v-if="djsServiceInfoList && djsServiceInfoList.length"
            >
              <el-form
                label-width="120px"
                :model="curServiceData"
                ref="serviceForm"
                :rules="rules"
              >
                <el-form-item
                  label="事业部-点将类型:"
                  label-width="120px"
                  v-if="djsServiceInfoList.length > 1"
                >
                  <el-select
                    v-model="serviceSeleItem"
                    placeholder="请选择事业部"
                    style="width: 300px"
                    size="small"
                  >
                    <el-option
                      v-for="(item, index) in djsServiceInfoList"
                      :key="index"
                      :value="item.seleBtnVal"
                      :label="item.seleBtnName"
                      @click.native="changeBusinessLine(index)"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <el-form-item
                  label="事业部-点将类型:"
                  label-width="120px"
                  v-else
                  >{{ serviceSeleItem }}</el-form-item
                >
                <div style="text-align: right; margin: -20px 0 10px">
                  <el-button
                    @click="addServiceItenVoList({})"
                    icon="el-icon-plus"
                    size="small"
                    v-if="servicePower.serviceEdit == '1'"
                    :disabled="!hasPermission('pointGeneralManagementEdit')"
                    >新增服务牌价
                  </el-button>
                </div>
                <el-row style="margin-bottom: 30px">
                  <el-table
                    :data="curServiceData.serviceItemVoList"
                    border
                    style="width: 100%"
                  >
                    <el-table-column
                      prop="serviceItemName"
                      label="服务牌价名称"
                      width="180"
                    >
                    </el-table-column>
                    <el-table-column
                      prop="quotationPrice"
                      label="点将牌价(元)"
                      width="180"
                    >
                      <template v-slot="{ row }">
                        {{ row.quotationPrice }}元/<span
                          v-if="row.chargeType == '2'"
                          >天</span
                        ><span v-else-if="row.chargeType == '1'">项目</span>
                        <span v-else>㎡</span>
                      </template>
                    </el-table-column>
                    <el-table-column width="80" label="服务对象">
                      <template v-slot="{ row }">
                        <span
                          v-if="!row.serviceType || row.serviceType == 'agent'"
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
                          row.serviceDeptIds == "all"
                            ? "不限"
                            : row.serviceDeptNames
                        }}</span>
                      </template>
                    </el-table-column>
                    <el-table-column prop="areaName" label="可服务地区">
                    </el-table-column>
                    <el-table-column
                      fixed="right"
                      label="操作"
                      width="100"
                      v-if="servicePower.serviceEdit == '1'"
                    >
                      <template slot-scope="scope">
                        <el-button
                          :disabled="
                            !hasPermission('pointGeneralManagementEdit')
                          "
                          type="text"
                          size="small"
                          @click="addServiceItenVoList(scope.row, scope.$index)"
                          >编辑
                        </el-button>
                        <el-popconfirm
                          @confirm="deleteserviceIten(scope.row, scope.$index)"
                          title="删除后不可恢复，请确认是否继续删除?"
                          confirmButtonText="确认"
                          cancelButtonText="取消"
                        >
                          <el-button
                            :disabled="
                              !hasPermission('pointGeneralManagementEdit')
                            "
                            style="margin-left: 10px;"
                            slot="reference"
                            type="text"
                            size="small"
                            >删除</el-button
                          >
                        </el-popconfirm>
                      </template>
                    </el-table-column>
                  </el-table>
                </el-row>
                <el-row :gutter="10" v-if="isDJG">
                  <el-col :span="24">
                    <el-form-item label="月平均点将天数:" v-if="isDJGPXDJ">
                      <span>{{ curServiceData.monthAverage || "-" }}天</span>
                    </el-form-item>
                    <el-form-item label="平均接单数:" v-else-if="isDJGZDYXDJ">
                      <span>{{ curServiceData.averageRate || "-" }}单</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="isDJGPXDJ || isDJGZDYXDJ">
                  <el-col :span="8">
                    <el-form-item label="A级商场数:" prop="marketLevelA">
                      <span>{{ data.djsInfo.marketLevelA || "-" }}单</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="B级商场数:" prop="marketLevelB">
                      <span>{{ data.djsInfo.marketLevelB || "-" }}单</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="8">
                    <el-form-item label="C级商场数:" prop="marketLevelC">
                      <span>{{ data.djsInfo.marketLevelC || "-" }}单</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row
                  :gutter="10"
                  v-if="isYG && curServiceData.djType != 'PMSJDJ'"
                >
                  <el-col :span="12">
                    <el-form-item label="月度满意度排名:" label-width="130px">
                      <span>{{
                        curServiceData.monthSatisfactionRank || "-"
                      }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12" v-if="curServiceData.djType != 'ZSSJDJ'">
                    <el-form-item label="月度服务天数排名:" label-width="130px">
                      <span>{{
                        curServiceData.monthServiceDaysRank || "-"
                      }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="data.djsInfo.status == 5">
                  <el-col :span="12">
                    <el-form-item label="是否可点:">
                      否
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="不可点原因:" prop="notStartCause">
                      离职
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-else>
                  <el-col :span="12">
                    <el-form-item label="是否可点:">
                      <el-select
                        v-model="curServiceData.canStartFlow"
                        size="small"
                        placeholder="请选择"
                        :disabled="noEditPower"
                      >
                        <el-option label="否" value="0"></el-option>
                        <el-option label="是" value="1"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="不可点原因:" prop="notStartCause">
                      <ht-select
                        v-if="curServiceData.canStartFlow == 0"
                        style="width:215px;"
                        v-model="curServiceData.notStartCause"
                        permission="w"
                        :options="cannotStartReason"
                        placeholder="请选择不可点原因"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="是否置顶:">
                      <el-select
                        v-model="curServiceData.isTop"
                        size="small"
                        placeholder="请选择"
                        :disabled="noEditPower"
                      >
                        <el-option label="否" :value="0"></el-option>
                        <el-option label="是" :value="1"></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="职称:" prop="jobLevel">
                      <HtSelectDic
                        v-model="curServiceData.jobLevel"
                        v-if="jobLevel != ''"
                        :dickey="jobLevel"
                        :tobeTree="jobTree"
                        placeholder="请选择职称"
                        style="display: inline-block"
                        :disabled="noEditPower"
                        :key="curServiceData.jobLevel"
                      />
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="专业:" prop="speciality">
                      <HtSelectDic
                        v-model="curServiceData.speciality"
                        v-if="speciality != ''"
                        :dickey="speciality"
                        :tobeTree="specialityTree"
                        placeholder="请选择专业"
                        style="display: inline-block"
                        :disabled="noEditPower"
                        :multiple="isRZSXFNDJ"
                        :key="curServiceData.speciality"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row
                  v-if="this.curServiceData.businessLineId === 'OP-CXFZ0'"
                >
                  <el-col :span="12">
                    <el-form-item label="分类">
                      <el-select
                        v-model="curServiceData.classification"
                        size="small"
                        placeholder="请选择"
                        :disabled="
                          noEditPower ||
                            data.djsInfo.djsType === 1 ||
                            data.djsInfo.djsType === 2
                        "
                      >
                        <el-option label="集团内部" :value="0"></el-option>
                        <el-option
                          label="终端商场"
                          :value="1"
                          v-if="data.djsInfo.djsType !== 0"
                        ></el-option>
                        <el-option label="创新发展" :value="2"></el-option>
                        <el-option
                          label="集团外部"
                          :value="3"
                          v-if="data.djsInfo.djsType !== 0"
                        ></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="isYG">
                  <el-col :span="12">
                    <el-form-item label="所属经销部:">
                      <el-select
                        v-model="orgBelongClassifySalesId"
                        size="small"
                        :disabled="noEditPower"
                        multiple
                      >
                        <el-option
                          v-for="(item, index) in beloneBussList"
                          :key="index"
                          :label="item.name"
                          :value="item.key"
                        ></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="所属线别:">
                      <el-select
                        v-model="orgBelongClassifyId"
                        size="small"
                        :disabled="noEditPower"
                        multiple
                      >
                        <el-option
                          v-for="(item, index) in beloneLineList"
                          :key="index"
                          :label="item.name"
                          :value="item.key"
                        ></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="isShowRelatedDept">
                  <el-col :span="12">
                    <el-form-item label="关联部门:" prop="refDepartment">
                      <el-select
                        v-model="curServiceData.refDepartment"
                        size="small"
                        :disabled="noEditPower"
                      >
                        <el-option
                          v-for="(type, typeIndex) in refDepartmentList"
                          :key="typeIndex"
                          :label="type.label"
                          :value="type.value"
                        ></el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                  <!-- 目前只有培训点将有岗位 -->
                  <el-col :span="12" v-if="isDJGPXDJ">
                    <el-form-item label="岗位:" prop="positionName">
                      <ht-input
                        v-model="curServiceData.positionName"
                        style="display: inline-block"
                        :disabled="noEditPower"
                      ></ht-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="extendedFields.length">
                  <el-col
                    :span="12"
                    v-for="item in extendedFields"
                    :key="item.key"
                  >
                    <el-form-item
                      :label="item.name"
                      :label-width="item.lableWidth"
                      :prop="'extendedFieldsContent.' + item.key"
                      :rules="item.rules"
                    >
                      <EipUserSelector
                        style="width: 215px"
                        :single="true"
                        @onConfirm="onConfirmUserSelector"
                        v-if="item.type == 'userselector'"
                        placeholder="工号姓名"
                        v-model="curServiceData.extendedFieldsContent[item.key]"
                        :resultArray="true"
                        append-to-body
                        readonly="readonly"
                        :config="{
                          id:
                            'curServiceData.extendedFieldsContent.' +
                            item.key +
                            '_id',
                          fullname:
                            'curServiceData.extendedFieldsContent.' + item.key,
                          account:
                            'curServiceData.extendedFieldsContent.' +
                            item.key +
                            '_account'
                        }"
                        v-form
                        :permission="noEditPower ? 'r' : 'w'"
                      ></EipUserSelector>
                      <el-input
                        v-if="item.type == 'userselector'"
                        v-model="curServiceData.extendedFieldsContent[item.key]"
                        v-show="false"
                        :disabled="noEditPower"
                      ></el-input>
                      <el-select
                        placeholder="请选择"
                        v-if="item.type == 'select'"
                        @change="myChange"
                        v-model="curServiceData.extendedFieldsContent[item.key]"
                        size="small"
                        :disabled="noEditPower"
                      >
                        <el-option
                          v-for="item_ in item.options"
                          :key="item_.value"
                          :label="item_.label"
                          :value="item_.value"
                        >
                        </el-option>
                      </el-select>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-show="false">
                  <el-col :span="12">
                    <el-form-item label="补贴费用:" prop="subsidyCost">
                      <el-input
                        v-model="curServiceData.subsidyCost"
                        style="width: 215px;"
                        maxlength="9"
                        ><template slot="append">元</template></el-input
                      >
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-show="isErbuXMZDJ">
                  <el-col :span="24">
                    <el-form-item label="住宿费用:" required>
                      <DjsFeeList
                        :value="curServiceData.stayCost"
                        ref="stayCost"
                      ></DjsFeeList>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-show="isErbuXMZDJ">
                  <el-col :span="12">
                    <el-form-item label="基础费用:" required>
                      <div
                        style="background-color: rgba(200, 200, 200, 0.15);width: 310px;padding: 5px 0;"
                      >
                        <el-form-item
                          label-width="80px"
                          label="单人模式:"
                          prop="singlePlayerCost"
                        >
                          <el-input
                            v-model="curServiceData.singlePlayerCost"
                            style="width: 215px;"
                            maxlength="9"
                            ><template slot="append">元</template></el-input
                          >
                        </el-form-item>
                        <el-form-item
                          label-width="80px"
                          label="1+1模式:"
                          prop="doublePlayerCost"
                        >
                          <el-input
                            v-model="curServiceData.doublePlayerCost"
                            style="width: 215px;"
                            maxlength="9"
                            ><template slot="append">元</template></el-input
                          >
                        </el-form-item>
                        <el-form-item
                          label-width="80px"
                          label="多人模式:"
                          prop="multiPlayerCost"
                        >
                          <el-input
                            v-model="curServiceData.multiPlayerCost"
                            style="width: 215px;"
                            maxlength="9"
                            ><template slot="append">元</template></el-input
                          >
                        </el-form-item>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-show="isErbuXMZDJ">
                  <el-col :span="24">
                    <el-form-item label="目标达成激励费用:" required>
                      <DjsFeeList
                        :value="curServiceData.incentiveCost"
                        ref="incentiveCost"
                        type="2"
                        :maxSize="30"
                      ></DjsFeeList>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="案例展示" name="case">
        <div class="flex" style="justify-content: center">
          <div class="border">
            <el-row type="flex" justify="end" style="background-color: #f6f4ee">
              <el-col :span="18" style="text-align: left">
                <el-button
                  type="primary"
                  @click="back()"
                  style="margin-right: 10px"
                  >返回</el-button
                >
                <span
                  style="
                    text-decoration: none;
                    color: #f59a23;
                    line-height: 40px;
                    padding-left: 10px;
                  "
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size: 14px; text-decoration: none"
                  >的案例展示</span
                >
              </el-col>
              <el-col :span="6" style="text-align: right">
                <el-button
                  type="primary"
                  @click="addDjsCaseList({})"
                  icon="el-icon-plus"
                  v-if="mainPower.caseEdit == '1'"
                  :disabled="!hasPermission('pointGeneralManagementEdit')"
                  >新增案例
                </el-button>
              </el-col>
            </el-row>
            <el-row>
              <el-table :data="data.djsCaseList" border style="width: 100%">
                <el-table-column prop="name" label="案例名称" width="180">
                </el-table-column>
                <el-table-column prop="caseIntroduction" label="案例简介">
                </el-table-column>
                <el-table-column
                  prop="caseMaterials"
                  width="260"
                  label="案例素材"
                >
                  <template v-slot="{ row }">
                    <el-tag
                      @click="downloadFile(tag)"
                      :key="index"
                      type="warning"
                      v-for="(tag, index) in formatFilePath(row.caseMaterials)"
                      :disable-transitions="false"
                    >
                      {{ tag.fileName }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column
                  label="操作"
                  width="120"
                  v-if="mainPower.caseEdit == '1'"
                >
                  <template slot-scope="scope">
                    <el-button
                      :disabled="!hasPermission('pointGeneralManagementEdit')"
                      type="text"
                      size="small"
                      @click="addDjsCaseList(scope.row, scope.$index)"
                      >编辑
                    </el-button>
                    <el-button
                      :disabled="!hasPermission('pointGeneralManagementEdit')"
                      type="text"
                      size="small"
                      @click="deleteDjsCase(scope.row, scope.$index)"
                      >删除</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
            </el-row>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="服务评语" name="comment">
        <div class="flex" style="justify-content: center">
          <div class="border">
            <el-row type="flex" justify="end" style="background-color: #f6f4ee">
              <el-col :span="18" style="text-align: left">
                <el-button
                  type="primary"
                  @click="back()"
                  style="margin-right: 10px"
                  >返回</el-button
                >
                <span
                  style="
                    text-decoration: none;
                    color: #f59a23;
                    line-height: 40px;
                    padding-left: 10px;
                  "
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size: 14px; text-decoration: none"
                  >收到的服务评语</span
                >
              </el-col>
              <el-col :span="6" style="text-align: left"> </el-col>
            </el-row>
            <el-row>
              <ht-table
                @load="loadData"
                :data="djsDealerCommentsList"
                :show-header="false"
                :pageResult="pageResult"
                :show-export="false"
                :show-custom-column="false"
                :default-sorter="[
                  { direction: 'DESC', property: 'create_time' }
                ]"
                :default-querys="[
                  { property: 'djs_id', value: $route.params.id },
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
                      <el-aside style="width: 80px; height: 80px">
                        <el-image
                          style="
                            width: 70px;
                            height: 70px;
                            border-width: 0px;
                            text-align: center;
                          "
                          :src="getImgSrc(row.photo)"
                        >
                        </el-image>
                      </el-aside>
                      <el-main style="text-align: left; padding: 0px">
                        <el-container>
                          <el-header height="20px" style="padding: 0px 0px">
                            <el-row :gutter="0">
                              <el-col :span="6">
                                <span class="headFont" v-if="row.userName"
                                  >{{ row.userName }}
                                </span>
                                <span
                                  class="headFont"
                                  v-if="row.userName !== '匿名用户'"
                                  >{{ row.orgNo }}</span
                                >
                                <span
                                  class="headFont"
                                  v-if="row.userName !== '匿名用户'"
                                  >{{ row.orgName }}</span
                                >
                              </el-col>
                              <el-col :span="10">
                                <span
                                  class="headFont"
                                  v-if="
                                    !['匿名用户', '******'].includes(
                                      row.userName
                                    )
                                  "
                                  >{{ djsList[row.djType] }}</span
                                >
                                <span
                                  style="text-decoration: none; color: #ff6600"
                                  >{{ row.score }}</span
                                >
                                <span class="rateSection">
                                  <el-rate
                                    v-model="row.score"
                                    disabled
                                  ></el-rate>
                                </span>
                              </el-col>
                            </el-row>
                          </el-header>
                          <el-row style="minHeight: 20px; text-align: right">
                            <el-col :span="6">
                              {{ row.content }}
                            </el-col>
                          </el-row>
                          <el-footer height="20px" style="padding: 11px 0px">
                            <el-row>
                              <el-col :span="6">
                                <span>{{ row.createDt }}</span>
                                <span
                                  class="evaluationType"
                                  v-if="row.evaluationType !== '1'"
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
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <CaseEditDialog
      ref="caseEditDialog"
      @onConfirm="onConfirm"
    ></CaseEditDialog>
    <DjsServiceDialog
      ref="djsServiceDialog"
      @onConfirm="djsServiceConfirm"
    ></DjsServiceDialog>
    <DjsPoster :domId="djsPosterId" ref="djsPoster" />
  </div>
</template>

<script>
import req from "@/request.js";
import utils from "@/utils.js";
import moment from "moment"; //日期格式化插件
import HtSelectDic from "@/components/dialog/HtSelectDic.vue";
import CaseEditDialog from "@/components/dialog/CaseEditDialog.vue";
import DjsServiceDialog from "@/components/dialog/DjsServiceDialog.vue";
import HtFileUpload from "@/components/dialog/HtFileUpload.vue";
import djsAuthentication from "@/components/assp/djs/components/djsAuthentication";
import { OpFileUpload } from "@oppein/oppein-component";
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import Permission from "@/mixins/permission.js";
import { mapState } from "vuex";
import djsInfoMixin from "./mixins/djsInfoMixin";
import DjsPoster from "./components/djsPoster.vue";
import DjsFeeList from "./components/djsFeeList.vue";

export default {
  name: "djsInfoEdit",
  mixins: [Permission, djsInfoMixin],
  components: {
    HtSelectDic,
    CaseEditDialog,
    DjsServiceDialog,
    HtFileUpload,
    OpFileUpload,
    OpEditor,
    djsAuthentication,
    DjsFeeList,
    DjsPoster
  },
  watch: {
    photoAlbum: {
      handler: function(newValue, oldValue) {
        if (this.initPhotoAlbum) {
          this.initPhotoAlbum = false;
          return;
        }
        this.uploadPhotoAlbum();
      },
      deep: true
    },
    curServiceData: function(newValue) {
      if (this.isYG) {
        this.orgBelongClassifySalesId = newValue.orgBelongClassifySalesId
          ? newValue.orgBelongClassifySalesId.split(",")
          : [];
        this.orgBelongClassifyId = newValue.orgBelongClassifyId
          ? newValue.orgBelongClassifyId.split(",")
          : [];
      }
    },
    "data.djsInfo.djsType": function(nval) {
      let type = null;
      switch (nval) {
        case 1:
          type = 3;
          break;
        case 2:
          type = 1;
          break;
        default:
          break;
      }
      this.curServiceData.classification =
        type !== null ? type : this.curServiceData.classification;
    },
    orgBelongClassifySalesId: function(value) {
      var beloneLineList = [];
      if (value && value.length) {
        this.beloneBussList.forEach(item => {
          if (value.indexOf(item.key) != -1)
            beloneLineList = beloneLineList.concat(item.children || []);
        });
      }
      var orgBelongClassifyId = [];
      this.orgBelongClassifyId.forEach(item => {
        for (let i = 0; i < beloneLineList.length; i++) {
          if (item == beloneLineList[i].key) {
            orgBelongClassifyId.push(item);
          }
        }
      });
      this.orgBelongClassifyId = orgBelongClassifyId;
      this.beloneLineList = beloneLineList;
      this.curServiceData.beloneLineItem = "";
    }
  },
  data() {
    return {
      orgBelongClassifySalesId: [],
      orgBelongClassifyId: [],
      djTypeList: [], // 当前事业部对应的点将类型列表
      dicDjTypeList: [], // 所有点将类型列表
      initPhotoAlbum: false,
      porweList: [],
      mainPower: { caseEdit: "0", infoEdit: "0" },
      servicePower: {},
      beloneBussList: [],
      beloneLineList: [],
      activeName: "personal",
      djsPosterId: "djsPoster"
    };
  },
  computed: {
    ...mapState({
      cannotStartReason: state => state.dj.cannotStartReason
    }),
    djsId({ $route }) {
      return $route.params.id;
    },
    rules: function() {
      let rules = {};
      if (
        utils.judgeSpeciality(
          //培训点将专业必填在utils.judgeJobLevel中添加
          this.curServiceData.businessLineId,
          this.curServiceData.djType
        )
      ) {
        rules.speciality = [
          { required: true, message: "专业必填", trigger: "change" }
        ];
      }
      if (this.isShowRelatedDept) {
        rules.refDepartment = [
          { required: true, message: "关联部门必填", trigger: "change" }
        ];
      }
      if (
        this.data.djsInfo.status != 5 &&
        this.curServiceData.canStartFlow == 0
      ) {
        rules.notStartCause = [
          { required: true, message: "不可点原因必填", trigger: "change" }
        ];
      }
      if (
        utils.judgeJobLevel(
          this.curServiceData.businessLineId,
          this.curServiceData.djType
        )
      ) {
        rules.jobLevel = [
          { required: true, message: "职称必填", trigger: "change" }
        ];
      } else {
        rules.jobLevel = [{ message: "", trigger: "change" }];
      }
      if (this.isDJGPXDJ) {
        rules.positionName = [
          { required: true, message: "岗位必填", trigger: "blur" }
        ];
      }
      if (this.isErbuXMZDJ) {
        const validateAmount = (rule, value, callback) => {
          if (value) {
            if (!/^(([1-9]\d*)|0)(\.\d{1,2})?$/.test(value)) {
              return callback(new Error("请输入有效的金额,保留两位小数"));
            }
            if (value < 0 || value > 999999.99) {
              return callback(new Error("金额应在 0 到 999999.99 之间"));
            }
          }
          callback();
        };
        const costRule = [
          {
            validator: validateAmount,
            trigger: "blur"
          }
        ];
        rules.subsidyCost = costRule;
        rules.singlePlayerCost = costRule;
        rules.doublePlayerCost = costRule;
        rules.multiPlayerCost = costRule;
      }
      return rules;
    },
    speciality: function() {
      return utils.ZYDicKey(
        this.curServiceData.businessLineId,
        this.curServiceData.djType
      );
    },
    isCGPXDJ() {
      // 橱柜培训点将
      return (
        this.curServiceData.businessLineId === "OP-CG0" &&
        this.curServiceData.djType === "PXDJ"
      );
    },
    isCGZSSJDJ() {
      // 橱柜展示设计
      return (
        this.curServiceData.businessLineId === "OP-CG0" &&
        this.curServiceData.djType === "ZSSJDJ"
      );
    },
    isSuperAdmin() {
      return (
        this.$currentUser.isAsspAdmin() || this.$currentUser.isAsspSysAdmin()
      );
    },
    noEditPower() {
      return this.servicePower.serviceEdit != "1";
    },
    allMarketClassify({ $route }) {
      let marketClassify = $route.params.marketClassify;
      let list = {};
      if (marketClassify && marketClassify.length) {
        marketClassify.forEach(item => {
          list[item.businessLineId] = item.businessLine;
        });
      }
      return list;
    }
  },
  created() {
    this.$validator = this.$root.$validator;
    this.initDjsinfo();
    if (this.$route.query.type) {
      this.activeName = this.$route.query.type;
    }

    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      res["djlx"].forEach(item => {
        this.djsList[item.key] = item.name;
      });
      const newRes = JSON.parse(JSON.stringify(res["OP-YG0_JXB"] || []));
      this.beloneBussList = utils.tile2nest(
        newRes,
        "id",
        "parentId",
        "children"
      );
    });
  },
  methods: {
    myChange(value) {
      this.$forceUpdate();
    },
    onConfirmUserSelector(a, b, c) {
      this.$nextTick(() => {
        this.$forceUpdate();
      });
    },
    submitService() {
      let that = this;
      this.$refs["serviceForm"].validate(valid => {
        if (valid) {
          that.handleSubmitService();
        } else {
          return false;
        }
      });
    },
    formatCurData(curData) {
      if (
        this.orgBelongClassifySalesId &&
        this.orgBelongClassifySalesId.length
      ) {
        let orgBelongClassifySalesName = this.getDicNames(
          this.orgBelongClassifySalesId,
          this.beloneBussList
        );
        curData.orgBelongClassifySalesId = this.orgBelongClassifySalesId.join(
          ","
        );
        curData.orgBelongClassifySalesName = orgBelongClassifySalesName.join(
          ","
        );
      } else {
        curData.orgBelongClassifySalesId = "";
        curData.orgBelongClassifySalesName = "";
      }
      if (this.orgBelongClassifyId && this.orgBelongClassifyId.length) {
        let orgBelongClassifyName = this.getDicNames(
          this.orgBelongClassifyId,
          this.beloneLineList
        );
        curData.orgBelongClassifyId = this.orgBelongClassifyId.join(",");
        curData.orgBelongClassifyName = orgBelongClassifyName.join(",");
      } else {
        curData.orgBelongClassifyId = "";
        curData.orgBelongClassifyName = "";
      }
    },
    getDicNames(dataList, dicList) {
      var names = [];
      dataList.forEach(item => {
        for (let i in dicList) {
          if (item == dicList[i].key) {
            names.push(dicList[i].name);
            break;
          }
        }
      });
      return names;
    },
    handleSubmitService() {
      var curData = this.curServiceData;
      if (this.isErbuXMZDJ) {
        let stayCost = this.$refs.stayCost.getData();
        let incentiveCost = this.$refs.incentiveCost.getData();
        console.log(stayCost, incentiveCost);
        let errorText = "";
        if (!stayCost) {
          errorText = "请完善住宿费用信息！";
        } else if (stayCost.length == 0) {
          errorText = "住宿费用未填写！";
        }
        if (errorText) errorText = errorText + "\n";
        if (!incentiveCost) {
          errorText += "请完善目标达成激励费用信息！";
        } else if (incentiveCost.length == 0) {
          errorText += "目标达成激励费用未填写！";
        }
        if (errorText) errorText = errorText + "\n";
        if (
          !curData.singlePlayerCost &&
          !curData.doublePlayerCost &&
          !curData.multiPlayerCost
        ) {
          errorText += "基础费用三个模式至少填一个！";
        }
        if (errorText) {
          this.$message.error(errorText);
          return;
        }
        curData.stayCost = JSON.stringify(stayCost);
        curData.incentiveCost = JSON.stringify(incentiveCost);
      }
      if (this.isYG) this.formatCurData(curData);
      var serviceItem = {
        id: curData.id,
        businessLineId: curData.businessLineId,
        businessLineName: curData.businessLineName,
        djType: curData.djType,
        isShow: 1,
        classification: curData.classification,
        isTop: curData.isTop,
        jobLevel: curData.jobLevel,
        canStartFlow: curData.canStartFlow,
        speciality: curData.speciality,
        positionName: curData.positionName,
        refDepartment: curData.refDepartment,
        orgBelongClassifySalesId: curData.orgBelongClassifySalesId,
        orgBelongClassifySalesName: curData.orgBelongClassifySalesName,
        orgBelongClassifyId: curData.orgBelongClassifyId,
        orgBelongClassifyName: curData.orgBelongClassifyName,
        notStartCause: curData.notStartCause,
        extendedFieldsContent: JSON.stringify(curData.extendedFieldsContent)
      };
      if (this.isErbuXMZDJ) {
        serviceItem.subsidyCost = curData.subsidyCost;
        serviceItem.singlePlayerCost = curData.singlePlayerCost;
        serviceItem.doublePlayerCost = curData.doublePlayerCost;
        serviceItem.multiPlayerCost = curData.multiPlayerCost;
        serviceItem.stayCost = curData.stayCost;
        serviceItem.incentiveCost = curData.incentiveCost;
      }
      req
        .post(
          window.context.portal + "/assp/djsInfo/v1/updateDjsServiceInfo",
          serviceItem
        )
        .then(res => {
          if (res.data.status) {
            this.$message.success(res.data.message);
            this.curServiceData = this.djsServiceInfoList[this.curServiceIndex];
          }
        });
    },
    getCurPower(djTypeOrgList) {
      if (this.isSuperAdmin) {
        this.mainPower = { caseEdit: "1", infoEdit: "1" };
        this.servicePower = { caseEdit: "1", infoEdit: "1", serviceEdit: "1" };
        return;
      }
      let postData = {
        djTypeOrgList: djTypeOrgList,
        djsId: this.data.djsInfo.id
      };
      if (this.data.djsInfo.djsType) {
        postData.djsDeptId = this.data.djsInfo.deptId;
        const djsType = { wbDjsAdd: 1, marketDjsAdd: 2 };
        Object.keys(djsType).map(key => {
          if (djsType[key] === this.data.djsInfo.djsType) {
            postData[key] = true;
          }
        });
      }
      req
        .post(
          window.context.portal +
            "/assp/djAuthority/v1/getCurrentUserDjAuthorityDjs",
          postData
        )
        .then(res => {
          this.porweList = res.data.data || [];
          this.mainPower = { caseEdit: "0", infoEdit: "0" };
          for (let i = 0; i < this.porweList.length; i++) {
            if (this.porweList[i].infoEdit == "1") {
              this.mainPower.infoEdit = "1";
            }
            if (this.porweList[i].caseEdit == "1") {
              this.mainPower.caseEdit = "1";
            }
          }
          this.changeServicePower();
        });
    },
    changeServicePower() {
      if (this.isSuperAdmin) return;
      for (let i = 0; i < this.porweList.length; i++) {
        if (
          this.porweList[i].businessLineId ==
            this.curServiceData.businessLineId &&
          this.porweList[i].djType == this.curServiceData.djType
        ) {
          this.servicePower = this.porweList[i];
        }
      }
    },
    initDjsinfo() {
      // curServiceData.classification
      if (this.$route.params.id) {
        this.$loading({ fullscreen: true });
        let url =
          window.context.portal +
          "/assp/djsInfo/v1/getJson?id=" +
          this.$route.params.id +
          "&associated=true";
        req.get(url).then(res => {
          if (res.data.djsInfo.goodServiceItem) {
            this.dynamicTags = res.data.djsInfo.goodServiceItem.split(",");
          }
          this.data = res.data;
          this.data.djsInfo.entryTime = this.data.djsInfo.entryTime
            ? moment(this.data.djsInfo.entryTime).format("YYYY-MM-DD")
            : "--";
          this.getDjTypeList(this.data.djsInfo.businessLineId);
          this.userPhoto =
            this.data.djsInfo.photo == undefined ||
            this.data.djsInfo.photo == ""
              ? "/img/u833.png"
              : req.getContext().oss + this.data.djsInfo.photo;
          this.initPhotoAlbum = true;
          this.photoAlbum = this.data.attachmentList;
          if (this.data.djsInfo.selfIntroduction) {
            this.selfIntroduction = JSON.parse(
              this.data.djsInfo.selfIntroduction
            );
          }
          this.recordTableData = res.data.djsResumeList;
          this.recordTableData.forEach(item => {
            item.time = [];
          });
          let serveProject = [];
          this.data.serviceProjectList.forEach(val => {
            serveProject.push(val.name);
          });
          this.serveProject = serveProject.join("；");
          var list = this.data.djsInfo.djsServiceInfoList,
            that = this,
            djTypeOrgList = [];

          list.forEach((item, index) => {
            djTypeOrgList.push({
              businessLineId: item.businessLineId,
              djType: item.djType
            });
            list[index].seleBtnName =
              (that.allMarketClassify[item.businessLineId] ||
                item.businessLineName) +
              "-" +
              that.djsList[item.djType];
            list[index].seleBtnVal = item.businessLineId + "-" + item.djType;
            if (item.extendedFieldsContent) {
              list[index].extendedFieldsContent = JSON.parse(
                item.extendedFieldsContent
              );
            } else {
              list[index].extendedFieldsContent = {};
            }
          });
          if (list.length) {
            this.serviceSeleItem =
              list.length > 1 ? list[0].seleBtnVal : list[0].seleBtnName;
            this.curServiceData = list[0];
          }
          this.djsServiceInfoList = list;
          this.getCurPower(djTypeOrgList);
          this.setRefDepartmentList();
          this.setDjsQrcode();
          this.$loading().close();
        });
      }
    },
    changeBusinessLine(i) {
      this.curServiceData = this.djsServiceInfoList[i];
      this.curServiceIndex = i;
      this.changeServicePower();
      this.setRefDepartmentList();
    },
    getDjTypeList(orgBelongMarketClassify) {
      this.$http
        .get(
          "${portal}/assp/flowSelect/v1/getByOrgBelongMarketClassify?orgBelongMarketClassify=" +
            orgBelongMarketClassify
        )
        .then(res => {
          if (res.data.state) {
            this.$nextTick(() => {
              let _myDjType = res.data.value.extractByKey("djType");
              this.djTypeList = this.dicDjTypeList.filter(item => {
                return _myDjType.indexOf(item.key) != -1;
              });
            });
          }
        });
    },
    deleteserviceIten(row, index) {
      let url =
        window.context.portal + "/assp/djsServiceItems/v1/remove?ids=" + row.id;
      req.remove(url).then(res => {
        if (res.data.state) {
          this.$message.success(res.data.message);
          this.curServiceData.serviceItemVoList.splice(index, 1);
        }
      });
    },
    djsServiceConfirm(data) {
      let serviceIten = data.serviceIten;
      serviceIten.djsId = this.curServiceData.djsId;
      serviceIten.djsServiceInfoId = this.curServiceData.id;
      let url = window.context.portal + "/assp/djsServiceItems/v1/save";
      req.post(url, serviceIten).then(res => {
        if (res.data.state) {
          serviceIten.id = res.data.value;
          this.$message.success(res.data.message);
          var areaNames = [];
          if (serviceIten.djsServiceAreaList) {
            serviceIten.djsServiceAreaList.forEach(item => {
              areaNames.push(item.areaName);
            });
          }
          serviceIten.areaName = areaNames.join(",");
          if (data.index != undefined) {
            this.curServiceData.serviceItemVoList.splice(
              data.index,
              1,
              serviceIten
            );
          } else {
            this.curServiceData.serviceItemVoList.unshift(serviceIten);
          }
          // this.initDjsinfo();
        }
      });
    },
    addServiceItenVoList(obj, index) {
      let query = {
        djType: this.curServiceData.djType,
        businessLineId: this.curServiceData.businessLineId
      };
      obj.djsId = this.curServiceData.id;
      this.$refs.djsServiceDialog.showDialog(obj, index, query);
    },
    onDjTypeChange(val) {
      setTimeout(() => {
        this.data.djsInfo.jobLevel = "";
      }, 200);
    }
  }
};
</script>

<style scoped lang="scss">
@import "@/assets/css/djs-info-edit.scss";
</style>
