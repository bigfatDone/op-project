<template>
  <div>
    <el-tabs tab-position="left">
      <el-tab-pane label="个人资料" v-if="data.djsInfo !== null">
        <div class="flex" style="justify-content: center;">
          <div class="border">
            <el-row
              type="flex"
              justify="end"
              style="background: inherit;background-color: rgba(246, 244, 238, 1);"
            >
              <el-col :span="18" style="text-align: left">
                <span
                  style="text-decoration:none;color:#F59A23;line-height:40px;padding-left:10px"
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size:14px;text-decoration:none;"
                  >的个人资料</span
                >
              </el-col>
              <el-col :span="6" style="text-align: right">
                <el-button type="primary" @click="save()">保存</el-button>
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

                      <div class="uploadSection">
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
                  <div class="block">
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
                        size="mini"
                      ></op-file-upload>
                      <p class="upload_intro">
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
                      size="mini"
                      :on-success="selfIntroductionSuccess"
                      :on-remove="selfIntroductionRemove"
                    ></op-file-upload>
                    <p class="upload_intro">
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
                    <span>{{ data.djsInfo.serviceNumber }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="服务商场数:">
                    <span>{{ data.djsInfo.serviceOrgNumber }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="当年点将天数:">
                    <span>{{ data.djsInfo.serviceDays }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row :gutter="10">
                <el-col :span="8">
                  <el-form-item label="点将总天数:">
                    <span>{{ data.djsInfo.serviceTotalDays }}</span>
                  </el-form-item>
                </el-col>
                <el-col :span="8">
                  <el-form-item label="平均满意度:">
                    <span>{{ data.djsInfo.satisfaction }}分</span>
                    <span class="rateSection">
                      <el-rate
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
                      style="display: inline-block;"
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
                      style="width: 200px;"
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
                      v-show="dynamicTags.length < 10"
                      >添加
                    </el-button>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col :span="24">
                  <el-form-item label="个人简介:" prop="content">
                    <op-editor
                      id="myInfoEditPersonIntro"
                      v-model="data.djsInfo.personalDesc"
                    ></op-editor>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-form-item label="职场履历:">
                  <template>
                    <el-button @click="addRecordList()">+添加履历</el-button>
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
                  <el-table-column
                    prop="content"
                    align="center"
                    label="工作内容"
                  >
                  </el-table-column>
                  <el-table-column label="操作" width="150" align="center">
                    <template slot-scope="scope" align="center">
                      <el-button
                        type="text"
                        size="small"
                        @click="editRecordList(scope.row, scope.$index)"
                        v-if="
                          !scope.row.edit === true && scope.row.add !== true
                        "
                        >编辑</el-button
                      >
                      <el-button
                        type="text"
                        size="small"
                        v-if="scope.row.add !== true"
                        @click="removeRecordList(scope.row, scope.$index)"
                        >删除</el-button
                      >
                    </template>
                  </el-table-column>
                </el-table>
                <el-dialog
                  :title="dialogTitle + '职场履历'"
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
            </el-form>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="服务内容">
        <div class="flex" style="justify-content: center;">
          <div class="border" style="border: 0;">
            <el-row type="flex" justify="end" style="background-color:#F6F4EE">
              <el-col :span="24" style="text-align: left">
                <span
                  style="text-decoration:none;color:#F59A23;line-height:40px;padding-left:10px"
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size:14px;text-decoration:none;"
                  >的服务内容</span
                >
              </el-col>
            </el-row>
            <div
              style="padding: 20px;"
              v-if="djsServiceInfoList && djsServiceInfoList.length"
            >
              <el-form
                :label-width="serviceLabelWidth"
                :model="curServiceData"
                ref="serviceForm"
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
                <el-row style="margin-bottom: 30px;">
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
                  <el-col :span="12">
                    <el-form-item
                      label="月度服务天数排名:"
                      v-if="curServiceData.djType != 'ZSSJDJ'"
                      label-width="130px"
                    >
                      <span>{{
                        curServiceData.monthServiceDaysRank || "-"
                      }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="是否可点:">
                      {{ curServiceData.canStartFlow == "1" ? "是" : "否" }}
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="不可点原因:">
                      <span v-if="data.djsInfo.status == 5">离职</span>
                      <ht-select
                        v-else-if="curServiceData.canStartFlow == 0"
                        style="width:215px;"
                        v-model="curServiceData.notStartCause"
                        permission="r"
                        :options="cannotStartReason"
                        placeholder="请选择不可点原因"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10">
                  <el-col :span="12">
                    <el-form-item label="是否置顶:">
                      {{ curServiceData.isTop == 1 ? "是" : "否" }}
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
                        style="display: inline-block;"
                        permission="r"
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
                        style="display: inline-block;"
                        :multiple="isRZSXFNDJ"
                        permission="r"
                      />
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="isYG">
                  <el-col :span="12">
                    <el-form-item label="所属经销部:">
                      <span>{{
                        curServiceData.orgBelongClassifySalesName || "-"
                      }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="所属线别:">
                      <span>{{
                        curServiceData.orgBelongClassifyName || "-"
                      }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-if="isShowRelatedDept">
                  <el-col :span="12">
                    <el-form-item label="关联部门:" prop="refDepartment">
                      <el-select
                        v-model="curServiceData.refDepartment"
                        size="small"
                        disabled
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
                        style="display: inline-block;"
                        disabled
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
                    >
                      <EipUserSelector
                        style="width: 215px"
                        :single="true"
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
                        permission="r"
                      ></EipUserSelector>
                      <el-input
                        v-if="item.type == 'userselector'"
                        v-model="curServiceData.extendedFieldsContent[item.key]"
                        v-show="false"
                      ></el-input>
                      <el-select
                        placeholder="请选择"
                        v-if="item.type == 'select'"
                        @change="myChange"
                        v-model="curServiceData.extendedFieldsContent[item.key]"
                        size="small"
                        disabled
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
                <el-row :gutter="10" v-if="false">
                  <el-col :span="12">
                    <el-form-item label="补贴费用:" prop="subsidyCost">
                      <ht-input
                        v-model="curServiceData.subsidyCost"
                        style="display: inline-block;"
                        disabled
                      ></ht-input>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-show="isErbuXMZDJ">
                  <el-col :span="24">
                    <el-form-item label="住宿费用:">
                      <DjsFeeList
                        :value="curServiceData.stayCost"
                        disabled
                      ></DjsFeeList>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-show="isErbuXMZDJ">
                  <el-col :span="12">
                    <el-form-item label="基础费用:">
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
                            maxlength="10"
                            disabled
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
                            maxlength="10"
                            disabled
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
                            maxlength="10"
                            disabled
                            ><template slot="append">元</template></el-input
                          >
                        </el-form-item>
                      </div>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row :gutter="10" v-show="isErbuXMZDJ">
                  <el-col :span="24">
                    <el-form-item label="目标达成激励费用:">
                      <DjsFeeList
                        :value="curServiceData.stayCost"
                        type="2"
                        :maxSize="30"
                        disabled
                      ></DjsFeeList>
                    </el-form-item>
                  </el-col>
                </el-row>
              </el-form>
            </div>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="案例展示" v-if="data.djsInfo !== null">
        <div class="flex" style="justify-content: center;">
          <div class="border">
            <el-row type="flex" justify="end" style="background-color:#F6F4EE">
              <el-col :span="18" style="text-align: left">
                <span
                  style="text-decoration:none;color:#F59A23;line-height:40px;padding-left:10px"
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size:14px;text-decoration:none;"
                  >的案例展示</span
                >
              </el-col>
              <el-col :span="6" style="text-align: right">
                <el-button
                  type="primary"
                  @click="addDjsCaseList({})"
                  icon="el-icon-plus"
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
                <el-table-column fixed="right" label="操作" width="100">
                  <template slot-scope="scope">
                    <el-button
                      style="margin-right:5px"
                      type="text"
                      size="small"
                      @click="addDjsCaseList(scope.row, scope.$index)"
                      >编辑
                    </el-button>
                    <el-popconfirm
                      @confirm="deleteDjsCase(scope.row)"
                      title="删除后不可恢复，请确认是否继续删除?"
                      confirmButtonText="确认"
                      cancelButtonText="取消"
                    >
                      <el-button slot="reference" type="text" size="small" plain
                        >删除</el-button
                      >
                    </el-popconfirm>
                  </template>
                </el-table-column>
              </el-table>
            </el-row>
          </div>
        </div>
      </el-tab-pane>
      <el-tab-pane label="服务评语" v-if="data.djsInfo !== null">
        <div class="flex" style="justify-content: center;">
          <div class="border">
            <el-row type="flex" justify="end" style="background-color:#F6F4EE">
              <el-col :span="18" style="text-align: left">
                <span
                  style="text-decoration:none;color:#F59A23;line-height:40px;padding-left:10px"
                  >{{ data.djsInfo.fullName }}</span
                >
                <span style="font-size:14px;text-decoration:none;"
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
                  {
                    property: 'djs_id',
                    value: $store.state.login.currentUser.id
                  },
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
                                  style="text-decoration: none;color: #FF6600;"
                                  >{{ row.score }}</span
                                >
                                <span class="rateSection">
                                  <el-rate
                                    v-model="row.score"
                                    :disabled="true"
                                  ></el-rate>
                                </span>
                              </el-col>
                            </el-row>
                          </el-header>
                          <el-footer height="20px" style="padding: 6px 0px;">
                            <el-row>
                              <el-col :span="6"> {{ row.content }} </el-col>
                            </el-row>
                          </el-footer>
                          <el-footer height="20px" style="padding: 11px 0px;">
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
import { OpFileUpload } from "@oppein/oppein-component";
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import { mapState } from "vuex";
import djsInfoMixin from "./mixins/djsInfoMixin";
import DjsPoster from "./components/djsPoster.vue";
import DjsFeeList from "./components/djsFeeList.vue";

let that;
export default {
  name: "djsInfoEdit",
  mixins: [djsInfoMixin],
  components: {
    HtSelectDic,
    CaseEditDialog,
    DjsServiceDialog,
    HtFileUpload,
    OpFileUpload,
    OpEditor,
    DjsFeeList,
    DjsPoster
  },
  watch: {
    photoAlbum: {
      handler: function(newValue, oldValue) {
        if (
          oldValue.length > 0 ||
          (newValue.length < 1 && oldValue.length < 1)
        ) {
          this.uploadPhotoAlbum();
        }
      },
      deep: true
    }
  },
  filters: {
    transDjType(val) {
      if (that.dicDjTypeList && that.dicDjTypeList.length) {
        for (let i = 0; i < that.dicDjTypeList.length; i++) {
          if (that.dicDjTypeList[i].key == val)
            return that.dicDjTypeList[i].name;
        }
      }
      return "";
    }
  },
  data() {
    return {
      userWechatQRCode: "",
      djsPosterId: "myPoster"
    };
  },
  computed: {
    ...mapState({
      cannotStartReason: state => state.dj.cannotStartReason
    }),
    djsId({ $currentUser }) {
      return $currentUser.currentUser().userId;
    },
    rules: function() {
      let rules = {};
      if (
        utils.judgeSpeciality(
          this.curServiceData.businessLineId,
          this.curServiceData.djType
        )
      ) {
        rules.speciality = [
          { required: true, message: "专业必填", trigger: "change" }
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
      }
      if (this.isDJGPXDJ) {
        rules.positionName = [
          { required: true, message: "岗位必填", trigger: "blur" }
        ];
      }
      return rules;
    },
    speciality: function() {
      return utils.ZYDicKey(
        this.data.djsInfo.businessLineId,
        this.data.djsInfo.djType
      );
    }
  },
  created() {
    that = this;
    this.$validator = this.$root.$validator;
    this.initDjsinfo();

    this.$store.dispatch("ucenterDic/actionLoadBpmDic").then(res => {
      res["djlx"].forEach(item => {
        this.djsList[item.key] = item.name;
      });
    });
  },
  methods: {
    initDjsinfo() {
      const user = sessionStorage.getItem("currentUser");
      if (user) {
        this.$loading({ fullscreen: true });
        let url =
          window.context.portal +
          "/assp/djsInfo/v1/getJson?id=" +
          JSON.parse(user).id +
          "&associated=true";
        req.get(url).then(res => {
          if (res.data.djsInfo !== null && res.data.djsInfo.goodServiceItem) {
            this.dynamicTags = res.data.djsInfo.goodServiceItem.split(",");
          }
          this.data = res.data;
          this.data.djsInfo.entryTime = this.data.djsInfo.entryTime
            ? moment(this.data.djsInfo.entryTime).format("YYYY-MM-DD")
            : "--";
          if (this.data.djsInfo !== null) {
            this.userPhoto =
              this.data.djsInfo.photo == undefined ||
              this.data.djsInfo.photo == ""
                ? "/img/u833.png"
                : req.getContext().oss + this.data.djsInfo.photo;
            this.photoAlbum = this.data.attachmentList;
            this.recordTableData = res.data.djsResumeList;
            if (this.data.djsInfo.selfIntroduction) {
              this.selfIntroduction = JSON.parse(
                this.data.djsInfo.selfIntroduction
              );
            }
          } else {
            this.$message.error("您不是点将师");
            this.$router.go(-1);
          }
          let serveProject = [];
          this.data.serviceProjectList.forEach(val => {
            serveProject.push(val.name);
          });
          this.serveProject = serveProject.join("；");
          var list = this.data.djsInfo.djsServiceInfoList,
            that = this;
          list.forEach((item, index) => {
            list[index].seleBtnName =
              item.businessLineName + "-" + that.djsList[item.djType];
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
          this.setRefDepartmentList();
          this.setDjsQrcode();
          this.$loading().close();
        });
      }
    },
    changeBusinessLine(i) {
      this.curServiceData = this.djsServiceInfoList[i];
      this.curServiceIndex = i;
      this.setRefDepartmentList();
    },
    userWechatQRCodeSuccess(data) {
      this.data.djsInfo.wechatQrCode = data.file.filePath;
      this.userWechatQRCode = req.getContext().oss + data.file.filePath;
    },
    djsServiceConfirm(data) {
      if (data.serviceIten.djsServiceAreaList) {
        var areaName = "";
        data.serviceIten.djsServiceAreaList.forEach(item => {
          areaName = item.areaName + ",";
        });
        if (areaName != "") {
          areaName = areaName.substring(0, areaName.length - 1);
        }
        data.serviceIten.areaName = areaName;
      }
      let serviceIten = data.serviceIten;
      serviceIten.djsId = this.data.djsInfo.id;

      if (
        serviceIten.extendedFieldsContent &&
        typeof serviceIten.extendedFieldsContent == "object"
      ) {
        serviceIten.extendedFieldsContent = JSON.stringify(
          serviceIten.extendedFieldsContent
        );
      }

      let url = window.context.portal + "/assp/djsServiceItems/v1/save";
      req.post(url, serviceIten).then(res => {
        if (res.data.state) {
          serviceIten.id = res.data.value;
          this.$message.success(res.data.message);
          if (data.index != undefined) {
            this.data.serviceItenVoList[data.index] = serviceIten;
            this.data.serviceItenVoList.push({});
            this.data.serviceItenVoList.splice(-1);
          } else {
            this.data.serviceItenVoList.push(serviceIten);
          }
          this.initDjsinfo();
        }
      });
    }
  }
};
</script>
<style scoped lang="scss">
@import "@/assets/css/djs-info-edit.scss";
</style>
