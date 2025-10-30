<!-- eslint-disable vue/no-use-v-if-with-v-for -->
<template>
  <div class="page">
    <HeaderBar ref="headerBar" :goBack="goBack">
      <span slot="title">申请改制</span>
    </HeaderBar>
    <div class="page_header">
      <div class="page_header_left" @click="handleScan()">
        <img src="./img/scan.png" class="page_header_left_img" />
        <div class="page_header_left_des">继续添加问题板件</div>
      </div>
      <div class="page_header_right">
        <div class="page_header_right_des" @click="navigateTo()">
          <van-icon name="search" size="12px" /> 若您扫不了板件码，点这里
        </div>
      </div>
    </div>
    <div class="page_content">
      <el-collapse
        v-model="activeNames"
        v-for="(form, index) in mainInfoForm.formData"
        :key="index"
        v-if="mainInfoForm.formData.length > 0"
      >
        <el-collapse-item
          :title="form.dyfo_gaiz_apply_ba.production_order_contract_no"
          name="1"
        >
          <el-row>
            <el-col :span="24">
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>申请人姓名
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-input v-model="form.dyfo_gaiz_apply_ba.applicant_name">
                  </el-input>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.applicant_name"
                  >
                    请输入申请人姓名
                  </div>
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>申请人电话
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-input
                    v-model="form.dyfo_gaiz_apply_ba.applicant_phone"
                    maxlength="11"
                    show-word-limit
                  >
                  </el-input>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.applicant_phone"
                  >
                    请输入申请人电话
                  </div>
                  <div
                    class="validator"
                    v-if="
                      checkInput(
                        form.dyfo_gaiz_apply_ba.applicant_phone,
                        'phone'
                      )
                    "
                  >
                    只能输入电话号码
                  </div>
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell page_content_cell_noborder">
                <div class="page_content_cell_left">
                  您所在经销商对应改制点信息如下
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell">
                <div style="padding-right: 15px;">
                  联系人:
                  {{ form.dyfo_gaiz_apply_ba.gaiz_addr_contact }}
                  &nbsp;&nbsp;联系方式:
                  {{ form.dyfo_gaiz_apply_ba.gaiz_addr_phone }}<br />
                  地址: {{ form.dyfo_gaiz_apply_ba.gaiz_addr_info }}
                </div>
                <div style="justify-content: end;">
                  <el-button
                    size="mini"
                    class="page_content_cell_btn"
                    @click="copy(form.dyfo_gaiz_apply_ba)"
                    >复制</el-button
                  >
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>改制点名称
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-select
                    v-model="form.dyfo_gaiz_apply_ba.gaiz_addr"
                    @change="val => changeGzAddr(val, form)"
                  >
                    <el-option
                      :label="g.Name"
                      :value="g.Name"
                      :key="g.Name"
                      v-for="g in getGzAddrList(form.dyfo_gaiz_apply_ba.org_id)"
                    ></el-option>
                  </el-select>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.gaiz_addr"
                  >
                    请选择改制点名称
                  </div>
                </div>
              </div>
              <div style="padding: 8px 0 0 13px;" v-if="showCheckColor(form)">
                <el-button
                  size="mini"
                  class="page_content_cell_btn"
                  @click="validateDesign(true)"
                  >检查花色</el-button
                >
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>期望订单时效
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-select
                    v-model="form.dyfo_gaiz_apply_ba.expect_order_timeliness"
                    @change="val => changeTimeliness(val, form)"
                    clearable
                  >
                    <el-option label="当日达" value="当日达"></el-option>
                    <el-option label="次日达" value="次日达"></el-option>
                    <el-option label="二日达" value="二日达"></el-option>
                  </el-select>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.expect_order_timeliness"
                  >
                    请选择期望订单时效
                  </div>
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>期望发货方式
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-select
                    v-model="form.dyfo_gaiz_apply_ba.expect_shipping_way"
                    @change="val => changeShippingWay(val, form)"
                    clearable
                  >
                    <el-option
                      v-for="i in shippingWays(form)"
                      :key="i"
                      :label="i"
                      :value="i"
                    ></el-option>
                  </el-select>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.expect_shipping_way"
                  >
                    请选择期望发货方式
                  </div>
                </div>
              </div>
            </el-col>
            <el-col
              :span="24"
              v-if="form.dyfo_gaiz_apply_ba.expect_shipping_way == '快递'"
            >
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>收货人
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-input
                    v-model="form.dyfo_gaiz_apply_ba.receiver_and_phone"
                    maxlength="50"
                    show-word-limit
                    type="textarea"
                    autosize
                  >
                  </el-input>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.receiver_and_phone"
                  >
                    请输入收货人
                  </div>
                </div>
              </div>
            </el-col>
            <el-col
              :span="24"
              v-if="form.dyfo_gaiz_apply_ba.expect_shipping_way == '快递'"
            >
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>收货手机号
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-input
                    v-model="form.dyfo_gaiz_apply_ba.receiver_phone"
                    maxlength="11"
                    show-word-limit
                    type="textarea"
                    autosize
                  >
                  </el-input>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.receiver_phone"
                  >
                    请输入收货手机号
                  </div>
                  <div
                    class="validator"
                    v-if="
                      checkInput(
                        form.dyfo_gaiz_apply_ba.receiver_phone,
                        'phone'
                      )
                    "
                  >
                    只能输入手机号码
                  </div>
                </div>
              </div>
            </el-col>
            <el-col
              :span="24"
              v-if="form.dyfo_gaiz_apply_ba.expect_shipping_way == '快递'"
            >
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>收货地址
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <op-region-select
                    v-model="form.dyfo_gaiz_apply_ba.regionCode"
                    clearable
                  />
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.regionCode"
                  >
                    请选择收货地址
                  </div>
                </div>
              </div>
            </el-col>
            <el-col
              :span="24"
              v-if="form.dyfo_gaiz_apply_ba.expect_shipping_way == '快递'"
            >
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  <span style="color: red">* </span>收货详细地址
                </div>
                <div class="page_content_cell_right" style="width:190px;">
                  <el-input
                    v-model="form.dyfo_gaiz_apply_ba.receiver_addr"
                    maxlength="100"
                    show-word-limit
                    type="textarea"
                    autosize
                  >
                  </el-input>
                  <div
                    class="validator"
                    v-if="!form.dyfo_gaiz_apply_ba.receiver_addr"
                  >
                    请输入收货详细地址
                  </div>
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell">
                <div class="page_content_cell_left">
                  按单上传-改制附件
                  <span style="font-size: 11px; padding-left: 8px"
                    >附件限30个以内，每个100M以内</span
                  >
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <div class="page_content_cell page_content_cell_noborder">
                <div class="page_content_cell_right">
                  <file-upload
                    :maxSize="100"
                    :maxLength="30"
                    v-model="form.dyfo_gaiz_apply_ba.andan_gzfujian"
                  ></file-upload>
                </div>
              </div>
            </el-col>
            <el-col :span="24">
              <el-row
                v-for="(sub, idx) in form.dyfo_gaiz_apply_ba
                  .sub_dyfo_gaiz_apply_item"
                :key="idx"
              >
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left_title">
                      <i
                        class="el-icon-s-order page_content_cell_left_title-icon"
                      ></i>
                      <span>问题板件{{ idx + 1 }}</span>
                    </div>
                    <div class="page_content_cell_right_title">
                      <el-button
                        size="mini"
                        type="danger"
                        @click="deleteBoard(index, idx)"
                        >删除</el-button
                      >
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">板件UPI</div>
                    <div class="page_content_cell_right">
                      {{ sub.board_UPI }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">基地</div>
                    <div class="page_content_cell_right">
                      {{ sub.base }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">一级品类</div>
                    <div class="page_content_cell_right">
                      {{ sub.fir_category_name }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">二级品类</div>
                    <div class="page_content_cell_right">
                      {{ sub.sec_category_name }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">部件名称</div>
                    <div class="page_content_cell_right">
                      {{ sub.part_name }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      材料/五金名称(材质)
                    </div>
                    <div class="page_content_cell_right">
                      {{ sub.description2 }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      开料尺寸(长宽厚mm毫米)
                    </div>
                    <div class="page_content_cell_right">
                      {{ `${sub.fLength} * ${sub.fWidth} * ${sub.fThickness}` }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      成型尺寸(长宽厚mm毫米)
                    </div>
                    <div class="page_content_cell_right">
                      {{ sub.size }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">封边</div>
                    <div class="page_content_cell_right">
                      {{ sub.edge_banding }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell page_content_cell_noborder">
                    <div class="page_content_cell_left">
                      按板上传-改制附件
                      <span style="font-size: 11px; padding-left: 8px"
                        >附件限10个以内，每个100M以内</span
                      >
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell page_content_cell_noborder">
                    <div class="page_content_cell_right">
                      <file-upload
                        :maxSize="100"
                        :maxLength="10"
                        v-model="sub.gaiz_attach"
                      ></file-upload>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_tips">
                      ①拍照或视频说明板件问题；<br />
                      ②告诉师傅裁板需求。
                    </div>
                    <div style="justify-content: end">
                      <el-button
                        size="mini"
                        class="page_content_cell_btn"
                        @click="toViewFiles('qx')"
                        >查看照片示例</el-button
                      >
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red" v-if="!sub.voice_desc">* </span
                      >改制需求描述
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        type="textarea"
                        :rows="5"
                        placeholder="请输入内容"
                        maxlength="500"
                        show-word-limit
                        v-model="sub.gaiz_desc"
                      >
                      </el-input>
                      <div
                        class="validator"
                        v-if="!sub.gaiz_desc && !sub.voice_desc"
                      >
                        请输入问题反馈描述
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell page_content_cell_noborder">
                    <div class="page_content_cell_left" style="width: 100%;">
                      <voice-record v-model="sub.voice_desc"></voice-record>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left" style="width:100px;">
                      <span style="color: red">* </span
                      >改制方式（只支持裁板，不支持开孔）
                    </div>
                    <div class="page_content_cell_right" style="width:200px;">
                      <el-radio-group
                        v-model="sub.gaiz_method"
                        @input="changeGaizMethod(sub, index, idx)"
                      >
                        <el-radio
                          label="直接开料，在新板上改制"
                          style="margin: 10px 0;"
                          >直接开料，在新板上改制</el-radio
                        >
                        <el-radio label="用问题板改制，送回改制点"
                          >用问题板改制，送回改制点</el-radio
                        >
                      </el-radio-group>
                      <div class="validator" v-if="!sub.gaiz_method">
                        请选择改制方式
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col
                  :span="24"
                  v-show="sub.gaiz_method == '直接开料，在新板上改制'"
                >
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>新板生产
                    </div>
                    <div class="page_content_cell_right">
                      <el-radio-group
                        v-model="sub.new_size"
                        @input="changeNewSize(sub)"
                      >
                        <el-radio label="按新尺寸生产">按新尺寸生产</el-radio>
                        <el-radio label="按原板生产">按原板生产</el-radio>
                      </el-radio-group>
                      <div class="validator" v-if="!sub.gaiz_method">
                        请选择新板生产
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col
                  :span="24"
                  v-show="sub.gaiz_method == '用问题板改制，送回改制点'"
                >
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">问题板送回</div>
                    <div class="page_content_cell_right">
                      <el-radio-group
                        v-model="sub.return_method"
                        @input="changeCopyData(index, idx, 'return_method')"
                      >
                        <el-radio label="自行送回">自行送回</el-radio>
                        <el-radio label="快递送回">快递送回</el-radio>
                        <el-radio label="其他">其他</el-radio>
                      </el-radio-group>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-show="sub.return_method == '快递送回'">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      送回快递单号拍照/截图
                    </div>
                    <div v-if="idx == 0">
                      <file-upload
                        :maxSize="30"
                        v-model="sub.return_track_photo"
                        :keyIndex="`${index}-${idx}`"
                        @input="
                          changeCopyData(index, idx, 'return_track_photo')
                        "
                      ></file-upload>
                    </div>
                    <div v-else>
                      <file-upload
                        v-if="
                          sub.return_track_photo &&
                            sub.return_track_photo != '[]'
                        "
                        :maxSize="30"
                        v-model="sub.return_track_photo"
                        :keyIndex="`${index}-${idx}`"
                      ></file-upload>
                      <file-upload
                        v-else
                        v-model="sub.return_track_photo"
                      ></file-upload>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="sub.return_method == '快递送回'">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      送回快递单号
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        v-model="sub.return_track_no"
                        maxlength="50"
                        show-word-limit
                        @change="changeCopyData(index, idx, 'return_track_no')"
                      ></el-input>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="sub.return_method == '快递送回'">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      快递寄出人
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        v-model="sub.sender"
                        maxlength="20"
                        show-word-limit
                        @change="changeCopyData(index, idx, 'sender')"
                      ></el-input>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="sub.return_method == '快递送回'">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      寄出人联系电话
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        v-model="sub.sender_phone"
                        maxlength="11"
                        show-word-limit
                        @change="changeCopyData(index, idx, 'sender_phone')"
                      ></el-input>
                      <div
                        class="validator"
                        v-if="checkInput(sub.sender_phone, 'phone')"
                      >
                        只能输入电话号码
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col
                  :span="24"
                  v-if="sub.gaiz_method == '用问题板改制，送回改制点'"
                >
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      送回备注
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        v-model="sub.return_notes"
                        maxlength="50"
                        show-word-limit
                        @change="changeCopyData(index, idx, 'return_notes')"
                      ></el-input>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>新板·长(mm毫米)
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        v-model="sub.new_board_length"
                        maxlength="10"
                        show-word-limit
                        :disabled="sub.new_size == '按原板生产'"
                      ></el-input>
                      <div class="validator" v-if="!sub.new_board_length">
                        请输入新板·长(mm毫米)
                      </div>
                      <div
                        class="validator"
                        v-if="checkInput(sub.new_board_length)"
                      >
                        只能输入正数,最多保留一位小数
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>新板·宽(mm毫米)
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        v-model="sub.new_board_width"
                        maxlength="10"
                        show-word-limit
                        :disabled="sub.new_size == '按原板生产'"
                      ></el-input>
                      <div class="validator" v-if="!sub.new_board_width">
                        请输入新板·宽(mm毫米)
                      </div>
                      <div
                        class="validator"
                        v-if="checkInput(sub.new_board_width)"
                      >
                        只能输入正数,最多保留一位小数
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>新板·厚(mm毫米)
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <!-- <el-select
                        v-model="sub.new_board_height"
                        clearable
                        disabled
                      >
                        <el-option
                          v-for="item in heightOptions"
                          :key="item"
                          :label="item"
                          :value="item"
                        ></el-option>
                      </el-select>
                      <div class="validator" v-if="!sub.new_board_height">
                        请选择新板·厚(mm毫米)
                      </div> -->
                      <el-input
                        v-model="sub.new_board_height"
                        disabled
                      ></el-input>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>板件数量
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        v-model="sub.board_amount"
                        maxlength="10"
                        :disabled="sub.new_size == '按原板生产'"
                        show-word-limit
                      ></el-input>
                      <div class="validator" v-if="!sub.board_amount">
                        请输入板件数量
                      </div>
                      <div
                        class="validator"
                        v-if="checkInput(sub.board_amount, 'number')"
                      >
                        只能输入正整数
                      </div>
                    </div>
                  </div>
                </el-col>
              </el-row>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
    </div>
    <div class="page_content_cell_tips" style="padding: 13px 22px;">
      知悉:<br />
      ①您当前填写的是【申请改制】，您所在经销商审核通过后，将由集团特设改制点生产发货;<br />
      ②产生费用将由您所在经销商K3账户承担，以账单为准;<br />
      ③您可在【安装反馈记录】- 申请快速改制 中查看进度。
    </div>
    <div class="page_footer">
      <van-button
        type="primary"
        color="#f08519"
        size="normal"
        plain
        class="page_footer_btn"
        @click="goBack()"
        >取消</van-button
      >
      <van-button
        type="primary"
        size="normal"
        plain
        color="#f08519"
        class="page_footer_btn"
        @click="onSaveDraft()"
        >存草稿</van-button
      >
      <van-button
        type="primary"
        size="normal"
        color="#f08519"
        class="page_footer_btn"
        @click="onSubmit()"
        >提交</van-button
      >
    </div>
  </div>
</template>

<script>
import Vue from "vue";
import {
  defineComponent,
  onMounted,
  computed,
  ref,
  getCurrentInstance
} from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import fileUpload from "./components/fileUpload.vue";
import voiceRecord from "./components/voiceRecord.vue";
import useUserInfo from "@/hooks/useUserInfo";
import { useDic } from "./composables/useDic";
import { useWebFormQuery } from "@/composables/useWebFormQuery";
import { useMscsOrderTool } from "@/composables/useMscsOrderTool";
import { mainInfo, subForm, grandForm } from "./constract/gaizDraftFormat.js";
import qualityFeedbackApi from "@/api/qualityFeedback";
import { usePartScan } from "@/composables/usePartScan";
import { OpRegionSelect } from "@oppein/oppein-component";

import { ImagePreview } from "vant";
import dayjs from "dayjs";
import popupOrder from "./components/popupOrder.vue";
import { Toast, Notify, Dialog } from "vant";
import { Clipboard } from "@/helper/clipboard.js";
import uc from "@/api/uc";
Vue.use(OpRegionSelect, { mode: "mobile" });
export default defineComponent({
  components: {
    popupOrder,
    fileUpload,
    voiceRecord
  },
  setup(props, { emit }) {
    const { openOrderTool, isWujin, checkCategory } = useMscsOrderTool();

    const { getPartCodeByScan } = usePartScan(false);

    const vm = getCurrentInstance();

    const router = useRouter();
    const route = useRoute();

    const flowQueryOb = ref({});
    const gaizAddrMsg = ref(null);
    const province = ref("");
    const cityName = ref("");
    const gaizDetail = ref({});
    const gaizAllMap = ref(new Map());
    let activeNames = ref(["1"]);
    let mtdsDicList = ref({});
    let draftId = ref("");
    const heightOptions = ref([
      "3",
      "5",
      "9",
      "12",
      "15",
      "16",
      "18",
      "18.5",
      "25",
      "36"
    ]);
    let mainInfoForm = ref(JSON.parse(JSON.stringify(mainInfo)));
    const orderSelfOrgNo = ref("");
    let { getDicData, getMtdsDicData } = useDic();

    const { isOppein, currentUserInfo, orgNo, userName } = useUserInfo();
    const { getFlowQuery, removeFlowQuery, setFlowQuery } = useWebFormQuery();
    // 当前页面query是含有type=scan的时候，调用扫码
    async function handleScan(isMounted = false) {
      if (!isMounted) await onSaveDraft(true);
      const itemCode = await getPartCodeByScan();
      const result = await openOrderTool(itemCode);
      setInfoData(result);
    }
    async function navigateTo() {
      removeFlowQuery();
      await onSaveDraft(true);
      const result = await openOrderTool();
      setInfoData(result);
    }
    async function getQuickRepairPoint(submain) {
      let category = submain.category;
      const cateDic = {
        category_chugui: "10",
        category_yigui: "20",
        category_mumen: "30",
        category_weiyu: "40"
      };
      let isTestMarket = ["S000044", "s000044"].includes(orgNo.value);
      console.log(province, cityName, submain, "--------------------------");
      if (!province.value) {
        await getRegoin(submain.org_id);
      }
      const res = await qualityFeedbackApi.getQuickRepairPoint({
        // province: province.value,
        // city: cityName.value,
        province: isTestMarket ? "陕西省" : province.value,
        city: isTestMarket ? "西安市" : cityName.value,
        buCode: isTestMarket ? "10" : cateDic[category]
      });
      if (res.data && res.data.length) {
        if (res.data.length == 1) {
          setQuickRepairPoint(submain, res.data[0]);
        }
        const subGaizDetail = {};
        res.data.forEach(item => {
          if (
            (item.Name.indexOf("西安") > -1 ||
              item.Name.indexOf("昆明") > -1) &&
            item.Details
          ) {
            gaizDetail.value[`${category}_${item.Name}`] = item.Details;
            subGaizDetail[`${category}_${item.Name}`] = item.Details;
          }
        });
        submain.gaiz_detail = JSON.stringify(subGaizDetail);
        gaizAllMap.value.set(submain.org_id, res.data);
        return true;
      }
      console.log("改制点信息", res);
      let departmentNo = (departmentNo =
        currentUserInfo.attributes && currentUserInfo.attributes.departmentNo
          ? currentUserInfo.attributes.departmentNo
          : "");

      Dialog.confirm({
        title: "系统提示",
        message: `操作失败！您所在经销商${departmentNo}暂不支持申请快速改制。请您通过【申请遗留】申请工厂重新发货。`,
        showCancelButton: false,
        confirmButtonText: "我知道了"
      });
      return false;
    }
    function changeGzAddr(val, form) {
      const submain = form.dyfo_gaiz_apply_ba;
      const list = gaizAllMap.value.get(submain.org_id);
      if (list) {
        const peek = list.find(item => item.Name === val);
        setQuickRepairPoint(submain, peek);
      }
    }
    function setQuickRepairPoint(submain, gaizAddr) {
      submain.gaiz_addr = gaizAddr.Name;
      submain.gz_belong_basic = gaizAddr.SiteName;
      submain.gaiz_addr_contact = gaizAddr.Receiver;
      submain.gaiz_addr_phone = gaizAddr.ReceiverTel;
      submain.gaiz_addr_info = gaizAddr.ReceiveAddress;
    }
    function getGzAddrList(org_id) {
      let list = gaizAllMap.value.get(org_id);
      return list || [];
    }
    function setInfoData(result) {
      // 获得选择后的板件信息
      const { type, data, status } = result;
      if (type !== "submit") return;
      let newData = [];
      const huaSeError = [];
      let wujinFlag = false;
      data.forEach(item => {
        if (isWujin(item)) {
          wujinFlag = true;
        } else if (checkCategory(item)) {
          newData.push(item);
        } else {
          huaSeError.push(
            `${item.partName}${item.itemCode} 二级品类 “${item.productTypeName}”;`
          );
        }
      });
      if (wujinFlag) Toast("不可添加五金件", { duration: 3000 });
      if (huaSeError.length) {
        Toast(
          `您对应的改制点不支持：\n${huaSeError.join(
            "\n"
          )}\n请您通过【申请遗留】下单~`,
          {
            duration: 1200 * huaSeError.length
          }
        );
      }
      if (!newData.length) return;
      flowQueryOb.value = {
        // TODO 模拟合同自编号数据
        orderSelfNum: newData[0].productionOrderContractNo,
        data: newData.map(item => {
          // if (!item.defectAttach) {
          //   item.defectAttach = [];
          // }
          // item.defectAttach.forEach(i => {
          //   i.fullPath = i.url;
          //   i.filename = i.name;
          // });
          // item.defectAttach = JSON.stringify(item.defectAttach);
          item.defectAttach = JSON.stringify([]);
          if (item.length && item.width && item.thickness) {
            item.size = `${item.length} * ${item.width} * ${item.thickness}`;
          }
          return item;
        }),
        userInfo: currentUserInfo
      };
      console.log("3D制造数据", newData);
      getFlowQueryInfo();
    }
    function loading() {
      return Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
    }
    // 获取板件详情
    async function getBoardInfo(sub) {
      if (!sub.board_UPI) return;
      const isLoading = loading();
      try {
        const res = await qualityFeedbackApi
          .getPartDataByCode({
            itemCode: sub.board_UPI,
            // itemCode: "25101421248450",
            orderSelfNum: "",
            lineNo: "",
            type: "1"
          })
          .finally(() => isLoading.clear());
        if (res.status) {
          let isDoor = false;
          if (res.data.productionOrderCOList.length) {
            const productionOrderInfo = res.data.productionOrderCOList[0];
            sub.fir_category_name = productionOrderInfo.categoryName;
            sub.fir_category_code = productionOrderInfo.category;
            // sub.brand = productionOrderInfo.brand;
            if (res.data.productionOrderCOList[0].extendFields)
              isDoor =
                res.data.productionOrderCOList[0].extendFields.indexOf(
                  "全包"
                ) != -1;
          }
          sub.base = res.data.mscsPartscanInfo.site;
          mainInfoForm.value.formData.forEach(form => {
            if (
              form.dyfo_gaiz_apply_ba.production_order_contract_no ==
              res.data.orderSelfNum
            ) {
              form.dyfo_gaiz_apply_ba.originalCreator =
                res.data.originalCreator;
              form.dyfo_gaiz_apply_ba.originalCreatorId =
                res.data.originalCreatorId;
            }
          });
          if (isDoor && currentUserInfo.loginUserCategory == "IDENTITY_PROXY") {
            Dialog.confirm({
              title: "系统提示",
              messageAlign: "left",
              message:
                "当前登录账号非欧派体系账号，且当前订单为“柜门全包”模式，不可下改制;<br>①请联系所属经销商下单<br>②请点击“申请遗留”可下遗留单，经所属经销商同意后，工厂重新发货",
              cancelButtonText: "申请遗留",
              confirmButtonText: "我知道了"
            })
              .then(() => {})
              .catch(() => {
                router.push({
                  name: "qualityFeedbackMyStart",
                  query: {
                    pageType: "SPECIAL_APPLY",
                    type: "scan"
                  }
                });
              });
            return "door";
          }
        }
      } catch (res) {
        isLoading.clear();
        throw new Error(res.message);
      }
    }

    function deleteBoard(index, idx) {
      const subList =
        mainInfoForm.value.formData[index].dyfo_gaiz_apply_ba
          .sub_dyfo_gaiz_apply_item;
      subList.splice(idx, 1);
      if (subList.length == 0) {
        mainInfoForm.value.formData.splice(index, 1);
      }
    }
    function goBack() {
      // 重置表单
      mainInfoForm.value = JSON.parse(JSON.stringify(mainInfo));
      router.go(-1);
    }
    async function getDraftDetail() {
      const params = {
        id: route.query.draftId
      };
      const isLoading = loading();
      const res = await qualityFeedbackApi
        .getDraftDetail(params)
        .finally(() => isLoading.clear());
      if (res.status) {
        draftId.value = res.data.id;
        mainInfoForm.value = JSON.parse(res.data.content);
        if (mainInfoForm.value.formData && mainInfoForm.value.formData.length) {
          let gzDetails = {};
          mainInfoForm.value.formData.forEach(i => {
            i.dyfo_gaiz_apply_ba.start_time = dayjs(new Date()).format("YYYY-MM-DD HH:mm:ss");
            if (i.dyfo_gaiz_apply_ba.gaiz_detail) {
              gzDetails = {
                ...gzDetails,
                ...JSON.parse(i.dyfo_gaiz_apply_ba.gaiz_detail)
              };
            }
          });
          gaizDetail.value = gzDetails;
          orderSelfOrgNo.value =
            mainInfoForm.value.formData[0].dyfo_gaiz_apply_ba.org_no;
          if (!gaizAddrMsg.value) await gaizAddrConf();
        }
      }
    }
    async function onSaveDraft(noTips = false) {
      if (mainInfoForm.value.formData.length == 0) {
        if (!noTips) Toast("请添加问题板件");
        return;
      }
      const params = {
        id: draftId.value,
        content: await setFormContent(),
        draftType: "GAIZ"
      };
      const isLoading = loading();
      const res = await qualityFeedbackApi[
        draftId.value == ""
          ? "specialApplyDraftCreate"
          : "specialApplyDraftModify"
      ](params).finally(() => isLoading.clear());
      if (res.status) {
        draftId.value = res.data.id;
        mainInfoForm.value = JSON.parse(res.data.content);
        if (!noTips) Toast.success("保存草稿成功");
      }
    }

    async function onSubmit() {
      if (mainInfoForm.value.formData.length == 0) {
        Toast("请添加问题板件");
        return;
      }
      let matches = document.querySelectorAll(".validator");
      if (matches.length > 0) {
        Notify({
          type: "danger",
          message: "请填写必填项"
        });
        return;
      }
      if (validateNeedUpload()) {
        Toast(
          "附件必填！①若您想按单上传附件则把所有板块的附件上传在“按单上传-改制附件”字段；②若您想按板上传附件则每块板都必须上传附件。",
          { duration: 6000 }
        );
        return;
      }
      if (!(await validateDesign())) {
        return;
      }
      const content = await setFormContent(1);
      if (!content) {
        Toast("未配置改制点处理人信息，请联系管理员", { duration: 3000 });
        return;
      }
      const isCheckOrderInitiateCondition = await checkOrderInitiateCondition();
      if (!isCheckOrderInitiateCondition) {
        let departmentNo = (departmentNo =
          currentUserInfo.attributes && currentUserInfo.attributes.departmentNo
            ? currentUserInfo.attributes.departmentNo
            : "");
        Dialog.confirm({
          title: "系统提示",
          message: `操作失败！您所在经销商${departmentNo}无下单权限，请联系商场管理员。`,
          showCancelButton: false,
          confirmButtonText: "我知道了"
        });
        return;
      }
      const params = {
        content,
        draftType: "GAIZ"
      };
      if (draftId.value) params.id = draftId.value;
      const isLoading = loading();

      const res = await qualityFeedbackApi
        .specialApplyDraftSubmit(params)
        .finally(() => isLoading.clear());
      if (res.status) {
        goBack();
        Toast.success("提交成功");
      }
    }
    async function checkOrderInitiateCondition() {
      const params = [];
      for (const form of mainInfoForm.value.formData) {
        const submain = form.dyfo_gaiz_apply_ba;
        params.push({
          productionOrderContractNo: submain.production_order_contract_no,
          belongMarketClassifyCode: submain.belong_market_classify_code
        });
      }
      const isLoading = loading();
      const res = await qualityFeedbackApi
        .checkOrderInitiateCondition(params)
        .finally(() => isLoading.clear());
      return res.data;
    }
    function validateDesign(isHandle = false) {
      return new Promise(resolve => {
        // 校验改制点支持的板件
        let huaSeError = ["您对应的改制点不支持："];
        let hasUnsupportedBoard = false;
        for (const form of mainInfoForm.value.formData) {
          const submain = form.dyfo_gaiz_apply_ba;
          const gaizDetailItem =
            gaizDetail.value[`${submain.category}_${submain.gaiz_addr}`];
          if (gaizDetailItem) {
            submain.sub_dyfo_gaiz_apply_item.forEach(item => {
              if (
                !gaizDetailItem.some(gaizItem => {
                  return item.description1 === gaizItem.Code;
                })
              ) {
                huaSeError.push(
                  `${item.part_name}${item.board_UPI}"${item.description2}";`
                );
                hasUnsupportedBoard = true;
              }
            });
          }
        }
        // TODO临时注释
        resolve(true);
        // if (hasUnsupportedBoard) {
        //   huaSeError.push(
        //     "1.请您通过【申请遗留】下单;可点击按钮删除以上板件;<br>2.若您所在地区对应多个改制点,可切换改制点。"
        //   );
        //   Dialog.confirm({
        //     title: "系统提示",
        //     message: huaSeError.join("<br>"),
        //     cancelButtonText: "我知道了",
        //     confirmButtonText: "删除以上板件"
        //   })
        //     .then(() => {
        //       for (const form of mainInfoForm.value.formData) {
        //         const submain = form.dyfo_gaiz_apply_ba;
        //         const gaizDetailItem =
        //           gaizDetail.value[`${submain.category}_${submain.gaiz_addr}`];
        //         if (gaizDetailItem) {
        //           submain.sub_dyfo_gaiz_apply_item = submain.sub_dyfo_gaiz_apply_item.filter(
        //             item => {
        //               return gaizDetailItem.some(gaizItem => {
        //                 return item.description1 === gaizItem.Code;
        //               });
        //             }
        //           );
        //         }
        //       }
        //       Toast("删除板件成功", { duration: 3000 });
        //       resolve(false);
        //     })
        //     .catch(() => {
        //       resolve(false);
        //     });
        // } else {
        //   if (isHandle) {
        //     Toast("检查通过", { duration: 3000 });
        //   }
        //   resolve(true);
        // }
      });
    }
    function showCheckColor(form) {
      return (
        form.dyfo_gaiz_apply_ba.gaiz_addr &&
        (form.dyfo_gaiz_apply_ba.gaiz_addr.indexOf("西安") > -1 ||
          form.dyfo_gaiz_apply_ba.gaiz_addr.indexOf("昆明") > -1)
      );
    }
    function validateNeedUpload() {
      let needUpload = false;
      for (const item of mainInfoForm.value.formData) {
        if (
          isEmptyOrEmptyArray(item.dyfo_gaiz_apply_ba.andan_gzfujian) &&
          item.dyfo_gaiz_apply_ba.sub_dyfo_gaiz_apply_item.some(i => {
            return isEmptyOrEmptyArray(i.gaiz_attach);
          })
        ) {
          needUpload = true;
        }
      }
      return needUpload;
    }
    function isEmptyOrEmptyArray(field) {
      return (
        field === null || field === undefined || field === "" || field === "[]"
      );
    }
    async function gaizAddrConf() {
      const params = {
        orgNo: orderSelfOrgNo.value,
        status: "EFFECTIVE"
      };
      const res = await qualityFeedbackApi.gaizAddrConf(params);
      if (res.data && res.data.records && res.data.records.length) {
        gaizAddrMsg.value = res.data.records[0];
      }
    }
    async function getApproveUser(baseName, categoryCode) {
      if (!baseName) return [];
      const isLoading = loading();
      let base = baseName.substring(0, 2) + "基地";
      console.log("基地", base);
      const res = await qualityFeedbackApi
        .getApproveUser({
          status: "EFFECTIVE",
          flowNodeId: "Activity_gaiz",
          categoryCode: base == "西安基地" ? "" : categoryCode,
          base
        })
        .finally(() => isLoading.clear());
      console.log(res.data);
      return res.status ? res.data : [];
    }
    async function getProductOrder(submain, orderSelfNum) {
      const isLoading = loading();
      const res = await qualityFeedbackApi
        .getProductOrder(orderSelfNum)
        .finally(() => isLoading.clear());
      if (res.status && res.data.length > 0) {
        await setSubMainInfo(submain, res.data[0]);
      }
    }
    async function setSubMainInfo(submain, data) {
      orderSelfOrgNo.value = data.orgNo;
      if (!gaizAddrMsg.value) await gaizAddrConf();
      submain.production_order_contract_no = flowQueryOb.value.orderSelfNum;
      submain.title = `【申请改制】-${flowQueryOb.value.orderSelfNum}`;
      submain.space_product = data.spaceProduct;
      submain.org_name = data.orgName;
      submain.org_no = data.orgNo;
      submain.org_id = data.orgId;
      submain.shop_name = data.shopName;
      submain.shop_no = data.shopNo;
      submain.designer = data.designer;
      submain.designer_phone = data.designerTel;
      submain.category = data.category;
      submain.category_name = getTypeName(data.category, "categoryList");
      submain.customer_name = data.customerName;
      submain.customer_phone = data.customerTel;
      submain.customer_addr = data.customerRegionName + data.customerAddress;
      submain.distributor_province = province.value;
      submain.distributor_city = cityName.value;
      submain.start_time = dayjs(new Date()).format("YYYY-MM-DD HH:mm:ss");
      submain.applicant_phone =
        currentUserInfo.loginUserCategory == "IDENTITY_PROXY"
          ? currentUserInfo.mobile.slice(2)
          : currentUserInfo.mobile;
      submain.applicant_name =
        currentUserInfo.loginUserCategory == "IDENTITY_PROXY"
          ? ""
          : userName.value;
      submain.service_order_id = data.serviceOrderId;
      submain.service_order_no = data.serviceOrderNo;
      submain.service_no = data.serviceNo;
      submain.service_id = data.serviceId;
      submain.relation_id = data.id;

      let res = await qualityFeedbackApi.getPhysicalShopChannelByFictitiousShopId(
        {
          fictitiousShopId: data.shopId,
          shopBrand: data.brand,
          shopCategory: data.category
        }
      );
      if (res.status) {
        submain.belong_market_classify_code = res.data.shopBelongMarketClassify;
        submain.belong_market_classify_name =
          res.data.shopBelongMarketClassifyName;
      }
    }
    async function setFormContent(type) {
      let content = JSON.parse(JSON.stringify(mainInfoForm.value));
      const attrList = [
        {
          name: "accept_names",
          userId: "accept_assignee",
          label: "改制点师傅接单"
        },
        {
          name: "pack_names",
          userId: "pack_assignee",
          label: "改制点师傅包装"
        },
        {
          name: "ship_names",
          userId: "ship_assignee",
          label: "改制点师傅发货"
        },
        {
          name: "proc_finally_names",
          userId: "proc_finally_assignee",
          label: "节点兜底人"
        }
      ];
      let userFlag = true;
      for (const item of content.formData) {
        if (
          item.dyfo_gaiz_apply_ba &&
          item.dyfo_gaiz_apply_ba.sub_dyfo_gaiz_apply_item
        ) {
          item.dyfo_gaiz_apply_ba.sub_dyfo_gaiz_apply_item.forEach(sub => {
            if (!sub.new_board_length) sub.new_board_length = null;
            if (!sub.new_board_width) sub.new_board_width = null;
            if (!sub.new_board_height) sub.new_board_height = null;
          });
        }
        if (item.dyfo_gaiz_apply_ba && userFlag) {
          const userList = await getApproveUser(
            item.dyfo_gaiz_apply_ba.gaiz_addr,
            item.dyfo_gaiz_apply_ba.category
          );
          if (userList.length) {
            attrList.some(attr => {
              if (
                !userList.some(user => {
                  if (user.flowNodeName === attr.label) {
                    item.dyfo_gaiz_apply_ba[attr.name] = user.assignee;
                    item.dyfo_gaiz_apply_ba[attr.userId] = user.assigneeNo;
                    return true;
                  }
                  return false;
                })
              )
                userFlag = false;
              return !userFlag;
            });
          } else {
            userFlag = false;
            if (type) break;
          }
        }
      }
      console.log(content);
      return !type || userFlag ? JSON.stringify(content) : null;
    }
    function toViewFiles(alias) {
      ImagePreview({
        images: [
          "https://mtdsosscdn.oppein.com/ASSP/bpmForm/1031611235333193728.png"
        ],
        closeable: true
      });
    }
    function getTypeName(value, alias) {
      const item = mtdsDicList.value[alias].find(item => item.code === value);
      return item ? item.name : "";
    }
    // 制造选中板件数据
    async function getFlowQueryInfo() {
      const subFormOne = JSON.parse(JSON.stringify(subForm));
      let idx = -1;
      mainInfoForm.value.formData.some((item, index) => {
        if (
          item.dyfo_gaiz_apply_ba.production_order_contract_no ==
          flowQueryOb.value.orderSelfNum
        ) {
          idx = index;
          return true;
        }
        return false;
      });
      if (idx !== -1) {
        // 已经存在合同自编号
        const subFormContent =
          mainInfoForm.value.formData[idx].dyfo_gaiz_apply_ba
            .sub_dyfo_gaiz_apply_item;
        if (subFormContent.length + flowQueryOb.value.data.length > 5) {
          Toast("一个订单最多只能添加5个板件", { duration: 3000 });
          return;
        }
        const submain = mainInfoForm.value.formData[idx].dyfo_gaiz_apply_ba;
        if (await getQuickRepairPoint(submain)) {
          await batchSubInitHandle(
            subFormContent,
            mainInfoForm.value.formData[idx].dyfo_gaiz_apply_ba
          );
        }
      } else {
        // 不存在合同自编号
        if (flowQueryOb.value.data.length > 5) {
          Toast("一个订单最多只能添加5个板件", { duration: 3000 });
          return;
        }
        const submain = subFormOne.dyfo_gaiz_apply_ba;
        await batchNewSubInitHandle(submain);
        if (await getQuickRepairPoint(submain)) {
          mainInfoForm.value.formData.push({ dyfo_gaiz_apply_ba: submain });
        }
      }
    }

    async function getSubData(item, firstSub) {
      let subItem = JSON.parse(JSON.stringify(grandForm));
      const sub = {
        ...subItem,
        size: item.size,
        fLength: item.fLength,
        fThickness: item.fThickness,
        fWidth: item.fWidth,
        edge_banding: item.EDGE,
        gaiz_attach: item.defectAttach,
        description2: item.description2,
        description1: item.description1,
        board_UPI: item.itemCode,
        sec_category_name: item.productTypeName,
        part_name: item.partName,
        supplier: item.supplier,
        order_item_rule_version: item.orderItemRuleVersionName,
        surft_grid: item.surftGrid,
        data_type: item.type,
        component_classify: item.info2,
        remark1: item.info3,
        edge_1_k3: item.purchaseId11,
        edge_2_k3: item.purchaseId12,
        edge_3_k3: item.purchaseId21,
        edge_4_k3: item.purchaseId22,
        sale_1_system: item.description11,
        sale_2_system: item.description12,
        sale_3_system: item.description21,
        sale_4_system: item.description22,
        material_classify: item.mtlType
      };
      const copyAttrs = [
        "gaiz_method",
        "return_method",
        "return_track_no",
        "return_track_photo",
        "sender",
        "sender_phone",
        "return_notes"
      ];
      if (firstSub) {
        copyAttrs.forEach(attr => {
          sub[attr] = firstSub[attr];
        });
      }
      const res = await getBoardInfo(sub);
      return res == "door" ? false : sub;
    }
    // 处理新子表的数据
    async function batchNewSubInitHandle(submain) {
      await getProductOrder(submain, flowQueryOb.value.orderSelfNum);
      flowQueryOb.value.data.forEach(async item => {
        const subItem = await getSubData(item);
        if (subItem) {
          submain.sub_dyfo_gaiz_apply_item.push(subItem);
        }
      });
      return submain;
    }
    // 处理子表的数据
    async function batchSubInitHandle(subFormContent, submain) {
      const firstSub = subFormContent[0] || null;
      await flowQueryOb.value.data.forEach(async item => {
        if (subFormContent.some(i => i.board_UPI == item.itemCode)) {
          Notify({
            type: "danger",
            message: "该板件已存在，请勿重复添加!"
          });
        } else {
          const subItem = await getSubData(item, firstSub);
          if (subItem) subFormContent.push(subItem);
        }
      });
    }

    const changeGaizMethod = function(sub, index, idx) {
      sub.new_size = "";
      sub.new_board_length = "";
      sub.new_board_width = "";
      sub.new_board_height = "";
      if (sub.gaiz_method != "用问题板改制，送回改制点") sub.return_method = "";
      if (idx == 0) {
        changeCopyData(index, idx, "gaiz_method");
      }
      let sizsArr = sub.size.split(" * ");
      sub.new_board_height = sizsArr[2];
      // if (sub.gaiz_method == "用问题板改制，送回改制点") {
      //   let sizsArr = sub.size.split(" * ");
      //   if (heightOptions.value.some(item => item == sizsArr[2])) {
      //     sub.new_board_height = sizsArr[2];
      //   } else {
      //     Dialog.confirm({
      //       title: "系统提示",
      //       message: `操作失败！原厚度${sizsArr[2]}暂不支持改制。若需要其他厚度请选择“按新尺寸改制”`,
      //       showCancelButton: false,
      //       confirmButtonText: "我知道了"
      //     });
      //   }
      // }
    };
    function changeNewSize(sub) {
      if (sub.new_size) {
        let sizsArr = sub.size.split(" * ");
        sub.new_board_height = sizsArr[2];
      }
      if (sub.new_size == "按原板生产") {
        // 按原板生产，板件数量为1
        sub.board_amount = 1;
        let sizsArr = sub.size.split(" * ");
        sub.new_board_length = sizsArr[0];
        sub.new_board_width = sizsArr[1];
        // if (heightOptions.value.some(item => item == sizsArr[2])) {
        //   sub.new_board_height = sizsArr[2];
        // } else {
        //   sub.new_board_height = "";
        //   Dialog.confirm({
        //     title: "系统提示",
        //     message: `操作失败！原厚度${sizsArr[2]}暂不支持改制。若需要其他厚度请选择“按新尺寸改制”`,
        //     showCancelButton: false,
        //     confirmButtonText: "我知道了"
        //   });
        // }
      } else {
        sub.new_board_length = "";
        sub.new_board_width = "";
        !sub.new_size && (sub.new_board_height = "");
      }
    }
    function changeCopyData(index, idx, attr) {
      console.log(index, idx, attr, "改动组件位置");
      if (idx == 0) {
        const subList =
          mainInfoForm.value.formData[index].dyfo_gaiz_apply_ba
            .sub_dyfo_gaiz_apply_item;
        if (subList < 2) return;
        const firstSub = subList[0];
        var return_track_photo;
        if (attr == "return_track_photo") {
          return_track_photo = JSON.parse(firstSub.return_track_photo);
          return_track_photo[0].uid = Date.now();
        }
        for (let i = 1; i < subList.length; i++) {
          if (attr == "return_track_photo") {
            console.log(return_track_photo, "return_track_photo1");
            if (!subList[i][attr] || subList[i][attr] == "[]") {
              subList[i][attr] = JSON.stringify(return_track_photo);
              console.log(return_track_photo, "return_track_photo");
            }
          } else if (!subList[i][attr]) {
            subList[i][attr] = firstSub[attr];
            console.log(return_track_photo, "return_track_photo2");
          }
        }
      }
    }
    const copy = function(gaizData) {
      const _text = Clipboard.copy(
        `联系人:${gaizData.gaiz_addr_contact} 联系方式:${gaizData.gaiz_addr_phone} 地址:${gaizData.gaiz_addr_info}`
      );
      if (_text) Toast.success("复制成功!");
    };
    const checkInput = function(value, type) {
      if (value == 0 && type == "number") return true;
      if (!value || value == 0) return false;
      let regex = /^\d+(\.\d)?$/;
      if (type === "phone") {
        regex = /^1[3-9]\d{9}$/;
      }
      if (type === "number") {
        regex = /^[1-9]\d*$/;
      }
      return !regex.test(value);
    };
    async function getRegoin(orgId) {
      // if (
      //   currentUserInfo &&
      //   currentUserInfo.attributes &&
      //   currentUserInfo.attributes.orgId
      // )
      //   orgId = currentUserInfo.attributes.orgId;
      if (!orgId) return;
      const res = await uc.getSelectOrgById({ orgId });
      if (res.status) {
        let name = res.data.orgRegionPidsName;
        const names = name ? name.split(".") : "";
        province.value = names[1];
        cityName.value = names[2];
      }
    }
    function shippingWays(form) {
      const value = form.dyfo_gaiz_apply_ba.expect_order_timeliness;
      const list = {
        当日达: ["商场自提"],
        次日达: ["商场自提", "快递"],
        二日达: ["商场自提", "快递", "现有物流"]
      };
      return list[value] || [];
    }
    function changeTimeliness(value, form) {
      form.dyfo_gaiz_apply_ba.expect_shipping_way = null;
    }
    function changeShippingWay(value, form) {
      form.dyfo_gaiz_apply_ba.receiver_and_phone = null;
      form.dyfo_gaiz_apply_ba.receiver_addr = null;
    }
    onMounted(async () => {
      mtdsDicList.value = await getMtdsDicData("category");
      // getRegoin();
      // await navigateTo();
      if (route.query.draftId) {
        await getDraftDetail();
      }
    });
    return {
      activeNames,
      draftId,
      mainInfoForm,
      gaizAddrMsg,
      toViewFiles,
      navigateTo,
      handleScan,
      deleteBoard,
      goBack,
      onSaveDraft,
      onSubmit,
      changeGaizMethod,
      changeNewSize,
      checkInput,
      changeCopyData,
      copy,
      changeShippingWay,
      changeTimeliness,
      shippingWays,
      changeGzAddr,
      getGzAddrList,
      heightOptions,
      showCheckColor,
      validateDesign
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  &_header {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    padding: 10px;
    &_left {
      width: 50%;
      text-align: center;
      &_img {
        width: 100px;
        height: 90px;
        margin-right: 10px;
      }
      &_des {
        font-size: 14px;
        color: #7f7f7f;
        margin-top: 10px;
      }
    }
    &_right {
      display: flex;
      align-items: center;
      width: 50%;
      flex-direction: column-reverse;
      &_des {
        font-size: 14px;
        margin-top: 8px;
        margin-bottom: 8px;
        color: var(--primary-color);
        padding-bottom: 5px;
      }
    }
  }
  &_content {
    padding: 10px;
    margin-bottom: 30px;
    &_cell {
      display: flex;
      justify-content: space-between;
      padding: 8px 12px;
      border-bottom: 1px solid #f5f5f5;
      &_left {
        font-size: 14px;
        color: #7f7f7f;
        &_title {
          font-size: 14px;
          color: var(--primary-color);
          font-weight: 600;
          margin-left: -6px;
          &-icon {
            font-size: 18px;
            color: var(--primary-color);
            margin-right: 3px;
          }
        }
      }
      &_right {
        font-size: 14px;
        color: #333333;
      }
      &_tips {
        color: red;
        padding: 5px 10px;
      }
      &_noborder {
        border-bottom: none;
      }
      &_btn {
        font-size: 12px;
        color: var(--primary-color);
        background-color: white;
        border: 1px solid var(--primary-color);
      }
    }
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
    &_btn {
      border-radius: 5px;
      margin: 0 10px;
      height: 32px;
      width: 80px;
    }
  }
}
.validator {
  color: red;
  font-size: 14px;
}
.tips {
  color: red;
  font-size: 14px;
  padding-left: 1em;
}
</style>
