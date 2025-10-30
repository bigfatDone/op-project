<template>
  <div v-loading.fullscreen.lock="loading" id="contentBox">
    <div
      class="topHandleSection"
      v-if="getNodeFormKeyShowAuth(startPageType, 'goBackBtn')"
    >
      <el-button type="primary" @click="back">返回</el-button>
    </div>
    <el-form
      :rules="rules"
      ref="serviceOrderform"
      :model="form"
      class="serviceOrderform"
    >
      <el-collapse v-model="activeNames">
        <el-collapse-item name="1">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">基本信息</span>
          </template>
          <div class="content-wrapper baseInfo">
            <el-col
              v-if="getNodeFormKeyShowAuth(startPageType, 'customProduct')"
            >
              <el-form-item
                prop="customProduct"
                label="定制品or标准品:"
                class="expectTime"
              >
                <el-radio-group
                  v-model="form.customProduct"
                  :disabled="
                    getNodeFormKeyDisableAuth(startPageType, 'customProduct')
                  "
                >
                  <el-radio :label="1">定制品售后</el-radio>
                  <el-radio :label="0">标准品售后</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>

            <el-form-item
              :prop="
                [1, '1'].includes(form.customProduct) ? 'serviceOrderNo' : ''
              "
              label="工厂合同自编号:"
              class="item inline-form-item"
              v-if="getNodeFormKeyShowAuth(startPageType, 'serviceOrderNo')"
            >
              <el-input
                type="text"
                @focus="serviceTicketDialogVisible = true"
                :disabled="
                  getNodeFormKeyDisableAuth(startPageType, 'serviceOrderNo')
                "
                v-model="form.serviceOrderNo"
              ></el-input>
              <div
                class="tips"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'serviceOrderNoTips')
                "
              >
                选中客户单号能自动带出客户信息
              </div>
            </el-form-item>
            <el-form-item
              prop="contractNo"
              label="合同号:"
              class="item"
              v-if="getNodeFormKeyShowAuth(startPageType, 'contractNo')"
            >
              <el-input
                type="text"
                v-if="getNodeFormKeyInputShowAuth(startPageType, 'contractNo')"
                v-model="form.contractNo"
                maxlength="100"
              >
              </el-input>
              <span v-else>{{ form.contractNo }}</span>
            </el-form-item>
            <el-form-item
              prop="orderNo"
              label="售服单号:"
              class="item"
              v-if="getNodeFormKeyShowAuth(startPageType, 'orderNo')"
            >
              <el-input
                type="text"
                v-if="getNodeFormKeyInputShowAuth(startPageType, 'orderNo')"
                v-model="form.orderNo"
              >
              </el-input>
              <span v-else>{{ form.orderNo }}</span>
            </el-form-item>
            <el-form-item
              prop="customerName"
              label="客户姓名:"
              class="item"
              v-if="getNodeFormKeyShowAuth(startPageType, 'customerName')"
            >
              <el-input
                type="text"
                v-if="
                  getNodeFormKeyInputShowAuth(startPageType, 'customerName')
                "
                v-model="form.customerName"
              >
                <el-button
                  v-if="startPageType === 2 && serverType === 'group'"
                  slot="append"
                  @click="serviceTicketDialogVisible = true"
                  >更换服务单</el-button
                >
              </el-input>
              <span v-else>{{ form.customerName }}</span>
            </el-form-item>
            <el-form-item
              prop="customerMobile"
              label="客户电话:"
              class="item"
              v-if="getNodeFormKeyShowAuth(startPageType, 'customerMobile')"
            >
              <el-input
                type="text"
                v-if="
                  getNodeFormKeyInputShowAuth(
                    startPageType,
                    'customerMobile'
                  ) && !form.serviceOrderNo
                "
                v-model="form.customerMobile"
              ></el-input>
              <span v-else>{{ form.customerMobile }}</span>
            </el-form-item>
            <el-form-item
              prop="customerStandbyMobile"
              label="其他联系电话:"
              class="item"
              v-if="
                getNodeFormKeyShowAuth(startPageType, 'customerStandbyMobile')
              "
            >
              <el-input
                type="text"
                v-if="
                  getNodeFormKeyInputShowAuth(
                    startPageType,
                    'customerStandbyMobile'
                  )
                "
                v-model="form.customerStandbyMobile"
              ></el-input>
              <span v-else>{{ form.customerStandbyMobile }}</span>
            </el-form-item>
            <el-form-item
              prop="expectTime"
              label="期望联系时间段:"
              class="expectTime"
              v-if="
                !isCDBH && getNodeFormKeyShowAuth(startPageType, 'expectTime')
              "
            >
              <el-date-picker
                :disabled="
                  getNodeFormKeyDisableAuth(startPageType, 'expectTime')
                "
                v-model="form.expectTime"
                @change="selectedExpectTime"
                value-format="timestamp"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
              >
              </el-date-picker>
            </el-form-item>
            <el-form-item
              prop="customerRegion"
              label="省市区街道:"
              class="longItem"
              v-if="getNodeFormKeyShowAuth(startPageType, 'customerRegion')"
            >
              <op-region-select
                v-model="form.customerRegion"
                :disabled="
                  getNodeFormKeyDisableAuth(startPageType, 'customerRegion')
                "
                @chooseRegionData="getRegionData"
              ></op-region-select>
            </el-form-item>
            <el-form-item
              prop="customerAddress"
              label="详细地址:"
              class="customerAddress"
              v-if="getNodeFormKeyShowAuth(startPageType, 'customerAddress')"
            >
              <el-input
                type="text"
                v-if="
                  getNodeFormKeyInputShowAuth(startPageType, 'customerAddress')
                "
                v-model="form.customerAddress"
              ></el-input>
              <span v-else>{{ form.customerAddress }}</span>
            </el-form-item>
          </div>
        </el-collapse-item>
        <el-collapse-item name="2">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">反馈信息</span>
          </template>
          <div class="baseStyle">
            <el-row>
              <el-col
                :span="8"
                v-if="getNodeFormKeyShowAuth(startPageType, 'orderTitle')"
              >
                <el-form-item prop="orderNo" label="标题:" class="item">
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(startPageType, 'orderTitle')
                    "
                    v-model="form.orderTitle"
                  >
                  </el-input>
                  <span v-else>{{ form.orderTitle }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="getNodeFormKeyShowAuth(startPageType, 'orderStatus')"
              >
                <el-form-item
                  prop="orderStatus"
                  label="售服单状态:"
                  class="item"
                >
                  <span>{{ transLateStatus(form.orderStatus) }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  !isCDBH && getNodeFormKeyShowAuth(startPageType, 'orderType')
                "
              >
                <el-form-item label="反馈类型:" prop="orderType">
                  <el-checkbox-group
                    v-model="form.orderType"
                    :disabled="
                      getNodeFormKeyDisableAuth(startPageType, 'orderType')
                    "
                  >
                    <el-checkbox label="质量类"></el-checkbox>
                    <el-checkbox label="服务类"></el-checkbox>
                  </el-checkbox-group>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="8"
                v-if="
                  !isCDBH &&
                    getNodeFormKeyShowAuth(startPageType, 'categoryName')
                "
              >
                <el-form-item
                  prop="categoryName"
                  label="产品分类:"
                  class="item"
                >
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(startPageType, 'categoryName')
                    "
                    v-model="form.categoryName"
                  >
                  </el-input>
                  <span v-else>{{ form.categoryName }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="getNodeFormKeyShowAuth(startPageType, 'otherCategory')"
              >
                <el-form-item
                  label="其他品类:"
                  class="item"
                  :prop="form.serviceOrderNo ? '' : 'otherCategory'"
                >
                  <el-select
                    clearable
                    v-model="form.otherCategory"
                    style="width:100%;"
                    placeholder="其他品类"
                    :disabled="
                      getNodeFormKeyDisableAuth(
                        startPageType,
                        'otherCategory',
                        form.serviceOrderNo
                      )
                    "
                    @change="setCategoryName"
                  >
                    <el-option
                      label="百货电器"
                      value="CDBH"
                      v-if="
                        form.categoryName === '橱柜' || !form.serviceOrderNo
                      "
                    ></el-option>
                    <el-option
                      label="智能马桶"
                      value="ZNMT"
                      v-if="
                        form.categoryName === '卫浴' || !form.serviceOrderNo
                      "
                    ></el-option>
                    <el-option
                      label="卫浴标准品"
                      value="WYBZP"
                      v-if="
                        form.categoryName === '卫浴' || !form.serviceOrderNo
                      "
                    ></el-option>
                    <el-option
                      label="智能家居与照明"
                      value="ZNJJYZM"
                      v-if="
                        form.categoryName === '智能家居与照明' ||
                          !form.serviceOrderNo
                      "
                    ></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  !isCDBH &&
                    getNodeFormKeyShowAuth(startPageType, 'goodsCategory')
                "
              >
                <el-form-item
                  label="购买类型-产品分类:"
                  :prop="
                    [1, '1'].includes(form.customProduct) ? 'goodsCategory' : ''
                  "
                >
                  <el-cascader
                    ref="cascader"
                    style="width:100%"
                    :disabled="
                      getNodeFormKeyDisableAuth(startPageType, 'goodsCategory')
                    "
                    v-model="form.goodsCategory"
                    :options="ROOT_ASSP_CS_goods_category"
                    popper-class="test"
                    :props="{
                      multiple: true
                    }"
                    @change="cascaderChange"
                    @expand-change="hideOption()"
                  >
                    <template slot-scope="{ data }">
                      <span v-if="data.effective">{{ data.label }}</span>
                      <span class="hideOption" v-else></span>
                    </template>
                  </el-cascader>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="24"
                v-if="
                  form.otherCategory &&
                    getNodeFormKeyShowAuth(startPageType, 'productModel')
                "
              >
                <el-form-item prop="productModel" label="产品型号:">
                  <div style="width: 100%;">
                    <div
                      style="margin-bottom: 10px;"
                      v-if="
                        getNodeFormKeyInputShowAuth(
                          startPageType,
                          'productModel'
                        )
                      "
                    >
                      <el-button
                        size="small"
                        type="primary"
                        icon="el-icon-plus"
                        @click="openProductionModelDialog()"
                      >
                        添加产品
                      </el-button>
                    </div>
                    <op-table :data="productList" :maxHeight="300">
                      <op-column
                        prop="productName"
                        label="产品名称"
                        width="200"
                      ></op-column>
                      <op-column
                        prop="productModel"
                        label="产品型号"
                        width="200"
                      ></op-column>
                      <op-column
                        v-if="isCDBH"
                        prop="prodK3Code"
                        label="产品编码"
                        width="120"
                      ></op-column>
                      <op-column
                        prop="productQty"
                        label="数量"
                        width="80"
                        align="center"
                      ></op-column>
                      <op-column
                        v-if="isCDBH"
                        prop="costResponsibilitySys"
                        label="费用责任方(系统判定)"
                        width="200"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <el-select
                            v-model="
                              productList[scope.$index].costResponsibilitySys
                            "
                            :disabled="true"
                          >
                            <el-option
                              v-for="item in feeBearingOptions"
                              :key="item.key"
                              :label="item.value"
                              :value="item.key"
                            ></el-option>
                          </el-select>
                        </template>
                      </op-column>
                      <op-column
                        v-if="isCDBH"
                        prop="costResponsibilityUser"
                        label="费用责任方(人为判定)"
                        width="200"
                        align="center"
                      >
                        <template slot-scope="scope">
                          <el-select
                            v-model="
                              productList[scope.$index].costResponsibilityUser
                            "
                            :disabled="true"
                          >
                            <el-option
                              v-for="item in feeBearingOptions"
                              :key="item.key"
                              :label="item.value"
                              :value="item.key"
                            ></el-option>
                          </el-select>
                        </template>
                      </op-column>
                      <op-column
                        label="操作"
                        width="80"
                        align="center"
                        v-if="
                          getNodeFormKeyInputShowAuth(
                            startPageType,
                            'productModel'
                          )
                        "
                        :template="
                          (h, props) => {
                            return h(
                              'el-button',
                              {
                                props: {
                                  type: 'text',
                                  size: 'small'
                                },
                                style: {
                                  color: '#f56c6c'
                                },
                                on: {
                                  click: () => removeProduct(props.$index)
                                }
                              },
                              '删除'
                            );
                          }
                        "
                      ></op-column>
                    </op-table>
                  </div>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  form.otherCategory === 'ZNMT' &&
                    getNodeFormKeyShowAuth(startPageType, 'serialNumber')
                "
              >
                <el-form-item label="追溯码:" prop="serialNumber">
                  <el-input
                    type="text"
                    v-model="form.serialNumber"
                    :disabled="
                      getNodeFormKeyDisableAuth(startPageType, 'serialNumber')
                    "
                  ></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="16"
                v-if="
                  form.otherCategory === 'ZNMT' &&
                    getNodeFormKeyShowAuth(
                      startPageType,
                      'orderAttachmentQrCodeList'
                    )
                "
              >
                <el-form-item
                  class="contentWrap"
                  label="拍照喷码区上传："
                  prop="orderAttachmentQrCodeList"
                >
                  <op-file-upload
                    accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF"
                    :maxSize="50"
                    :maxLength="5"
                    v-model="orderAttachmentQrCodeList"
                    size="mini"
                    business-type="Public"
                    sysPlatForm="ASSP"
                    businessType="Public"
                    :isUpload="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'orderAttachmentQrCodeList'
                      )
                    "
                  ></op-file-upload>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="12"
                v-if="
                  form.orderType.some(val => val === '服务类') &&
                    getNodeFormKeyShowAuth(startPageType, 'label')
                "
              >
                <el-form-item
                  label="服务问题标签:"
                  prop="label"
                  class="label item"
                >
                  <serviceProblemTags
                    :serverType="serverType"
                    :label="form.label"
                    :pageType="startPageType"
                    @sendInTags="sendInTags"
                  ></serviceProblemTags>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="getNodeFormKeyShowAuth(startPageType, 'description')"
              >
                <el-form-item
                  label="问题描述:"
                  class="contentWrap description"
                  prop="description"
                >
                  <el-input
                    :disabled="
                      getNodeFormKeyDisableAuth(startPageType, 'description')
                    "
                    v-model="form.description"
                    type="textarea"
                    maxlength="500"
                    :rows="3"
                    show-word-limit
                  >
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-form-item
                class="contentWrap"
                label="问题描述录音文件上传："
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'orderAttachmentMusicList'
                  )
                "
                prop="orderAttachmentMusicList"
              >
                <op-file-upload
                  accept="wav,midi,cda,mp3,m4a,ape,flac,ogg,aif,aiff,mid,wma,ra,vqf"
                  v-model="orderAttachmentMusicList"
                  size="mini"
                  business-type="Public"
                  sysPlatForm="ASSP"
                  businessType="Public"
                  :isUpload="false"
                  :isDelete="false"
                ></op-file-upload>
              </el-form-item>
            </el-row>
            <el-row>
              <el-form-item
                v-if="getNodeFormKeyShowAuth(startPageType, 'onlyImgList')"
                class="contentWrap"
                label="照片上传："
                prop="onlyImgList"
              >
                <span>(最多9张，上传照片可以更快解决问题)</span>

                <op-file-upload
                  :maxLength="9"
                  accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF,mp4"
                  v-model="orderAttachmentImgList"
                  size="mini"
                  business-type="Public"
                  sysPlatForm="ASSP"
                  businessType="Public"
                  :isUpload="
                    getNodeFormKeyInputShowAuth(startPageType, 'onlyImgList')
                  "
                  :isDelete="
                    getNodeFormKeyInputShowAuth(startPageType, 'onlyImgList')
                  "
                ></op-file-upload>
              </el-form-item>
            </el-row>
          </div>
        </el-collapse-item>
        <el-collapse-item name="4">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">消费者补充内容</span>
          </template>
          <fileViewDialog
            :fileUrlLists="fileUrlLists"
            :fileViewDialogVisible.sync="fileViewDialogVisible"
          ></fileViewDialog>
          <div class="contentSection">
            <el-table :data="orderAppendContentList" border style="width: 100%">
              <el-table-column
                prop="appendContent"
                label="补充内容描述"
                align="center"
              >
                <template slot-scope="scope">
                  <el-tooltip
                    class="item"
                    effect="dark"
                    :content="scope.row.appendContent"
                    placement="top"
                  >
                    <div class="appendContent">
                      {{ scope.row.appendContent }}
                    </div>
                  </el-tooltip>
                </template>
              </el-table-column>
              <el-table-column
                prop="organization"
                label="照片/视频补充上传"
                align="center"
                width="180"
              >
                <template slot-scope="scope">
                  <el-button
                    type="text"
                    @click="openFileViewDialog(scope.row.attachmentList)"
                  >
                    查看附件
                  </el-button>
                </template>
              </el-table-column>
              <el-table-column
                prop="lastUpdateDt"
                label="操作时间"
                align="center"
                width="180"
              >
                <template scope="scope">
                  {{ formatDate(scope.row.lastUpdateDt) }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </el-collapse-item>
        <el-collapse-item name="5">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">商场判定问题</span>
          </template>
          <div class="contentSection">
            <el-row>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'orgName') &&
                    !form.serviceOrderNo
                "
              >
                <el-form-item
                  label="商场名称:"
                  prop="orgName"
                  v-if="getNodeFormKeyShowAuth(startPageType, 'orgName')"
                  class="item"
                >
                  <op-market-select
                    v-if="getNodeFormKeyInputShowAuth(startPageType, 'orgName', form.otherCategory)"
                    style="width: 200px"
                    v-model="marketSelect"
                    :multiple="false"
                    :defaultSearchConfig="marketSearchConfig"
                  />
                  <span v-else>{{ form.orgName }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'orgNo') &&
                    !form.serviceOrderNo
                "
              >
                <el-form-item
                  label="商场组织编码:"
                  prop="orgNo"
                  v-if="getNodeFormKeyShowAuth(startPageType, 'orgNo')"
                  class="item"
                >
                  <span>{{ form.orgNo }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'bigChannel') && isCDBH
                "
              >
                <el-form-item
                  label="大渠道:"
                  prop="bigChannel"
                  class="inline-form-item"
                  v-if="getNodeFormKeyShowAuth(startPageType, 'bigChannel')"
                >
                  <el-radio-group v-model="form.bigChannel">
                    <el-radio
                      v-for="(item, index) in bigChannelList"
                      style="min-width: 60px;margin: 5px 10px 5px 0;"
                      :key="index"
                      :label="item.key"
                      :disabled="
                        getNodeFormKeyDisableAuth(startPageType, 'bigChannel')
                      "
                      >{{ item.value }}</el-radio
                    >
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col
                :span="12"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'midChannel') && isCDBH
                "
              >
                <el-form-item
                  label="中渠道:"
                  prop="midChannel"
                  class="inline-form-item"
                  v-if="getNodeFormKeyShowAuth(startPageType, 'midChannel')"
                >
                  <el-radio-group
                    v-model="form.midChannel"
                    @change="setFormClassify"
                  >
                    <el-radio
                      v-for="(item, index) in middleChannelList"
                      style="min-width: 90px;margin: 5px 10px 5px 0;"
                      :key="index"
                      :label="item.key"
                      :disabled="
                        getNodeFormKeyDisableAuth(startPageType, 'midChannel')
                      "
                      >{{ item.value }}</el-radio
                    >
                  </el-radio-group>
                </el-form-item>
              </el-col>
              <el-col
                :span="12"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'belongMarketClassifyName')
                "
              >
                <el-form-item
                  label="所属事业线:"
                  prop="belongMarketClassifyName"
                  class="inline-form-item"
                  v-if="getNodeFormKeyShowAuth(startPageType, 'belongMarketClassifyName')"
                >
                  <el-select
                    v-model="form.belongMarketClassify"
                    :disabled="
                      getNodeFormKeyDisableAuth(startPageType, 'belongMarketClassifyName')
                    "
                    @change="setBelongMarketClassify"
                    style="width:100%;"
                  >
                    <el-option
                      v-for="(item, index) in belongMarketClassifyList"
                      :key="index"
                      :label="item.label"
                      :value="item.value"
                    ></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="8"
                v-if="getNodeFormKeyShowAuth(startPageType, 'createDt')"
              >
                <el-form-item label="创建时间:" prop="createDt">
                  <span>{{ formatDate(form.createDt) }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="getNodeFormKeyShowAuth(startPageType, 'timeoutReplyDt')"
              >
                <el-form-item label="应回复时间:" prop="timeoutReplyDt">
                  <span>{{ formatDate(form.timeoutReplyDt) }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'timeoutResolutionDt')
                "
              >
                <el-form-item label="应解决时间:" prop="timeoutResolutionDt">
                  <span>{{ formatDate(form.timeoutResolutionDt) }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item
              label="问题类型:"
              prop="questionType"
              v-if="
                !isCDBH && getNodeFormKeyShowAuth(startPageType, 'questionType')
              "
            >
              <el-select
                style="width:600px"
                v-model="form.questionType"
                :disabled="
                  getNodeFormKeyDisableAuth(startPageType, 'questionType')
                "
                placeholder="问题类型"
                multiple
              >
                <el-option
                  :label="item.label"
                  :value="item.value"
                  v-for="(item, index) in ROOT_ASSP_CS_question_type"
                  :key="index"
                ></el-option>
              </el-select>
            </el-form-item>
            <div>
              <el-form-item
                v-if="
                  !isCDBH &&
                    getNodeFormKeyShowAuth(startPageType, 'marketDescription')
                "
                label="商场判定问题:"
                class="contentWrap marketDescription"
                prop="marketDescription"
              >
                <el-input
                  :disabled="
                    getNodeFormKeyDisableAuth(
                      startPageType,
                      'marketDescription'
                    )
                  "
                  v-model="form.marketDescription"
                  type="textarea"
                  maxlength="500"
                  :rows="5"
                  show-word-limit
                >
                </el-input>
                <el-tag
                  type="info"
                  class="commonExpression"
                  v-for="(tag, index) in ROOT_ASSP_CS_common_expression"
                  :key="index"
                  @click="useExpression(tag.value)"
                  >{{ tag.value }}</el-tag
                >
              </el-form-item>
              <el-form-item
                v-if="
                  !isCDBH &&
                    getNodeFormKeyShowAuth(
                      startPageType,
                      'orderAttachmentImgList'
                    )
                "
                class="contentWrap"
                label="商场补充附件："
                prop="orderAttachmentImgList"
              >
                <span
                  >(最多9个，每个100M以内，上传照片/视频可以更快解决问题)</span
                >
                <div>照片：</div>
                <op-file-upload
                  accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF"
                  v-model="agentImageList"
                  :maxSize="100"
                  :maxLength="9"
                  size="mini"
                  business-type="Public"
                  sysPlatForm="ASSP"
                  businessType="Public"
                  :isUpload="
                    getNodeFormKeyInputShowAuth(
                      startPageType,
                      'orderAttachmentImgList'
                    )
                  "
                  :isDelete="
                    getNodeFormKeyInputShowAuth(
                      startPageType,
                      'orderAttachmentImgList'
                    )
                  "
                ></op-file-upload>
                <div>视频：</div>
                <op-file-upload
                  :maxSize="100"
                  :maxLength="9"
                  accept="avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
                  v-model="agentVideoList"
                  size="mini"
                  business-type="Public"
                  sysPlatForm="ASSP"
                  businessType="Public"
                  :isUpload="
                    getNodeFormKeyInputShowAuth(
                      startPageType,
                      'orderAttachmentImgList'
                    )
                  "
                  :isDelete="
                    getNodeFormKeyInputShowAuth(
                      startPageType,
                      'orderAttachmentImgList'
                    )
                  "
                ></op-file-upload>
              </el-form-item>
              <el-row>
                <el-col
                  :span="8"
                  v-if="getNodeFormKeyShowAuth(startPageType, 'hasLeaveOrder')"
                >
                  <el-form-item label="已下遗留单：" prop="hasLeaveOrder">
                    <el-select
                      v-model="form.hasLeaveOrder"
                      :disabled="
                        getNodeFormKeyDisableAuth(
                          startPageType,
                          'hasLeaveOrder'
                        )
                      "
                    >
                      <el-option label="否" :value="false"></el-option>
                      <el-option label="是" :value="true"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col
                  :span="8"
                  v-if="
                    form.otherCategory &&
                      getNodeFormKeyShowAuth(startPageType, 'inWarranty')
                  "
                >
                  <el-form-item label="是否过保:" prop="inWarranty">
                    <el-select
                      v-model="form.inWarranty"
                      placeholder="是否过保"
                      :disabled="
                        getNodeFormKeyDisableAuth(startPageType, 'inWarranty')
                      "
                    >
                      <el-option label="保内" :value="true"></el-option>
                      <el-option label="保外" :value="false"></el-option>
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col
                  :span="8"
                  v-if="
                    getNodeFormKeyShowAuth(startPageType, 'productInstallDt')
                  "
                >
                  <el-form-item
                    prop="productInstallDt"
                    label="产品安装时间:"
                    class="item"
                  >
                    <el-date-picker
                      :disabled="
                        getNodeFormKeyDisableAuth(
                          startPageType,
                          'productInstallDt'
                        )
                      "
                      v-model="form.productInstallDt"
                      value-format="timestamp"
                      type="datetime"
                    >
                    </el-date-picker>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-row>
                <el-col
                  :span="8"
                  v-if="
                    getNodeFormKeyShowAuth(startPageType, 'k3Account') &&
                      form.otherCategory
                  "
                >
                  <el-form-item label="K3账户:" prop="k3Account" class="item">
                    <span>{{ form.k3AccountName }}</span>
                  </el-form-item>
                </el-col>
                <el-col
                  :span="8"
                  v-if="
                    getNodeFormKeyShowAuth(startPageType, 'k3Account') &&
                      form.otherCategory
                  "
                >
                  <el-form-item label="K3编码:" class="item">
                    <span>{{ form.k3Account }}</span>
                  </el-form-item>
                </el-col>
              </el-row>
              <el-form-item
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'processDescription')
                "
                label="最终解决方案描述:"
                class="contentWrap processDescription"
                prop="processDescription"
              >
                <el-input
                  :disabled="
                    getNodeFormKeyDisableAuth(
                      startPageType,
                      'processDescription'
                    )
                  "
                  v-model="form.processDescription"
                  type="textarea"
                  :rows="5"
                >
                </el-input>
              </el-form-item>
              <el-form-item
                label="服务类型:"
                class="item"
                prop="serviceType"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'serviceType') &&
                    serviceTypeList.length
                "
              >
                <el-select
                  clearable
                  v-model="form.serviceType"
                  style="width:100%;"
                  placeholder="服务类型"
                  :disabled="
                    getNodeFormKeyDisableAuth(startPageType, 'serviceType')
                  "
                >
                  <el-option
                    v-for="(item, index) in serviceTypeList"
                    :key="index"
                    :label="item.label"
                    :value="item.value"
                  ></el-option>
                </el-select>
              </el-form-item>
            </div>
          </div>
        </el-collapse-item>
        <el-collapse-item name="groupDetermineInfo">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">集团判定信息</span>
          </template>
          <div class="contentSection">
            <el-row>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'groupJudgeInWarranty'
                  ) && form.otherCategory
                "
              >
                <el-form-item
                  label="集团判定是否过保:"
                  class="item"
                  prop="groupJudgeInWarranty"
                >
                  <el-select
                    clearable
                    v-model="form.groupJudgeInWarranty"
                    style="width:100%;"
                    placeholder="集团判定是否过保"
                    :disabled="
                      getNodeFormKeyDisableAuth(
                        startPageType,
                        'groupJudgeInWarranty'
                      )
                    "
                  >
                    <el-option label="保内" :value="true"></el-option>
                    <el-option label="保外" :value="false"></el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'maintenanceCost') &&
                    form.otherCategory
                "
              >
                <el-form-item
                  prop="maintenanceCost"
                  label="维修费用(元):"
                  class="item"
                >
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'maintenanceCost'
                      )
                    "
                    v-model="form.maintenanceCost"
                  ></el-input>
                  <span v-else>{{ form.maintenanceCost }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'accessoriesCost') &&
                    form.otherCategory
                "
              >
                <el-form-item
                  prop="accessoriesCost"
                  label="涉及配件费用(元):"
                  class="item"
                >
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'accessoriesCost'
                      )
                    "
                    v-model="form.accessoriesCost"
                  ></el-input>
                  <span v-else>{{ form.accessoriesCost }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="24"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'jehrts') &&
                    form.otherCategory
                "
              >
                <el-form-item prop="jehrts" label="" class="item">
                  <span class="redTips"
                    >①以上金额相加若为0，则系统不触发扣经销商款；②若为正数，则扣经销商款；③若为负数，系统不做支付，需您另外走财务单支付。</span
                  >
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'groupConfirmK3AccountName'
                  )
                "
              >
                <el-form-item
                  prop="groupConfirmK3AccountName"
                  label="集团确认扣款k3账户:"
                  class="item"
                >
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'groupConfirmK3AccountName'
                      )
                    "
                    v-model="form.groupConfirmK3AccountName"
                  ></el-input>
                  <span v-else>{{ form.groupConfirmK3AccountName }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'groupConfirmK3AccountName'
                  )
                "
              >
                <el-form-item label="集团确认扣款k3编码:" class="item">
                  <span>{{ form.groupConfirmK3Account }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'sqkkId') &&
                    form.otherCategory &&
                    serverType === 'group'
                "
              >
                <el-form-item prop="sqkkId" label="扣款申请单号:" class="item">
                  <el-input
                    type="text"
                    :disabled="
                      getNodeFormKeyDisableAuth(startPageType, 'sqkkId')
                    "
                    v-model="form.sqkkId"
                  >
                    <el-button v-if="form.sqkkId" slot="append">查看</el-button>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'bpmSyncStatus') &&
                    form.sqkkId &&
                    serverType === 'group'
                "
              >
                <el-form-item
                  prop="bpmSyncStatus"
                  label="同步费用单状态:"
                  class="item"
                >
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'bpmSyncStatus'
                      )
                    "
                    v-model="form.bpmSyncStatus"
                  ></el-input>
                  <span v-else>{{ bpmSyncStatusMap[form.bpmSyncStatus] }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'bpmSettleStatus') &&
                    form.sqkkId &&
                    serverType === 'group'
                "
              >
                <el-form-item
                  prop="bpmSettleStatus"
                  label="结算状态:"
                  class="item"
                >
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'bpmSettleStatus'
                      )
                    "
                    v-model="form.bpmSettleStatus"
                  ></el-input>
                  <span v-else>{{
                    bpmSettleStatusMap[form.bpmSettleStatus]
                  }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'bpmSettleDt') &&
                    form.sqkkId &&
                    serverType === 'group'
                "
              >
                <el-form-item prop="bpmSettleDt" label="结算时间:" class="item">
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(startPageType, 'bpmSettleDt')
                    "
                    v-model="form.bpmSettleDt"
                  ></el-input>
                  <span v-else>{{ formatDate(form.bpmSettleDt) }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="getNodeFormKeyShowAuth(startPageType, 'logisticsNo')"
              >
                <el-form-item
                  prop="logisticsNo"
                  label="配件发出物流单号:"
                  class="item"
                >
                  <el-input
                    type="text"
                    v-if="
                      getNodeFormKeyInputShowAuth(startPageType, 'logisticsNo')
                    "
                    v-model="form.logisticsNo"
                  ></el-input>
                  <span v-else>{{ form.logisticsNo }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="16"
                v-if="getNodeFormKeyShowAuth(startPageType, 'toSupplierRemark')"
              >
                <el-form-item
                  prop="toSupplierRemark"
                  label="集团给外部服务商师傅的备注:"
                  class="item"
                >
                  <el-input
                    type="textarea"
                    v-if="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'toSupplierRemark'
                      )
                    "
                    v-model="form.toSupplierRemark"
                  ></el-input>
                  <span v-else>{{ form.toSupplierRemark }}</span>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-collapse-item>
        <el-collapse-item name="supplierInfo">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">外部服务商信息</span>
          </template>
          <div class="contentSection">
            <el-row>
              <el-col
                :span="8"
                v-if="getNodeFormKeyShowAuth(startPageType, 'scName')"
              >
                <el-form-item label="转派外部服务商:">
                  <span>{{ form.scName }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'scOrderCreateDt') &&
                    form.otherCategory
                "
              >
                <el-form-item label="服务商工单创建时间:">
                  <span>{{ formatDate(form.scOrderCreateDt) }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(startPageType, 'supplierOrderNo') &&
                    form.otherCategory
                "
              >
                <el-form-item label="外部服务商单号:">
                  <span>{{ form.supplierOrderNo }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'supplierTransferStatus'
                  ) && form.otherCategory
                "
              >
                <el-form-item label="转派服务商状态:" prop="orderType">
                  <span>{{
                    translateSupplierTransferStatus(form.supplierTransferStatus)
                  }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'supplierProcessStatus'
                  ) && form.otherCategory
                "
              >
                <el-form-item label="服务商处理状态:">
                  <span>{{ form.supplierProcessStatus }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'supplierOrderCompletedDt'
                  ) && form.otherCategory
                "
              >
                <el-form-item label="服务商完工时间:">
                  <span>{{ formatDate(form.supplierOrderCompletedDt) }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'supplierCompletedDtDrawings'
                  ) && form.otherCategory
                "
              >
                <el-form-item label="完工图:">
                  <op-file-upload
                    accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF"
                    v-model="form.supplierCompletedDtDrawings"
                    :maxSize="100"
                    :maxLength="9"
                    size="mini"
                    business-type="Public"
                    sysPlatForm="ASSP"
                    businessType="Public"
                    :isUpload="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'supplierCompletedDtDrawings'
                      )
                    "
                    :isDelete="
                      getNodeFormKeyInputShowAuth(
                        startPageType,
                        'supplierCompletedDtDrawings'
                      )
                    "
                  ></op-file-upload>
                </el-form-item>
              </el-col>
              <el-col
                :span="24"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'supplierProcessStatus'
                  ) && form.otherCategory
                "
              >
                <el-form-item class="scProcessRecord" label="服务商处理记录:">
                  <span>{{ form.scProcessRecord }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'supplierSettleAmount'
                  ) && ['ZNMT', 'WYBZP', 'CDBH'].includes(form.otherCategory)
                "
              >
                <el-form-item label="转派外部服务商同欧派结算金额(元):">
                  <span>{{ form.supplierSettleAmount }}</span>
                </el-form-item>
              </el-col>
              <el-col
                :span="8"
                v-if="
                  getNodeFormKeyShowAuth(
                    startPageType,
                    'supplierAdjustAmount'
                  ) && ['ZNMT', 'WYBZP', 'CDBH'].includes(form.otherCategory)
                "
              >
                <el-form-item label="外部服务商调价金额(元):">
                  <div>{{ form.supplierAdjustAmount }}</div>
                  <div class="redTips">
                    在结算金额的基础上调增(为正)或调减(为负)
                  </div>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
        </el-collapse-item>
        <el-collapse-item name="serverInfo" class="serverInfo">
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">商场售服信息</span>
          </template>
          <div class="marketServerInfo">
            <div v-if="detailData && detailData.orgAfterSalesService">
              <span v-if="detailData.orgAfterSalesService.serviceContactPerson"
                >{{
                  detailData.orgAfterSalesService.serviceContactPerson
                }};</span
              >
              <span v-if="detailData.orgAfterSalesService.serviceManager"
                >{{ detailData.orgAfterSalesService.serviceManager }};</span
              >
              <span
                v-if="detailData.orgAfterSalesService.orgAfterSalesManager"
                >{{
                  detailData.orgAfterSalesService.orgAfterSalesManager
                }}</span
              >
            </div>
          </div>
        </el-collapse-item>
        <el-collapse-item
          name="3"
          v-if="getNodeFormKeyShowAuth(startPageType, 'replyRecord')"
        >
          <template slot="title">
            <span class="collapsetitle"></span>
            <span class="collapseName">回复记录</span>
          </template>
          <div class="contentSection replyRecord">
            <div v-if="getNodeFormKeyShowAuth(startPageType, 'addLegacyOrder')">
              <span
                >如需下遗留单处理，请点击右边按钮跳转至“关联工厂订单”中点击“新增遗留单”。</span
              >
              <span></span>
              <el-button type="primary" @click="changeActiveName('fourth')"
                >新增遗留单</el-button
              >
            </div>
            <div v-if="agentOrderReplyList.length > 0">
              <div class="title">
                商场回复消费者记录<span class="hint">（消费者可见）</span>
              </div>
              <el-table :data="agentOrderReplyList" border style="width: 100%">
                <el-table-column type="index" width="50" align="center">
                </el-table-column>
                <el-table-column
                  prop="creator"
                  label="处理人"
                  align="center"
                  width="180"
                >
                </el-table-column>
                <el-table-column
                  prop="organization"
                  label="所属组织"
                  align="center"
                  width="180"
                >
                </el-table-column>
                <el-table-column
                  prop="lastUpdateDt"
                  label="操作时间"
                  align="center"
                  width="180"
                >
                  <template scope="scope">
                    {{ formatDate(scope.row.lastUpdateDt) }}
                  </template>
                </el-table-column>
                <el-table-column
                  prop="msgContent"
                  label="回复内容"
                  align="center"
                >
                </el-table-column>
              </el-table>
            </div>
            <div v-if="groupOrderReplyList.length > 0">
              <div class="title">集团回复商场记录</div>
              <el-table :data="groupOrderReplyList" border style="width: 100%">
                <el-table-column type="index" width="50" align="center">
                </el-table-column>
                <el-table-column
                  prop="creator"
                  label="处理人"
                  align="center"
                  width="180"
                >
                </el-table-column>
                <el-table-column
                  prop="organization"
                  label="所属组织"
                  align="center"
                  width="180"
                >
                </el-table-column>
                <el-table-column
                  prop="lastUpdateDt"
                  label="操作时间"
                  align="center"
                  width="180"
                >
                  <template scope="scope">
                    {{ formatDate(scope.row.lastUpdateDt) }}
                  </template>
                </el-table-column>
                <el-table-column
                  prop="msgContent"
                  label="回复内容"
                  align="center"
                  min-width="200"
                >
                </el-table-column>
              </el-table>
            </div>
            <div v-if="groupToGroupOrderReplyList.length > 0">
              <div class="title">集团间回复记录</div>
              <el-table
                :data="groupToGroupOrderReplyList"
                border
                style="width: 100%"
              >
                <el-table-column type="index" width="50" align="center">
                </el-table-column>
                <el-table-column
                  prop="creator"
                  label="处理人"
                  align="center"
                  width="180"
                >
                </el-table-column>
                <el-table-column
                  prop="organization"
                  label="所属组织"
                  align="center"
                  width="180"
                >
                </el-table-column>
                <el-table-column
                  prop="lastUpdateDt"
                  label="操作时间"
                  align="center"
                  width="180"
                >
                  <template scope="scope">
                    {{ formatDate(scope.row.lastUpdateDt) }}
                  </template>
                </el-table-column>
                <el-table-column
                  prop="msgContent"
                  label="回复内容"
                  align="center"
                  min-width="200"
                >
                </el-table-column>
              </el-table>
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
      <div class="handleSection">
        <el-button
          v-if="
            getNodeFormKeyShowAuth(startPageType, 'marketInteriorBtn') &&
              !form.otherCategory
          "
          type="primary"
          @click="applySupportStartPageDialogVisible = true"
          >提交至营销内务</el-button
        >
        <el-tooltip
          v-if="
            getNodeFormKeyShowAuth(startPageType, 'applySeriveBtn') &&
              form.otherCategory
          "
          class="item"
          effect="dark"
          content="若判定需要外部服务商上门维修的，请操作此项。待售后人员转派外部服务商后，将由外部服务商处理此单。"
          placement="top-start"
        >
          <el-button
            type="primary"
            icon="el-icon-question"
            @click="serviceProviderApplyStartPageDialogVisible = true"
            >申请服务商售后</el-button
          >
        </el-tooltip>
      </div>
    </el-form>
    <serviceTicketDialog
      :serviceTicketDialogVisible.sync="serviceTicketDialogVisible"
      :orgId="form.orgId ? form.orgId : ''"
      :customerMobile="
        form.customerMobile && startPageType === 2 ? form.customerMobile : ''
      "
      @sendInfo="sendInfo"
    ></serviceTicketDialog>
    <addApplyDialog
      :orderId="id"
      :serverType="serverType"
      :processingRecordGetData="processingRecordGetData"
      :addApplyDialogVisible.sync="addApplyDialogVisible"
      :getData="getDetailFn"
    ></addApplyDialog>
    <productionModelDialog
      v-if="form.otherCategory !== 'ZNMT'"
      :product="{
        productModel: form.productModel,
        productName: form.productName,
        supplierCode: form.scCode
      }"
      :productionModelDialogVisible.sync="productionModelDialogVisible"
      :otherCategory="form.otherCategory"
      @sendProductionModelInfo="sendProductionModelInfo"
    ></productionModelDialog>
    <productionModelDialogPseudoPage
      v-else
      :product="{
        productModel: form.productModel,
        productName: form.productName,
        supplierCode: form.scCode
      }"
      :productionModelDialogVisible.sync="productionModelDialogVisible"
      :otherCategory="form.otherCategory"
      @sendProductionModelInfo="sendProductionModelInfo"
    ></productionModelDialogPseudoPage>
    <div class="replyHandleSection" v-if="startPageType === 2">
      <div class="statusSection">
        <span>状态：{{ transLateStatus(baseInfo.orderStatus) }}</span>
      </div>

      <div class="handleSection">
        <el-button
          type="primary"
          @click="finishServe('save')"
          v-if="
            baseInfo.orderStatus === 'NOT_REPLY' ||
              baseInfo.orderStatus === 'REPLIED'
          "
          >保存</el-button
        >
        <el-button
          type="primary"
          @click="openReplyDialog()"
          v-if="
            (baseInfo.orderStatus === 'NOT_REPLY' && serverType === 'agent') ||
              (serverType === 'group' && !hasReplyButton)
          "
          >{{ `回复${serverType === "group" ? "经销商" : ""}` }}</el-button
        >
        <el-button
          type="primary"
          @click="openReplyDialog()"
          v-if="
            (serverType === 'agent' &&
              (baseInfo.orderStatus === 'REPLIED' ||
                baseInfo.orderStatus === 'BE_EVALUATED')) ||
              (serverType === 'group' && hasReplyButton)
          "
          >{{ `继续回复${serverType === "group" ? "经销商" : ""}` }}</el-button
        >
        <el-button
          v-if="serverType === 'agent'"
          type="primary"
          @click="resolve"
          :disabled="baseInfo.orderStatus !== 'REPLIED'"
        >
          解决
        </el-button>
        <el-button
          type="primary"
          @click="figuredOut"
          v-if="isShowFiguredButton && serverType === 'group'"
        >
          处理完毕
        </el-button>
        <el-button
          type="primary"
          @click="hendleEnd"
          v-if="baseInfo.orderStatus !== 'FINISHED' && serverType === 'group'"
        >
          完结
        </el-button>
        <processDescriptionDialog
          :processDescriptionDialogVisible.sync="
            processDescriptionDialogVisible
          "
          @sentProcessDescription="getProcessDescription"
        ></processDescriptionDialog>
      </div>
    </div>
    <div class="top" @click="backTop()">
      <span class="text">回到顶部</span>
      <i class="el-icon-top"></i>
    </div>
    <applySupportStartPageDialog
      :applySupportStartPageDialogVisible.sync="
        applySupportStartPageDialogVisible
      "
      :orderId="route.params.id"
      @sendApplySupportStartPageInfo="sendApplySupportStartPageInfo"
    ></applySupportStartPageDialog>
    <serviceProviderApplyStartPageDialog
      :serviceProviderApplyStartPageDialogVisible.sync="
        serviceProviderApplyStartPageDialogVisible
      "
      :orderId="route.params.id"
      :formData="form"
      @serviceProviderApplyStartPageInfo="serviceProviderApplyStartPageInfo"
    ></serviceProviderApplyStartPageDialog>
    <handleEndDialog
      ref="handleEndDialog"
      @submitComment="handleEndDialogSubmit"
    />
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  watch,
  onMounted,
  computed,
  getCurrentInstance,
  nextTick
} from "vue-demi";
import serviceTicketDialog from "@/views/consumerSalesService/components/serviceTicketDialog";
import serviceProblemTags from "@/views/consumerSalesService/components/serviceProblemTags";
import consumerSalesService from "@/api/consumerSalesService";
import addApplyDialog from "@/views/consumerSalesService/components/addApplyDialog";
import { HookFunction } from "@oppein/oppein-component";
import consumerSalesServiceRules from "@/views/consumerSalesService/rules/consumerSalesService";
import fileViewDialog from "@/views/consumerSalesService/components/fileViewDialog";
import processDescriptionDialog from "@/views/consumerSalesService/components/processDescriptionDialog";
import productionModelDialog from "@/views/consumerSalesService/components/productionModelDialog";
import productionModelDialogPseudoPage from "@/views/consumerSalesService/components/productionModelDialogPseudoPage";
import applySupportStartPageDialog from "@/views/consumerSalesService/components/applySupportStartPageDialog";
import serviceProviderApplyStartPageDialog from "@/views/consumerSalesService/components/serviceProviderApplyStartPageDialog";
import formKeyAuth from "@/views/consumerSalesService/hooks/formKeyAuth";
import dictionary from "@/views/consumerSalesService/hooks/dictionary";
import K3SelectDialog from "@/views/consumerSalesService/components/k3SelectDialog";
import handleEndDialog from "./components/handleEndDialog.vue";
import { useLinkToIframe } from "../../hooks/useLinkToIframe.js";
import { feeBearingOptions } from "./installService/composables/dictionary/index.js";

import { useRouter, useRoute } from "@/hooks/useVueApi";
import { Message, MessageBox, Notification } from "element-ui";
import utils from "@/utils.js";
import { value } from "@formulajs/formulajs/lib/utils/error";
const { useDictData } = HookFunction;
export default defineComponent({
  components: {
    serviceTicketDialog,
    serviceProblemTags,
    addApplyDialog,
    fileViewDialog,
    processDescriptionDialog,
    productionModelDialog,
    productionModelDialogPseudoPage,
    applySupportStartPageDialog,
    serviceProviderApplyStartPageDialog,
    handleEndDialog,
    K3SelectDialog
  },
  props: {
    id: {
      type: String,
      default: ""
    },
    pageType: {
      type: Number,
      default: 0
    },
    changeActiveName: {
      type: Function,
      default: null
    },
    processingRecordGetData: {
      type: Function,
      default: null
    },
    getDetailFn: {
      type: Function,
      default: null
    },
    detailData: {
      type: Object,
      default: null
    }
  },

  setup(props, { emit }) {
    const { proxy } = getCurrentInstance();

    const router = useRouter();
    const {
      getNodeFormKeyDisableAuth,
      getNodeFormKeyInputShowAuth,
      getNodeFormKeyShowAuth,
      getFormRules,
      getFormKeyAuth
    } = formKeyAuth();
    const { getServiceTypeList, serviceTypeList } = dictionary();

    let goodsCategoryData = ref("");
    const activeNames = ["1", "2", "3", "5"];
    let baseInfo = ref({ orderType: ["质量类"] });
    let serviceOrderDetail = ref({});
    let agentOrderReplyList = ref([]);
    let groupOrderReplyList = ref([]);
    let groupToGroupOrderReplyList = ref([]);
    let serviceTicketDialogVisible = ref(false);
    let orderAttachmentList = ref([]);
    let orderAttachmentImgList = ref([]);
    let orderAttachmentMusicList = ref([]);
    let orderAttachmentQrCodeList = ref([]);
    let agentVideoList = ref([]);
    let agentImageList = ref([]);
    let ratealue = 5;
    let addApplyDialogVisible = ref(false);
    let applySupportStartPageDialogVisible = ref(false);
    let serviceProviderApplyStartPageDialogVisible = ref(false);
    let belongMarketClassifyList = ref([]);
    const handleEndDialog = ref(null);
    const { routeToWithIframe } = useLinkToIframe(
      process.env.VUE_APP_WORK_ORDER
    );
    const isCDBH = computed(() => {
      return form.value.otherCategory === "CDBH";
    });

    let form = ref({
      serviceOrderNo: "",
      orderType: ["质量类"],
      label: "",
      goodsCategory: "",
      orderAttachmentImgList: [],
      expectTime: [],
      agentImageList: [],
      hasLeaveOrder: false,
      marketDescription: "",
      processDescription: "",
      questionType: [],
      serialNumber: "",
      otherCategory: "",
      productModel: "",
      productName: "",
      prodK3Code: "",
      scCode: "",
      k3Account: "",
      k3AccountName: "",
      sqkkId: "",
      orgId: "",
      orgNo: "",
      orgShortName: "",
      belongMarketClassify: "",
      belongMarketClassifyName: "",
      midChannel: "",
      bigChannel: "",
      costResponsibilitySys: "",
      costResponsibilityUser: ""
    });

    // 产品列表数据
    const productList = ref([]);
    const bpmSyncStatusMap = {
      NO_SYNC: "未同步",
      SYNC_NONE: "处理中",
      SUCCESS: "同步成功",
      SYNC_ERROR: "同步失败",
      SYNC_WAIT: "待同步",
      SYNC_ING: "同步中"
    };
    const bpmSettleStatusMap = {
      SUCCESS: "成功",
      FAIL: "失败"
    };
    let isShowFiguredButton = ref(false);
    let orderAppendContentList = ref([]);
    const marketSelect = ref([]);
    const marketSearchConfig = {
      labelWidth: "50px",
      align: "right",
      formItem: [
        {
          type: "input",
          label: "商场名称",
          labelWidth: "80px",
          value: null,
          key: "name",
          placeholder: "请输入商场名称",
          span: 6
        },
        {
          type: "input",
          label: "商场编码",
          labelWidth: "80px",
          value: null,
          key: "no",
          placeholder: "请输入商场编码",
          span: 6
        }
      ]
    };
    const middleChannelList = ref([]);
    const bigChannelList = ref([]);
    watch(
      () => props.detailData,
      (newVal, oldVal) => {
        getData();
      }
    );
    watch(
      form,
      (newValue, oldValue) => {
        actionVerify();
      },
      {
        deep: true
      }
    );
    watch(
      agentImageList,
      (newValue, oldValue) => {
        newValue.forEach(item => {
          item.attachmentType = "IMAGE";
          item.businessType = "MARKET";
        });
        form.value.orderAttachmentImgList = [
          ...agentImageList.value,
          ...agentVideoList.value
        ];
      },
      {
        deep: true
      }
    );
    watch(
      agentVideoList,
      (newValue, oldValue) => {
        newValue.forEach(item => {
          item.attachmentType = "VIDEO";
          item.businessType = "MARKET";
        });
        form.value.orderAttachmentImgList = [
          ...agentImageList.value,
          ...agentVideoList.value
        ];
      },
      {
        deep: true
      }
    );
    watch(
      () => form.value.serviceOrderNo,
      (newValue, oldValue) => {
        if (oldValue && startPageType.value === 1) {
          clearCDBHandZNMTData();
        }
      },
      {}
    );
    watch(
      () => form.value.otherCategory,
      (newValue, oldValue) => {
        if (oldValue) {
          form.value.productModel = "";
          form.value.productName = "";
          productList.value = []; // 清空产品列表
        }
      },
      {}
    );
    watch(
      () => marketSelect.value,
      (newValue, oldValue) => {
        if (newValue.length) {
          form.value.orgName = newValue[0].name;
          form.value.orgNo = newValue[0].no;
          form.value.orgId = newValue[0].orgId;
          form.value.orgShortName = newValue[0].simpleName;
        } else {
          form.value.orgName = "";
          form.value.orgNo = "";
          form.value.orgId = "";
          form.value.orgShortName = "";
        }
      }
    );
    watch(
      () => form.value.orgId,
      (newValue, oldValue) => {
        if (newValue && form.value.otherCategory === "CDBH") {
          getMiddleChannelList();
        } else {
          form.value.midChannel = "";
          form.value.bigChannel = "";
          middleChannelList.value = [];
          bigChannelList.value = [];
        }
      }
    );
    watch(
      () => form.value.orgNo,
      (newValue, oldValue) => {
        getClassifyList();
      }
    );
    const rules = ref(consumerSalesServiceRules);
    const route = useRoute();
    const serverType = route.query.serverType;

    const getClassifyList = () => {
      if (!form.value.orgNo) {
        form.value.belongMarketClassify = "";
        form.value.belongMarketClassifyName = "";
        belongMarketClassifyList.value = [];
        return
      }
      getClassifyListByOrgNo();
    };
    const getClassifyListByOrgNo = () => {
      loading.value = true;
      consumerSalesService
        .getBelongMarketClassifyByOrgNo({ 
          orgNo: form.value.orgNo,
          forbiddenStatusList: ["0", "1", "2"],
          pageNo: 1,
          pageSize: 100
        })
        .then(res => {
          loading.value = false;
          if (res.data.status) {
            const uniqueItems = res.data.data.records.reduce((acc, item) => {
              const existingItem = acc.find(existing => existing.value === item.orgBelongMarketClassify);
              if (!existingItem) {
                acc.push({
                  value: item.orgBelongMarketClassify,
                  label: item.orgBelongMarketClassifyName
                });
              }
              return acc;
            }, []);
            belongMarketClassifyList.value = uniqueItems;
          }
        })
    };
    function getChannelList(allChannel = [], channelType) {
      const keyName = `${channelType}ChannelCode`,
        valueName = `${channelType}ChannelName`;
      return allChannel.reduce((acc, curr) => {
        const existing = acc.find(x => x.key === curr[keyName]);
        if (!existing) {
          acc.push({
            key: curr[keyName],
            value: curr[valueName]
          });
        }
        return acc;
      }, []);
    }
    const getMiddleChannelList = () => {
      if (!form.value.orgId) return;
      middleChannelList.value = [];
      bigChannelList.value = [];
      consumerSalesService
        .getChannelList({ orgId: form.value.orgId, orgForbiddenStatusList: ["0", "1", "2"] })
        .then(res => {
          if (res.data.status) {
            middleChannelList.value = getChannelList(res.data.data, "middle");
            bigChannelList.value = getChannelList(res.data.data, "big");
            if (middleChannelList.value.length === 1) {
              form.value.midChannel = middleChannelList.value[0].key;
              setFormClassify(form.value.midChannel);
            }
            if (bigChannelList.value.length === 1) {
              form.value.bigChannel = bigChannelList.value[0].key;
            }
          }
        });
    };

    let startPageType = route.query.pageType
      ? parseInt(route.query.pageType)
      : props.pageType;
    const openReplyDialog = () => {
      addApplyDialogVisible.value = true;
    };
    const loading = ref(false);
    const {
      ROOT_ASSP_CS_goods_category,
      getTreeDictData,
      ROOT_ASSP_CS_common_expression,
      ROOT_ASSP_CS_question_type
    } = useDictData([
      "ROOT_ASSP_CS_goods_category",
      "ROOT_ASSP_CS_common_expression",
      "ROOT_ASSP_CS_question_type"
    ]);
    let evaluateData = ref({});
    getTreeDictData("ROOT_ASSP_CS_goods_category").then(res => {
      filterOption(ROOT_ASSP_CS_goods_category.value);
    });
    getTreeDictData("ROOT_ASSP_CS_common_expression");
    getTreeDictData("ROOT_ASSP_CS_question_type");
    const getData = () => {
      if (serverType === "group") {
        hasCompleteAuthority();
        hasReply();
      }
      baseInfo.value = props.detailData;
      serviceOrderDetail.value =
        props.detailData.serviceOrderDetail !== null
          ? props.detailData.serviceOrderDetail
          : {};
      agentOrderReplyList.value = props.detailData.orderReplyList.filter(
        val => val.replyType == "M_TO_C"
      );
      groupOrderReplyList.value = props.detailData.orderReplyList.filter(
        val => val.replyType == "G_TO_M"
      );
      groupToGroupOrderReplyList.value = props.detailData.orderReplyList.filter(
        val => val.replyType == "G_TO_G"
      );
      orderAttachmentList.value = props.detailData.orderAttachmentList;
      orderAppendContentList.value = props.detailData.orderAppendContentList;
      if (props.detailData.orderType.indexOf("|") > -1) {
        baseInfo.value.orderType = props.detailData.orderType.split("|");
      } else {
        baseInfo.value.orderType = [props.detailData.orderType];
      }
      if (
        props.detailData.questionType &&
        props.detailData.questionType.indexOf(",") > -1
      ) {
        baseInfo.value.questionType = props.detailData.questionType.split(",");
      } else if (
        baseInfo.value.questionType !== "" &&
        baseInfo.value.questionType !== null &&
        baseInfo.value.questionType !== undefined
      ) {
        baseInfo.value.questionType = [props.detailData.questionType];
      } else {
        baseInfo.value.questionType = [];
      }
      let goodsCategory = JSON.parse(props.detailData.goodsCategory);
      form.value = { ...form.value, ...baseInfo.value };
      form.value.hasLeaveOrder =
        props.detailData.hasLeaveOrder === null
          ? false
          : props.detailData.hasLeaveOrder;
      form.value.orderAttachmentImgList = [];
      orderAttachmentMusicList.value = [];
      agentImageList.value = [];
      agentVideoList.value = [];
      orderAttachmentImgList.value = [];
      orderAttachmentQrCodeList.value = [];
      orderAttachmentList.value.forEach(list => {
        if (list.attachmentType === "IMAGE" && list.businessType === "MARKET") {
          agentImageList.value.push(list);
        } else if (
          list.attachmentType === "VIDEO" &&
          list.businessType === "MARKET"
        ) {
          agentVideoList.value.push(list);
        } else if (
          list.attachmentType === "IMAGE" &&
          list.businessType === "QR_CODE"
        ) {
          orderAttachmentQrCodeList.value.push(list);
        } else if (
          (list.attachmentType === "IMAGE" &&
            list.businessType === "CUSTOMER") ||
          (list.attachmentType === "VIDEO" &&
            list.businessType === "CUSTOMER") ||
          (list.attachmentType === "IMAGE" && list.businessType === "GROUP") ||
          (list.attachmentType === "VIDEO" && list.businessType === "GROUP")
        ) {
          orderAttachmentImgList.value.push(list);
        } else if (
          list.attachmentType === "AUDIO" &&
          list.businessType === "CUSTOMER"
        ) {
          orderAttachmentMusicList.value.push(list);
        }
      });
      form.value.expectTime = [];
      if (props.detailData.acceptContactDtStart) {
        form.value.expectTime.push(props.detailData.acceptContactDtStart);
        form.value.expectTime.push(props.detailData.acceptContactDtEnd);
      }
      getgoodsCategoryData(goodsCategory);
      setMarketSelect(form.value);
      getServiceTypeList(form.value, "AFTER_SALE");

      // 初始化产品列表
      initProductList();
    };
    const setMarketSelect = data => {
      if (data.orgName) {
        marketSelect.value = [
          {
            id: data.orgId,
            name: data.orgName,
            no: data.orgNo,
            orgId: data.orgId,
            simpleName: data.orgShortName
          }
        ];
      }
    };
    const transLateStatus = value => {
      let text = "";
      switch (value) {
        case "NOT_REPLY":
          text = "未回复";
          break;
        case "REPLIED":
          text = "已回复";
          break;
        case "BE_EVALUATED":
          text = "待评价";
          break;
        case "FINISHED":
          text = "已完结";
          break;
        case "TERMINATION":
          text = "终止";
          break;
        default:
          break;
      }
      return text;
    };
    const translateSupplierTransferStatus = val => {
      let text = "";
      switch (val) {
        case "NEED_TRANSFER":
          text = "待转派服务商";
          break;
        case "TRANSFERED":
          text = "已派单";
          break;
        case "INNER_CANCELED":
          text = "内务取消转派";
          break;
        case "FAILURE":
          text = "派单失败";
          break;
        case "CUSTOMER_CANCELED":
          text = "客户主动取消";
          break;
        default:
          break;
      }
      return text;
    };
    let fileUrlLists = ref([]);
    let fileViewDialogVisible = ref(false);
    let userInfo = JSON.parse(sessionStorage.getItem("currentUser"));
    onMounted(() => {
      if (startPageType === 1) {
        form.value.orgId = userInfo.attributes.orgId;
        form.value.orgNo = userInfo.attributes.departmentNo;
      }
      if (startPageType === 3) {
        getEvaluateOrder();
      }
      // if (startPageType === 4) {
      //   rules.value = {};
      // }
      if (startPageType === 2) {
        let bottomHandleWith = document.querySelector("#contentBox")
          .offsetWidth;
        document.querySelector(".replyHandleSection").style.width =
          bottomHandleWith + "px";
      }
    });
    const serviceOrderform = ref(null);
    const sendInfo = value => {
      const val = JSON.parse(JSON.stringify(value));
      if (val.categoryName === "百货电器") {
        val.categoryName = "橱柜";
        val.otherCategory = "CDBH";
      } else if (val.categoryName === "智能马桶") {
        val.categoryName = "卫浴";
        val.otherCategory = "ZNMT";
      } else if (val.categoryName === "卫浴标准品") {
        val.categoryName = "卫浴";
        val.otherCategory = "WYBZP";
      } else if (val.categoryName === "智能家居与照明") {
        val.categoryName = "智能家居与照明";
        val.otherCategory = "ZNJJYZM";
      }
      let obj = {
        serviceOrderNo: val.productionOrderContractNo,
        customerName: val.customerName,
        customerMobile: val.customerTel,
        customerAddress: val.customerAddress.trim(),
        customerRegion: val.customerRegion,
        customerRegionText: val.customerRegionName,
        customerId: val.customerId,
        orderType: ["质量类"]
      };
      let serveOrderInfo = {
        no: val.serviceOrderNo,
        customerName: val.customerName,
        customerTel: val.customerTel,
        contractDeliverDt: val.contractDeliverDt, // 没了
        serviceNo: val.serviceNo,
        contractPayingAmount: val.contractPayingAmount, // 没了
        brandName: val.brandName,
        brand: val.brand,
        categoryName: val.categoryName,
        category: val.category,
        otherCategory: val.otherCategory,
        contractNo: val.mainContractNo,
        contractSignDt: val.contractSignDt, // 没了
        append: val.append === 0 ? "否" : "是", // 没了
        mainContractNo: val.mainContractNo,
        contractCategoryName: val.contractCategoryName, // 没了
        orgNo: val.orgNo,
        orgName: val.orgName,
        orgId: val.orgId,
        belongMarketClassify: val.belongMarketClassify, // 没了
        belongMarketClassifyName: val.belongMarketClassifyName, // 没了
        belongDepartmentName: val.belongDepartmentName, // 没了
        belongClassifySalesName: val.belongClassifySalesName, // 没了
        belongClassifyName: val.belongClassifyName, // 没了
        orderTypeName: val.orderTypeName,
        orgAfterSalesMobile: val.orgAfterSalesMobile, // 没了
        orgAfterSalesName: val.orgAfterSalesName, // 没了
        salesman: val.salesman, // 没了
        physicalShopName: val.physicalShopName, // 没了
        physicalShopNo: val.physicalShopNo, // 没了
        serviceOrderId: val.serviceOrderId,
        shopName: val.shopName,
        shopId: val.shopId,
        shopNo: val.shopNo,
        serviceId: val.serviceId
      };
      serviceOrderDetail.value = serveOrderInfo;
      Object.assign(baseInfo.value, obj);
      form.value = JSON.parse(
        JSON.stringify({ ...form.value, ...obj, ...serveOrderInfo })
      );
      form.value.midChannel = "";
      form.value.bigChannel = "";
      if (["CDBH"].includes(form.value.otherCategory)) {
        getMiddleChannelList();
      } else {
        middleChannelList.value = [];
        bigChannelList.value = [];
      }
      emit("sendserviceOrderId", val.no);
      actionVerify();
    };
    const cascader = ref(null);
    const creatOrder = () => {};
    const sendInTags = val => {
      baseInfo.value.label = val;
      form.value.label = val;
      actionVerify();
    };
    let hasReplyButton = ref(false);
    let processDescriptionDialogVisible = ref(false);
    const resolve = () => {
      if (form.value.supplierTransferStatus === "TRANSFERED") {
        MessageBox.alert(
          `当前单据已经指派给外部服务商 ${form.value.scName}  ${form.value.scCode}，请静候其处理。若有疑问请联系当前单据的内务处理人咨询。`,
          "系统提示",
          {
            dangerouslyUseHTMLString: true,
            confirmButtonText: "我知道了"
          }
        );
      } else {
        processDescriptionDialogVisible.value = true;
      }
    };
    let validateFormStatus = ref(false);
    let productionModelDialogVisible = ref(false);
    const handleStart = (pageType, id, orderNo) => {
      routeToWithIframe({
        name: "consumerSalesServiceDetails",
        params: { id },
        query: {
          no: orderNo,
          pageType, // 1发起2处理3查看
          serverType
        }
      });
    };
    const finishServe = type => {
      serviceOrderform.value.validate((valid, message) => {
        if (rules.value.customerRegion) {
          // const shortRegion = ["东莞市", "中山市", "儋州市"];
          // let regionLength = shortRegion.some(
          //   item => form.value.customerRegionText.indexOf(item) > -1
          // )
          //   ? 3
          //   : 4;
          let regionLength = 3;
          const customerRegionTextArr = form.value.customerRegionText
            ? form.value.customerRegionText.split(".")
            : [];
          if (
            customerRegionTextArr.length < regionLength &&
            customerRegionTextArr.length > 0
          ) {
            Notification.error({
              title: "系统提示",
              message: "请选择省市区",
              offset: 60
            });
            return;
          }
        }
        if (
          [1, "1"].includes(form.value.customProduct) &&
          !form.value.serviceOrderNo
        ) {
          Notification.error({
            title: "系统提示",
            message: "请填写工厂合同自编号",
            offset: 60
          });
          return;
        }
        if (!form.value.serviceOrderNo && !form.value.otherCategory) {
          Notification.error({
            title: "系统提示",
            message: "请选择其他品类",
            offset: 60
          });
          return;
        }
        if (form.value.otherCategory === "CDBH" && type !== "solve") {
          if (
            getFormKeyAuth(startPageType, "midChannel") === "b" &&
            !form.value.midChannel
          ) {
            Notification.error({
              title: "系统提示",
              message: "请选择中渠道",
              offset: 60
            });
            return;
          }
          if (
            getFormKeyAuth(startPageType, "bigChannel") === "b" &&
            !form.value.bigChannel
          ) {
            Notification.error({
              title: "系统提示",
              message: "请选择大渠道",
              offset: 60
            });
            return;
          }
        }
        // orderAttachmentImgList
        if (orderAttachmentImgList.value.length > 0) {
          orderAttachmentImgList.value.forEach(item => {
            if (!item.businessType && item.suffix) {
              if (item.suffix.toLowerCase() === "mp4") {
                item.attachmentType = "VIDEO";
                item.businessType = "GROUP";
              } else {
                item.attachmentType = "IMAGE";
                item.businessType = "GROUP";
              }
            }
          });
        }
        if (orderAttachmentMusicList.value.length > 0) {
          orderAttachmentMusicList.value.forEach(item => {
            item.attachmentType = "AUDIO";
          });
        }
        if (orderAttachmentQrCodeList.value.length > 0) {
          orderAttachmentQrCodeList.value.forEach(item => {
            item.attachmentType = "IMAGE";
            item.businessType = "QR_CODE";
          });
        }

        let _orderAttachmentList = [
          ...agentVideoList.value,
          ...agentImageList.value,
          ...orderAttachmentMusicList.value,
          ...orderAttachmentImgList.value,
          ...orderAttachmentQrCodeList.value
        ];
        _orderAttachmentList = _orderAttachmentList.map(val => {
          let prefixUrl = "";
          if (val.fullPath && val.ossKey) {
            prefixUrl = val.fullPath.replace(val.ossKey, "");
          } else {
            prefixUrl = window.context.fileViewPath;
          }
          return {
            id: val.id,
            attachmentId: val.attachmentId,
            attachmentType: val.attachmentType,
            ossKey: val.ossKey,
            attachmentName: val.attachmentName || val.name,
            attachmentFormat: val.attachmentFormat || val.suffix,
            businessType: val.businessType,
            prefixUrl: prefixUrl
          };
        });
        let creatParams = JSON.parse(JSON.stringify(form.value));
        delete creatParams.orderAttachmentImgList;
        delete creatParams.expectTime;
        delete creatParams.expectTime;
        delete creatParams.serviceOrderDetail;
        delete creatParams.orderAttachmentList;
        delete creatParams.agentImageList;
        delete creatParams.orderAttachmentQrCodeList;
        creatParams.orderType = creatParams.orderType.join("|");
        creatParams.questionType =
          creatParams.questionType !== null
            ? creatParams.questionType.join(",")
            : [];
        creatParams.contractSignTime = creatParams.contractSignDt;
        creatParams.customerMobile =
          creatParams.customerTel || creatParams.customerMobile;
        creatParams.attachmentsList = _orderAttachmentList;
        creatParams.goodsCategory = goodsCategoryData.value;
        creatParams.createEndpoint = "MARKET";
        creatParams.customerAddress = creatParams.customerAddress.trim();
        if (startPageType === 6) {
          creatParams.createEndpoint = "GROUP";
        }
        if (valid) {
          validateFormStatus.value = true;
          loading.value = true;
          if (startPageType === 1 || startPageType === 6) {
            consumerSalesService
              .creatOrder(creatParams)
              .then(res => {
                if (res.status === 200 && res.data.status) {
                  Message.success("创建成功");
                  const orderId = res.data.data.orderId;
                  const orderNo = res.data.data.orderNo || "";
                  let isHandlder = false;
                  let innerUsers = res.data.data.innerUsers
                    .map(item => {
                      if (item.account === userInfo.account) isHandlder = true;
                      return item.name;
                    })
                    .join(",");
                  if (innerUsers.length) {
                    MessageBox.alert(
                      `集团人员: ${innerUsers} 已收到待办，请等待其处理~`,
                      "提交至集团",
                      {
                        dangerouslyUseHTMLString: true,
                        confirmButtonText: "我知道了"
                      }
                    ).then(() => {
                      handleStart(isHandlder ? 2 : 3, orderId, orderNo);
                    });
                  } else {
                    handleStart(3, orderId, orderNo);
                  }
                }
              })
              .finally(() => {
                loading.value = false;
              });
          } else if (type === "save") {
            consumerSalesService
              .updateOrder(creatParams)
              .then(res => {
                if (res.status === 200 && res.data.status) {
                  Message.success("保存成功");
                  isGoback(type);
                }
              })
              .finally(() => {
                loading.value = false;
              });
          } else if (startPageType === 2 || startPageType === 5) {
            consumerSalesService
              .orderProcess({ id: props.id, data: creatParams })
              .then(res => {
                if (res.status === 200 && res.data.status) {
                  Message.success("操作成功");
                  isGoback(type);
                }
              })
              .finally(() => {
                loading.value = false;
              });
          }
        } else {
          validateFormStatus.value = false;
          for (const key in message) {
            let text = message[key][0].message;
            setTimeout(() => {
              Notification.error({
                title: "系统提示",
                message: text,
                offset: 60
              });
            }, 200);
          }
        }
      });
    };
    const isGoback = type => {
      if (["save"].includes(type)) {
        // 获取详情
        props.getDetailFn();
      } else if (["solve", "end"].includes(type)) {
        props.getDetailFn();
        setTimeout(() => {
          router.back();
        }, 1000);
      } else {
        router.back();
      }
    };
    const figuredOut = () => {
      let text = "是否确认处理完毕";
      MessageBox.confirm(text, {
        confirmButtonText: "确定",
        cancelButtonText: "取消",
        type: "warning"
      }).then(() => {
        consumerSalesService
          .complete({ id: props.id })
          .then(res => {
            if (res.status === 200 && res.data.status) {
              Message.success("操作成功");
              router.back();
            }
          })
          .finally(() => {
            loading.value = false;
          });
      });
    };
    const hendleEnd = () => {
      handleEndDialog.value.openPage();
    };
    const handleEndDialogSubmit = comment => {
      loading.value = true;
      consumerSalesService
        .completeService({
          businessId: props.id,
          businessType: "ORDER",
          comment
        })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            Message.success("操作成功");
            isGoback("end");
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    // 获取评价
    const getEvaluateOrder = () => {
      consumerSalesService
        .getEvaluateOrder({ orderId: props.id })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            evaluateData.value = res.data.data;
            evaluateData.value.score = parseInt(evaluateData.value.score);
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const selectedExpectTime = val => {
      form.value.acceptContactDtStart = val[0];
      form.value.acceptContactDtEnd = val[1];
    };
    // 主动触发表单校验
    const actionVerify = () => {
      setTimeout(() => {
        serviceOrderform.value.validate(valid => {
          if (valid) {
            return true;
          }
        });
      }, 500);
    };
    const getRegionData = val => {
      let reg = new RegExp("中国.");
      form.value.customerRegionText = val.pidsName.replace(reg, "");
    };
    const formatDate = value => {
      return utils.formatDate(value);
    };
    const hasCompleteAuthority = val => {
      consumerSalesService
        .hasCompleteAuthority({ id: props.id, userId: userInfo.userId })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            isShowFiguredButton.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const cascaderChange = val => {
      let nodesObj = cascader.value.getCheckedNodes(true);
      let lists = [];
      if (nodesObj.length > 0) {
        nodesObj[0].parent.id = nodesObj[0].parent.data.id;
        lists.push(nodesObj[0].pathNodes[0]);
        for (let i = 0; i < nodesObj.length; i++) {
          if (
            !lists.some(val => val.data.id === nodesObj[i].pathNodes[0].data.id)
          ) {
            lists.push(nodesObj[i].pathNodes[0]);
          }
        }
      }
      let resultLists = [];
      function forListas(data, a) {
        data.forEach((item, index) => {
          let obj = {
            id: item.data.id,
            label: item.label,
            value: item.value,
            children: item.children
          };
          if (a.children !== undefined && item.checked) {
            a.children.push(obj);
          }
          if (item.parent === null || (item.parent !== null && item.checked)) {
            a.push(obj);
          }
          if (item.children.length > 0 && a[index] !== undefined) {
            a[index].children = [];
            forListas(item.children, a[index].children);
          }
        });
      }
      forListas(lists, resultLists);
      goodsCategoryData.value = JSON.stringify(resultLists);
      hideOption();
    };
    const getgoodsCategoryData = data => {
      if (data && data.length) {
        let arr = [];
        let subarr = [];
        data.forEach((item, index) => {
          item.children.forEach((list, subindex) => {
            arr.push([item.value]);
            subarr.push(list.value);
          });
        });
        arr.forEach((item, index) => {
          item.push(subarr[index]);
        });
        form.value.goodsCategory = arr;
      }
      hideOption();
    };
    const hasReply = () => {
      consumerSalesService
        .hasReply({ orderId: props.id, userId: userInfo.userId })
        .then(res => {
          if (res.status === 200 && res.data.status) {
            hasReplyButton.value = res.data.data;
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const openFileViewDialog = data => {
      fileUrlLists.value = data;
      fileViewDialogVisible.value = true;
    };
    const useExpression = data => {
      if (getNodeFormKeyDisableAuth(startPageType, "marketDescription")) {
        return false;
      }
      let contentArr = [];
      if (
        form.value.marketDescription !== null &&
        form.value.marketDescription.trim() !== ""
      ) {
        contentArr = [form.value.marketDescription];
      }
      contentArr.push(data);
      form.value.marketDescription = contentArr.join("，");
    };
    const getProcessDescription = value => {
      form.value.processDescription = value;
      finishServe("solve");
    };
    const backTop = val => {
      document.querySelector("#contentBox").scrollTop = 0;
    };
    const openProductionModelDialog = val => {
      productionModelDialogVisible.value = true;
    };
    const sendProductionModelInfo = val => {
      form.value.scCode = val.supplierCode;
      form.value.productModel = val.productModel;
      form.value.productName = val.productName;
      form.value.productQty = 1;
      form.value.prodK3Code = val.prodK3Code;
      form.value.costResponsibilitySys = val.costResponsibilitySys;
      form.value.costResponsibilityUser = val.costResponsibilityUser;
      productList.value = [];
      productList.value.push({
        productName: val.productName,
        productModel: val.productModel,
        prodK3Code: val.prodK3Code,
        productQty: 1,
        supplierCode: val.supplierCode,
        costResponsibilitySys: val.costResponsibilitySys,
        costResponsibilityUser: val.costResponsibilityUser
      });
    };

    // 移除产品
    const removeProduct = index => {
      productList.value.splice(index, 1);
      // 如果删除后列表为空，清空相关字段
      if (productList.value.length === 0) {
        form.value.productModel = "";
        form.value.productName = "";
        form.value.scCode = "";
        form.value.productQty = "";
        form.value.prodK3Code = "";
        form.value.costResponsibilitySys = "";
        form.value.costResponsibilityUser = "";
      } else {
        // 如果还有其他产品，使用第一个产品的信息
        const firstProduct = productList.value[0];
        form.value.productModel = firstProduct.productModel;
        form.value.productName = firstProduct.productName;
        form.value.scCode = firstProduct.supplierCode;
        form.value.productQty = firstProduct.productQty;
        form.value.prodK3Code = firstProduct.prodK3Code;
        form.value.costResponsibilitySys = firstProduct.costResponsibilitySys;
        form.value.costResponsibilityUser = firstProduct.costResponsibilityUser;
      }
    };

    // 初始化产品列表
    const initProductList = () => {
      productList.value = [];
      if (form.value.productModel && form.value.productName) {
        productList.value.push({
          productName: form.value.productName,
          productModel: form.value.productModel,
          prodK3Code: form.value.prodK3Code,
          productQty: form.value.productQty || 1,
          supplierCode: form.value.scCode,
          costResponsibilitySys: form.value.costResponsibilitySys,
          costResponsibilityUser: form.value.costResponsibilityUser
        });
      }
    };
    const sendApplySupportStartPageInfo = val => {
      form.value.submitType = val.submitType;
      form.value.upgradeMsg = val.upgradeMsg;
      finishServe();
    };
    const serviceProviderApplyStartPageInfo = val => {
      form.value.submitType = val.submitType;
      form.value.upgradeMsg = val.upgradeMsg;
      const keyArr = [
        "orgId",
        "orgNo",
        "orgName",
        "orgShortName",
        "belongMarketClassify",
        "belongMarketClassifyName",
        "inWarranty",
        "serviceType",
        "k3Account",
        "k3AccountName"
      ];
      keyArr.forEach(item => {
        // 集团代发起没值，不做替换
        if (val[item] || val[item] === false) {
          form.value[item] = val[item];
        }
      });
      finishServe();
    };

    const clearCDBHandZNMTData = () => {
      form.value.otherCategory = "";
      form.value.productModel = "";
      form.value.productName = "";
      form.value.scCode = "";
      form.value.serialNumber = "";
      orderAttachmentQrCodeList.value = [];
      form.value.inWarranty = "";
      form.value.prodK3Code = "";
      form.value.costResponsibilitySys = "";
      form.value.costResponsibilityUser = "";
      productList.value = []; // 清空产品列表
    };
    const back = () => {
      router.back();
    };
    const hideOption = () => {
      nextTick(() => {
        let hideOptionLists = document.getElementsByClassName("hideOption");
        hideOptionLists.forEach(item => {
          item.parentNode.parentNode.style.display = "none";
        });
      });
    };
    const filterOption = data => {
      for (let i = 0; i <= data.length; i++) {
        if (data[i] && data[i].effective === 0) {
          data[i].disabled = true;
        }
        if (data[i] && data[i].children) {
          filterOption(data[i].children);
        }
      }
    };
    const setCategoryName = data => {
      if (!form.value.serviceOrderNo) {
        if (["ZNMT", "WYBZP"].includes(data)) {
          form.value.categoryName = "卫浴";
          form.value.category = "category_weiyu";
          form.value.brandName = "欧派";
          form.value.brand = "brand_oppein";
        } else if (["CDBH"].includes(data)) {
          form.value.categoryName = "橱柜";
          form.value.category = "category_chugui";
          form.value.brandName = "欧派";
          form.value.brand = "brand_oppein";
        } else if (["ZNJJYZM"].includes(data)) {
          form.value.categoryName = "智能家居与照明";
          form.value.category = "category_zhinengjiaju";
          form.value.brandName = "欧派";
          form.value.brand = "brand_oppein";
        } else {
          form.value.categoryName = "";
          form.value.category = "";
          form.value.brandName = "";
          form.value.brand = "";
        }
      }
      if (["CDBH"].includes(data)) {
        getMiddleChannelList();
      } else {
        form.value.midChannel = "";
        form.value.bigChannel = "";
        middleChannelList.value = [];
        bigChannelList.value = [];
      }
      getServiceTypeList(form.value, "AFTER_SALE");
    };
    const getK3Data = row => {
      form.value.k3Account = row.orgK3Code;
      form.value.k3AccountName = row.orgK3Name;
    };
    const setBelongMarketClassify = data => {
      form.value.belongMarketClassify = data;
      const classifyObj = belongMarketClassifyList.value.find(x => x.value == data)
      form.value.belongMarketClassifyName = classifyObj.label;
    };
    const setFormClassify = data => {
      if (!form.value.serviceOrderNo) {
        consumerSalesService
          .getBelongMarketClassifyByMiddleChannel({
            orgId: form.value.orgId,
            middleChannelCode: data
          })
          .then(res => {
            if (res.data.status) {
              form.value.belongMarketClassify =
                res.data.data.orgBelongMarketClassify;
              form.value.belongMarketClassifyName =
                res.data.data.orgBelongMarketClassifyName;
            }
          });
      }
    };
    rules.value = getFormRules(startPageType);
    return {
      activeNames,
      serviceTicketDialogVisible,
      ratealue,
      baseInfo,
      getData,
      serviceOrderDetail,
      agentOrderReplyList,
      groupOrderReplyList,
      groupToGroupOrderReplyList,
      orderAttachmentList,
      openReplyDialog,
      addApplyDialogVisible,
      transLateStatus,
      route,
      isCDBH,
      startPageType,
      sendInfo,
      creatOrder,
      sendInTags,
      finishServe,
      getTreeDictData,
      ROOT_ASSP_CS_goods_category,
      getEvaluateOrder,
      evaluateData,
      selectedExpectTime,
      orderAttachmentMusicList,
      orderAttachmentImgList,
      orderAttachmentQrCodeList,
      rules,
      form,
      serviceOrderform,
      actionVerify,
      serverType,
      getRegionData,
      formatDate,
      isShowFiguredButton,
      hasCompleteAuthority,
      cascaderChange,
      cascader,
      getgoodsCategoryData,
      hasReply,
      hasReplyButton,
      agentVideoList,
      agentImageList,
      figuredOut,
      hendleEnd,
      handleEndDialog,
      handleEndDialogSubmit,
      loading,
      orderAppendContentList,
      fileUrlLists,
      fileViewDialogVisible,
      openFileViewDialog,
      ROOT_ASSP_CS_common_expression,
      useExpression,
      processDescriptionDialogVisible,
      resolve,
      getProcessDescription,
      backTop,
      validateFormStatus,
      openProductionModelDialog,
      productionModelDialogVisible,
      sendProductionModelInfo,
      clearCDBHandZNMTData,
      applySupportStartPageDialogVisible,
      sendApplySupportStartPageInfo,
      serviceProviderApplyStartPageDialogVisible,
      serviceProviderApplyStartPageInfo,
      back,
      ROOT_ASSP_CS_question_type,
      translateSupplierTransferStatus,
      hideOption,
      filterOption,
      getNodeFormKeyDisableAuth,
      getNodeFormKeyInputShowAuth,
      getNodeFormKeyShowAuth,
      getFormRules,
      setCategoryName,
      userInfo,
      getK3Data,
      bpmSyncStatusMap,
      bpmSettleStatusMap,
      marketSelect,
      marketSearchConfig,
      middleChannelList,
      bigChannelList,
      setFormClassify,
      serviceTypeList,
      productList,
      removeProduct,
      initProductList,
      feeBearingOptions,
      belongMarketClassifyList,
      setBelongMarketClassify,
      getClassifyList
    };
  }
});
</script>

<style lang="scss" scoped>
.inline-form-item {
  display: inline-flex !important;
  align-items: center;
  margin-right: 20px;
}
.inline-form-item .el-form-item__content {
  display: inline-block !important;
  vertical-align: middle;
  margin-left: 10px;
}
#contentBox {
  height: calc(100vh - 200px);
  overflow: scroll;
  background-color: #fff;
}
::v-deep {
  .serviceOrderform {
    .el-collapse {
      border-bottom: none;
    }
    .el-collapse-item__header {
      margin: 0 !important;
      padding: 0 20px;
    }
    .el-collapse-item {
      border: 1px solid rgba(217, 216, 216, 0.615);
      border-bottom: none;
      margin-bottom: 20px;
    }

    .el-range-editor--small.el-input__inner {
      width: 100%;
    }

    .el-form-item__content {
      margin-left: 0 !important;
      display: inline-block;
    }
    .el-form-item__label {
      text-align: right;
      width: 150px;
    }
    .baseInfo .el-form-item__label {
      word-break: break-word;
    }
    .el-loading-mask {
      position: fixed;
    }
    .goodsCategory {
      width: 50%;
      .el-form-item__content {
        width: 65%;
      }
    }
    .expectTime {
      width: 50%;
      .el-form-item__content {
        width: 65%;
      }
    }
    .customerAddress {
      width: 50%;
      .el-form-item__content {
        width: 65%;
      }
    }
    .longItem {
      width: 50%;
      .el-form-item__content {
        width: 65%;
      }
    }
    .productionModel {
      width: 66%;
      .el-form-item__content {
        width: 57%;
        > * {
          display: inline-block;
        }
      }
    }
    .description {
      .el-textarea__inner {
        color: #303133;
        font-weight: 500;
      }
      .el-form-item__content {
        width: 85%;
      }
    }
    .marketDescription,
    .processDescription {
      .el-form-item__content {
        width: 85%;
      }
    }
    .towRowitem .el-form-item__content {
      min-width: 200px;
    }
    .scProcessRecord .el-form-item__content {
      display: block;
      margin-left: 150px !important;
    }
    .changeOrder {
      padding-left: 10px;
      font-size: 14px;
    }
    .region-selector + span {
      display: none;
    }
    .productionModelinput {
      position: relative;
      top: 1px;
      .el-input__inner {
        height: 28px;
        line-height: 28px;
        background-color: #fff;
        color: rgb(96, 98, 102);
      }
    }
    .is-disabled input,
    .el-checkbox__input.is-disabled + span.el-checkbox__label,
    .el-radio__input.is-disabled + span.el-radio__label,
    .is-disabled .el-textarea__inner {
      color: #666 !important;
    }
    input,
    .el-radio__inner,
    .el-input__inner,
    .el-textarea__inner,
    .el-checkbox__inner {
      border-color: #aaaaaa;
    }
    .is-error input,
    .is-error .el-radio__inner,
    .is-error .el-input__inner,
    .is-error .el-textarea__inner,
    .is-error .el-checkbox__inner {
      border-color: #f56c6c !important;
    }
    .el-form-item--small.el-form-item {
      margin-bottom: 0 !important;
    }
  }
}

.content-wrapper {
  padding: 0 20px;
  display: flex;
  flex-wrap: wrap;
  .item {
    width: 25%;
  }
}
.contentSection {
  padding: 0 20px 40px;
  .times {
    margin-left: 20px;
    color: #333;
  }
}
.contet-other {
  padding: 0 20px;
  .towRowitem {
    display: flex;
    width: 100%;
    .item {
      width: 50%;
    }
  }
  .contentWrap {
    width: 100%;
  }
}
.handleSection {
  text-align: center;
}
.topHandleSection {
  text-align: right;
  margin-bottom: 10px;
}
.replyRecord {
  .title {
    color: #657082;
    margin-top: 20px;
    margin-bottom: 5px;
  }
  .hint {
    color: red;
  }
}
.replyHandleSection {
  padding: 30px;
  position: fixed;
  box-sizing: border-box;
  bottom: 0;
  display: flex;
  justify-content: space-between;
  border-top: 1px solid rgba(221, 220, 220, 0.57);
  background-color: #fff;
  .handleSection {
    width: 300px;
  }
  z-index: 999;
}
.question {
  margin-top: 20px;
}
.selected {
  color: red;
}
.selectSection {
  position: relative;
}
.selectText {
  position: relative;
  left: 2em;
}
.selectedRight {
  position: absolute;
  color: var(--primary-color);
  font-size: 16px;
  top: 3px;
}
.serviceOrderform {
  margin-bottom: 150px;
}
.appendContent {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.commonExpression {
  margin: 2px;
  cursor: pointer;
}
.top {
  color: #fff;
  position: fixed;
  bottom: 20%;
  right: 22px;
  margin: auto;
  width: 64px;
  height: 80px;
  background-color: #ef8215;
  opacity: 0.7;
  text-align: center;
  z-index: 999;
  .text {
    display: block;
    margin-top: 15px;
  }
  .el-icon-top {
    font-size: 40px;
  }
}
.baseStyle {
  padding: 0 20px;
}
.tips {
  color: #999;
  font-size: 12px;
  line-height: 1.5;
}
.redTips {
  color: red;
  font-size: 12px;
}
.collapsetitle {
  border-left: 3px solid #f08519;
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
  height: 15px;
}
.marketServerInfo {
  margin-left: 50px;
  font-size: 14px;
  color: #606266;
}
</style>
