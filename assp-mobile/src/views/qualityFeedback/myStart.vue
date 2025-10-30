<!-- eslint-disable vue/no-use-v-if-with-v-for -->
<template>
  <div class="page">
    <HeaderBar ref="headerBar" :goBack="goBack">
      <span slot="title">{{ title }}</span>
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
        @change="handleCollapse"
        v-for="(form, index) in formContent.formData"
        :key="index"
        v-if="formContent.formData.length > 0"
      >
        <el-collapse-item
          :title="form.dyfo_special_apply.production_order_contract_no"
          name="1"
        >
          <el-row>
            <template v-if="hasSpecial(form.dyfo_special_apply)">
              <el-col :span="24">
                <div class="page_content_cell">
                  <div class="page_content_cell_left">
                    <span style="color: red">* </span>申请人姓名
                  </div>
                  <div class="page_content_cell_right" style="width:190px;">
                    <el-input v-model="form.dyfo_special_apply.applicants">
                    </el-input>
                    <div
                      class="validator"
                      v-if="!form.dyfo_special_apply.applicants"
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
                      v-model="form.dyfo_special_apply.phone"
                      maxlength="11"
                      show-word-limit
                    >
                    </el-input>
                    <div
                      class="validator"
                      v-if="!form.dyfo_special_apply.phone"
                    >
                      请输入申请人电话
                    </div>
                    <div
                      class="validator"
                      v-if="checkInput(form.dyfo_special_apply.phone, 'phone')"
                    >
                      只能输入电话号码
                    </div>
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell page_content_cell_noborder">
                  <div class="page_content_cell_left">
                    拆包照片
                    <span style="font-size: 11px; padding-left: 8px"
                      >附件限10个以内，每个100M以内</span
                    >
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell page_content_cell_noborder">
                  <div class="page_content_cell_right">
                    <op-file-upload
                      :maxSize="100"
                      :maxLength="10"
                      accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF,avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
                      v-model="form.dyfo_special_apply.attachments_one"
                      size="mini"
                      business-type="qualityFeedback"
                      sysPlatForm="ASSP"
                    ></op-file-upload>
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell" style="justify-content: end">
                  <el-button
                    size="mini"
                    class="page_content_cell_btn"
                    @click="toViewFiles('cb')"
                    >查看照片示例</el-button
                  >
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell">
                  <div class="page_content_cell_tips">
                    需拍清楚整个包装的四个角部情况
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell page_content_cell_noborder">
                  <div class="page_content_cell_left">
                    场景照片
                    <span style="font-size: 11px; padding-left: 8px"
                      >附件限10个以内，每个100M以内</span
                    >
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell page_content_cell_noborder">
                  <div class="page_content_cell_right">
                    <op-file-upload
                      :maxSize="100"
                      :maxLength="10"
                      accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF,avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
                      v-model="form.dyfo_special_apply.attachments_two"
                      size="mini"
                      business-type="qualityFeedback"
                      sysPlatForm="ASSP"
                    ></op-file-upload>
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell" style="justify-content: end">
                  <el-button
                    size="mini"
                    class="page_content_cell_btn"
                    @click="toViewFiles('cj')"
                    >查看照片示例</el-button
                  >
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell">
                  <div class="page_content_cell_tips">
                    整个柜子/台面全貌照片
                  </div>
                </div>
              </el-col>
              <el-col :span="24">
                <div class="page_content_cell">
                  <div class="page_content_cell_left">服务模式</div>
                  <div class="page_content_cell_right">
                    {{ form.dyfo_special_apply.service_method }}
                  </div>
                </div>
              </el-col>
            </template>
            <el-col :span="24">
              <el-row
                v-for="(sub, idx) in form.dyfo_special_apply
                  .sub_dyfo_installation_feedback"
                :key="idx"
              >
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left_title">
                      <i
                        class="el-icon-s-order page_content_cell_left_title-icon"
                      ></i>
                      <span
                        >{{ sub.shi_wujin == "0" ? "问题板件" : "五金"
                        }}{{ idx + 1 }}</span
                      >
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
                <el-col :span="24" v-if="showSpecial(form.dyfo_special_apply)">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>是否申请遗留
                    </div>
                    <div class="page_content_cell_right">
                      <el-select
                        v-model="sub.special_apply"
                        @change="value => handleField(value, 'special_apply')"
                        :disabled="isWujinSub(sub)"
                        placeholder="请选择"
                      >
                        <el-option label="是" :value="1"> </el-option>
                        <el-option label="否" :value="0"> </el-option>
                      </el-select>
                      <div
                        class="validator"
                        v-if="validatorRule(sub.special_apply, 'field')"
                      >
                        请选择是否申请遗留
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="showSpecial(form.dyfo_special_apply)">
                  <div class="tips">
                    提示：若您申请遗留，即申请工厂重新发货
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell page_content_cell_noborder">
                    <div class="page_content_cell_left">板件UPI</div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input v-model="sub.board_UPI"></el-input>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell" style="justify-content: end">
                    <el-button
                      size="mini"
                      style="color: white; background-color: #f08519"
                      @click="getBoardInfo(sub)"
                      >获取板件信息</el-button
                    >
                  </div>
                </el-col>
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">一级品类</div>
                    <div class="page_content_cell_right">
                      {{ sub.brand_first_name }}
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">二级品类</div>
                    <div class="page_content_cell_right">
                      {{ sub.product_type_name }}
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
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>问题发现阶段
                    </div>
                    <div class="page_content_cell_right">
                      <el-select
                        v-model="sub.prob_stage"
                        placeholder="请选择"
                        @change="value => handleField(value, 'prob_stage')"
                      >
                        <el-option
                          v-for="item in dicList.liabilityCategory"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        >
                        </el-option>
                      </el-select>
                      <div
                        class="validator"
                        v-if="validatorRule(sub.prob_stage, 'field')"
                      >
                        请选择问题发现阶段
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>责任初判
                    </div>
                    <div class="page_content_cell_right">
                      <el-select
                        v-model="sub.liability_judgment"
                        placeholder="请选择"
                        :disabled="
                          loginUserCategory == 'IDENTITY_PROXY' &&
                            form.dyfo_special_apply.service_method.indexOf(
                              '全包'
                            ) != -1
                        "
                        @change="
                          val =>
                            selectChange(
                              form.dyfo_special_apply.product_category,
                              sub.brand_first_id,
                              sub.liability_judgment,
                              sub,
                              val
                            )
                        "
                      >
                        <el-option
                          v-for="item in dicList.responseCategory"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        >
                        </el-option>
                      </el-select>
                      <div
                        class="validator"
                        v-if="validatorRule(sub.liability_judgment, 'field')"
                      >
                        请选择责任初判
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      现象初判
                    </div>
                    <div class="page_content_cell_right">
                      <el-select
                        v-model="sub.phenom_judgment"
                        placeholder="请选择"
                        :loading="loading"
                        @change="handleChangePhoneJudgment($event, sub, form)"
                      >
                        <el-option
                          v-for="item in getDicOne(
                            form.dyfo_special_apply.product_category,
                            sub.brand_first_id,
                            sub.liability_judgment
                          )"
                          :key="item.value"
                          :label="item.label"
                          :value="item.value"
                        >
                        </el-option>
                      </el-select>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell">
                    <div class="page_content_cell_left">
                      <span style="color: red">* </span>问题反馈描述
                    </div>
                    <div class="page_content_cell_right" style="width:190px;">
                      <el-input
                        type="textarea"
                        :rows="3"
                        placeholder="请输入内容"
                        maxlength="500"
                        v-model="sub.prob_feedback_desc"
                        @change="
                          value => handleField(value, 'prob_feedback_desc')
                        "
                      >
                      </el-input>
                      <div
                        class="validator"
                        v-if="validatorRule(sub.prob_feedback_desc, 'field')"
                      >
                        请输入问题反馈描述
                      </div>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24" v-if="!isWujinInForm(sub)">
                  <div class="page_content_cell page_content_cell_noborder">
                    <div class="page_content_cell_left" style="width: 100%;">
                      <op-voice-record
                        businessType="Public"
                        v-model="sub.sound_record"
                        :isDelete="true"
                        :maxSize="50"
                        :maxLength="9"
                      ></op-voice-record>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell page_content_cell_noborder">
                    <div class="page_content_cell_left">
                      缺陷照片或视频
                      <span style="font-size: 11px; padding-left: 8px"
                        >附件限10个以内，每个100M以内</span
                      >
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell page_content_cell_noborder">
                    <div class="page_content_cell_right">
                      <op-file-upload
                        :maxSize="100"
                        :maxLength="10"
                        accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF,avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
                        v-model="sub.attachments"
                        size="mini"
                        business-type="qualityFeedback"
                        sysPlatForm="ASSP"
                      ></op-file-upload>
                    </div>
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell" style="justify-content: end">
                    <el-button
                      size="mini"
                      class="page_content_cell_btn"
                      @click="toViewFiles('qx')"
                      >查看照片示例</el-button
                    >
                  </div>
                </el-col>
                <el-col :span="24">
                  <div class="page_content_cell">
                    <div class="page_content_cell_tips">
                      1.缺陷照片非常重要，能通过照片看出缺陷问题，拍摄距离300mm-600mm较适宜；<br />
                      2.部分缺陷通过照片无法体现，需拍摄缺陷视频替代。
                    </div>
                  </div>
                </el-col>
                <template v-if="sub.special_apply == 1">
                  <el-col :span="24">
                    <div class="page_content_cell page_content_cell_noborder">
                      <div class="page_content_cell_left">
                        板件标签/台面批次号照片
                        <span style="font-size: 11px; padding-left: 8px"
                          >附件限10个以内，每个100M以内</span
                        >
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="24">
                    <div class="page_content_cell page_content_cell_noborder">
                      <div class="page_content_cell_right">
                        <op-file-upload
                          :maxSize="100"
                          :maxLength="10"
                          accept="jpg,jpeg,png,JPG,JPEG,gif,PNG,GIF,avi,wmv,mpg,mpeg,mov,rm,ram,swf,flv,mp4,wma,rm,rmvb,flv,mpg,mkv"
                          v-model="sub.attachments_three"
                          size="mini"
                          business-type="qualityFeedback"
                          sysPlatForm="ASSP"
                        ></op-file-upload>
                      </div>
                    </div>
                  </el-col>
                  <el-col :span="24">
                    <div class="page_content_cell" style="justify-content: end">
                      <el-button
                        size="mini"
                        class="page_content_cell_btn"
                        @click="toViewFiles('bj')"
                        >查看照片示例</el-button
                      >
                    </div>
                  </el-col>
                  <el-col :span="24">
                    <div class="page_content_cell">
                      <div class="page_content_cell_tips">
                        拍清楚板件或台面背面喷码批次号信息
                      </div>
                    </div>
                  </el-col>
                </template>
              </el-row>
            </el-col>
          </el-row>
        </el-collapse-item>
      </el-collapse>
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
import {
  defineComponent,
  onMounted,
  computed,
  ref,
  getCurrentInstance
} from "vue-demi";
import { useRouter, useRoute } from "@/hooks/useVueApi";

import useUserInfo from "@/hooks/useUserInfo";
import { useDic } from "./composables/useDic";
import { useWebFormQuery } from "@/composables/useWebFormQuery";
import { useMscsOrderTool } from "@/composables/useMscsOrderTool";
import { mainInfo, subForm } from "./constract/draftFormat.js";
import qualityFeedbackApi from "@/api/qualityFeedback";
import { usePartScan } from "@/composables/usePartScan";

import { ImagePreview } from "vant";
import dayjs from "dayjs";
import popupOrder from "./components/popupOrder.vue";
import { Toast, Notify, Dialog } from "vant";
export default defineComponent({
  components: {
    popupOrder
  },
  setup(props, { emit }) {
    const { openOrderTool, isWujin } = useMscsOrderTool();
    function isWujinInForm(item) {
      return item.shi_wujin == 1;
    }
    const { getPartCodeByScan } = usePartScan(false);

    const vm = getCurrentInstance();

    const router = useRouter();
    const route = useRoute();

    const pageType = ref(route.query.pageType || "INSTALL_FEEDBACK");
    const title = ref(
      route.query.pageType == "SPECIAL_APPLY" ? "申请遗留" : "安装质量反馈"
    );
    const flowQueryOb = ref({});
    let activeNames = ref(["1"]);
    let dicList = ref({});
    let mtdsDicList = ref({});
    let draftId = ref("");
    let mainInfoForm = ref(JSON.parse(JSON.stringify(mainInfo)));
    let userList = ref([]);
    let filesUrl = ref({
      cj: "https://mtdsosscdn.oppein.com/CMS/Public/980885544946216960.png",
      cb: "https://mtdsosscdn.oppein.com/CMS/Public/980885434510192640.png",
      bj: "https://mtdsosscdn.oppein.com/CMS/Public/980885031668264960.png",
      qx: "https://mtdsosscdn.oppein.com/CMS/Public/980885667449249792.png"
    });
    const fillList = ref([
      {
        name: "special_apply",
        value: null
      },
      {
        name: "liability_judgment",
        value: ""
      },
      {
        name: "phenom_judgment",
        value: ""
      },
      {
        name: "prob_feedback_desc",
        value: ""
      }
    ]);
    const orderSelfOrgNo = ref("");
    const loading = ref(false);
    let {
      getDicData,
      getMtdsDicData,
      getClassifyLeaveDic,
      getClassifyLeaveOne
    } = useDic();

    const {
      isOppein,
      currentUserInfo,
      orgNo,
      loginUserCategory,
      userName
    } = useUserInfo();
    const { getFlowQuery, removeFlowQuery, setFlowQuery } = useWebFormQuery();
    const formContent = computed(() => {
      mainInfoForm.value.formData.forEach(item => {
        if (item.dyfo_special_apply) {
          if (
            item.dyfo_special_apply.attachments_one == "" ||
            item.dyfo_special_apply.attachments_one == null ||
            item.dyfo_special_apply.attachments_one == "[]" ||
            item.dyfo_special_apply.attachments_one == []
          ) {
            item.dyfo_special_apply.attachments_one = [];
          } else if (
            item.dyfo_special_apply.attachments_one &&
            !Array.isArray(item.dyfo_special_apply.attachments_one)
          ) {
            item.dyfo_special_apply.attachments_one = JSON.parse(
              item.dyfo_special_apply.attachments_one
            );
          }
          if (
            item.dyfo_special_apply.attachments_two == "" ||
            item.dyfo_special_apply.attachments_two == null ||
            item.dyfo_special_apply.attachments_two == "[]" ||
            item.dyfo_special_apply.attachments_two == []
          ) {
            item.dyfo_special_apply.attachments_two = [];
          } else if (
            item.dyfo_special_apply.attachments_two &&
            !Array.isArray(item.dyfo_special_apply.attachments_two)
          ) {
            item.dyfo_special_apply.attachments_two = JSON.parse(
              item.dyfo_special_apply.attachments_two
            );
          }
          item.dyfo_special_apply.sub_dyfo_installation_feedback.forEach(
            sub => {
              // 将附件处理成数组

              if (
                sub.attachments == "" ||
                sub.attachments == null ||
                sub.attachments == "[]" ||
                sub.attachments == []
              ) {
                sub.attachments = [];
              } else if (sub.attachments && !Array.isArray(sub.attachments)) {
                sub.attachments = JSON.parse(sub.attachments);
              }
              if (
                sub.attachments_three == "" ||
                sub.attachments_three == null ||
                sub.attachments_three == "[]" ||
                sub.attachments_three == []
              ) {
                sub.attachments_three = [];
              } else if (
                sub.attachments_three &&
                !Array.isArray(sub.attachments_three)
              ) {
                sub.attachments_three = JSON.parse(sub.attachments_three);
              }
              if (
                sub.sound_record == "" ||
                sub.sound_record == null ||
                sub.sound_record == "[]" ||
                sub.sound_record == []
              ) {
                sub.sound_record = [];
              } else if (sub.sound_record && !Array.isArray(sub.sound_record)) {
                sub.sound_record = JSON.parse(sub.sound_record);
              }
            }
          );
        }
      });
      return mainInfoForm.value;
    });

    function showSpecial(submain) {
      if (isOppein.value || pageType.value == "SPECIAL_APPLY") return false;
      if (submain.special_apply == 1) {
        return false;
      }
      return true;
    }
    function hasSpecial(submain) {
      return submain.sub_dyfo_installation_feedback.some(
        i => i.special_apply == 1
      );
    }
    function isWujinSub(sub) {
      return sub.shi_wujin == "1";
    }
    let handleCollapse = val => {
      console.log(val);
    };
    function validatorRule(value, type) {
      if (type == "field") {
        if (value === "" || value === null) {
          return true;
        } else {
          return false;
        }
      } else {
        if (value === "" || value === null || value === "[]") {
          return true;
        } else {
          return false;
        }
      }
    }
    // 当前页面query是含有type=scan的时候，调用扫码
    async function handleScan(isMounted = false) {
      if (!isMounted) await onSaveDraft(true);
      const itemCode = await getPartCodeByScan();
      const result = await openOrderTool(itemCode);
      const { type, data, status } = result;
      if (type === "submit") {
        // 获得选择后的板件信息
        if (data.every(item => isWujin(item))) {
          Toast("不可添加单独五金件", {
            duration: 3000
          });
          return;
        }
        setInfoData(data);
        getFlowQueryInfo();
        console.log("3D制造数据", data);
      }
    }
    async function navigateTo() {
      removeFlowQuery();
      await onSaveDraft(true);
      const result = await openOrderTool();
      const { type, data, status } = result;
      if (type === "submit") {
        // 获得选择后的板件信息
        console.log("3D制造数据", data);
        if (data.every(item => isWujin(item))) {
          Toast("不可添加单独五金件", {
            duration: 3000
          });
          return;
        }
        setInfoData(data);
        getFlowQueryInfo();
      }
    }
    function setInfoData(data) {
      flowQueryOb.value = {
        // TODO 模拟合同自编号数据
        orderSelfNum: data[0].productionOrderContractNo,
        // orderSelfNum: "OPLCC测试商场135230600001CA1-1",
        data: data.map(item => {
          item.defectAttach = [];
          item.boardLabelAttach = [];
          // if (!item.defectAttach) {
          //   item.defectAttach = [];
          // }
          // item.defectAttach.forEach(i => {
          //   i.fullPath = i.url;
          //   i.filename = i.name;
          // });
          // if (!item.boardLabelAttach) {
          //   item.boardLabelAttach = [];
          // }
          // item.boardLabelAttach.forEach(i => {
          //   i.fullPath = i.url;
          //   i.filename = i.name;
          // });
          return item;
        }),
        userInfo: currentUserInfo
      };
    }
    // 获取板件详情
    async function getBoardInfo(sub, main = null) {
      if (!sub.board_UPI) return;
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      try {
        const checks = await qualityFeedbackApi.getUpiAutomatedCheck({
          upi: sub.board_UPI
        });
        sub.auto_dimensional_inspection = checks.data.sizeCheck ? "已检测" : "";
        sub.auto_edge_inspection = checks.data.fengbianCheck ? "已检测" : "";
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
          if (res.data.productionOrderCOList.length > 0) {
            res.data.productionOrderInfo = res.data.productionOrderCOList[0];
          } else {
            res.data.productionOrderInfo = null;
          }
          setBaseInfo(sub, res.data, main);
        }
      } catch (res) {
        isLoading.clear();
        throw new Error(res.message);
      }
    }
    function setWujinInfo(sub, item) {
      sub.part_name = item.name;
    }

    function setBaseInfo(sub, dataObj, main) {
      if (dataObj.productionOrderInfo) {
        sub.customer_name = dataObj.productionOrderInfo.customerName;
        sub.customer_phone = dataObj.productionOrderInfo.customerTel;
        sub.customer_address = dataObj.productionOrderInfo.customerAddress;
        sub.org_name = dataObj.productionOrderInfo.orgName;
        sub.org_no = dataObj.productionOrderInfo.orgNo; // 商场组织编码
        sub.org_id = dataObj.productionOrderInfo.orgId; // 商场组织id
        sub.brand_first_name = dataObj.productionOrderInfo.categoryName;
        sub.brand_first_id = dataObj.productionOrderInfo.category;
        sub.brand = dataObj.productionOrderInfo.brand;
        if (dataObj.productionOrderInfo.extendFields) {
          let extendFields = JSON.parse(
            dataObj.productionOrderInfo.extendFields
          );
          main.dyfo_special_apply.service_method = `${getLabel(
            extendFields.shippingMethod
          )}${getLabel(extendFields.assemble)}${getLabel(
            extendFields.cabinetDoorService
          )}`;
          if (
            loginUserCategory.value == "IDENTITY_PROXY" &&
            main.dyfo_special_apply.service_method.indexOf("全包") != -1
          ) {
            sub.liability_judgment = "5";
            selectChange(
              main.dyfo_special_apply.product_category,
              sub.brand_first_id,
              sub.liability_judgment,
              sub,
              sub.liability_judgment
            );
          }
        }
      }
      sub.production_order_contract_no = dataObj.orderSelfNum;
      sub.product_type_name = dataObj.mscsPartscanInfo.productTypeName;
      sub.part_name = dataObj.mscsPartscanInfo.partName;
      sub.bases = dataObj.mscsPartscanInfo.site;
      sub.prod_workshop = dataObj.mscsPartscanInfo.department;
      sub.factory = dataObj.mscsPartscanInfo.factory;
      // TODO 白名单手机号登录+订单有“柜门全包”标识，责任初判默认“安运责”且不可编辑
      setFillList(sub);
    }
    function getLabel(data) {
      return data ? data.label : "";
    }
    function deleteBoard(index, idx) {
      mainInfoForm.value.formData[
        index
      ].dyfo_special_apply.sub_dyfo_installation_feedback.splice(idx, 1);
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
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      const res = await qualityFeedbackApi
        .getDraftDetail(params)
        .finally(() => isLoading.clear());
      if (res.status) {
        draftId.value = res.data.id;
        mainInfoForm.value = JSON.parse(res.data.content);
        if (mainInfoForm.value.formData && mainInfoForm.value.formData.length) {
          orderSelfOrgNo.value =
            mainInfoForm.value.formData[0].dyfo_special_apply.org_no;
          handleDicSelect(mainInfoForm.value.formData);
        }
        console.log(mainInfoForm.value);
      }
    }
    function handleDicSelect(formData) {
      loading.value = true;
      formData.forEach(main => {
        main.dyfo_special_apply.sub_dyfo_installation_feedback.forEach(
          async sub => {
            await getClassifyLeaveDic(
              main.dyfo_special_apply.product_category,
              sub.brand_first_id,
              sub.liability_judgment
            );
            setTimeout(() => {
              loading.value = false;
            }, 500);
          }
        );
      });
    }
    async function onSaveDraft(noTips = false) {
      if (mainInfoForm.value.formData.length == 0) {
        if (!noTips) Toast("请添加问题板件");
        return;
      }
      const params = {
        id: draftId.value,
        draftType: pageType.value,
        content: setFormContent()
      };
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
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
      if (loginUserCategory.value == "IDENTITY_PROXY") {
        const modifyParams = {
          id: currentUserInfo.id,
          orgNo: mainInfoForm.value.formData[0].dyfo_special_apply.org_no,
          belongMarketClassifyName:
            mainInfoForm.value.formData[0].dyfo_special_apply
              .org_belong_classify_name
        };
        const modifyRes = await qualityFeedbackApi.validAndModify(modifyParams);
        if (!modifyRes.status) {
          Toast(modifyRes.message);
          return;
        }
      }
      await getApproveUser();
      const accountList = await selectAccountListByIdList();
      const params = {
        draftType: pageType.value,
        content: setFormContent(isOppein.value ? null : accountList)
      };
      if (draftId.value) params.id = draftId.value;
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });

      const res = await qualityFeedbackApi
        .specialApplyDraftSubmit(params)
        .finally(() => isLoading.clear());
      if (res.status) {
        goBack();
        Toast.success("提交成功");
      }
    }
    async function selectAccountListByIdList() {
      let nos = [],
        names = [],
        ids = [];
      const params = {
        orgNo: orgNo.value || orderSelfOrgNo.value,
        roleCode: "安装负责人"
      };
      const res = await qualityFeedbackApi.selectAccountListByIdList(params);
      if (res.data) {
        res.data.forEach(item => {
          if (item.status == 1) {
            nos.push(item.no);
            names.push(item.name);
            ids.push(item.id);
          }
        });
      }
      return {
        nos: nos.join(","),
        names: names.join(","),
        ids: ids.join(",")
      };
    }
    function isPeek(source, match) {
      let isEmpty = match == "" || match == null || match == undefined;
      return isEmpty || source == match;
    }
    async function getApproveUser() {
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      const res = await qualityFeedbackApi
        .getApproveUser({ status: "EFFECTIVE" })
        .finally(() => isLoading.clear());
      console.log(res);
      if (res.status) {
        userList.value = res.data;
      }
    }
    async function getProductOrder(submain, orderSelfNum) {
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      const res = await qualityFeedbackApi
        .getProductOrder(orderSelfNum)
        .finally(() => isLoading.clear());
      console.log(res);
      if (res.status && res.data.length > 0) {
        await setSubMainInfo(submain, res.data[0]);
      }
    }
    async function setSubMainInfo(submain, data) {
      orderSelfOrgNo.value = data.orgNo;
      submain.mtds_no = data.no;
      submain.space_product = data.spaceProduct;
      submain.special_apply = data.old;
      submain.category = data.category;
      submain.category_name = getTypeName(data.category, "categoryList");
      submain.brand = data.brand;
      submain.org_name = data.orgName;
      submain.org_no = data.orgNo;
      submain.org_id = data.orgId;
      submain.shop_name = data.shopName;
      submain.shop_no = data.shopNo;
      submain.order_category = data.orderCategory;
      submain.order_category_name = getTypeName(
        data.orderCategory,
        "orderCategoryList"
      );
      submain.order_type = data.orderType;
      submain.order_type_name = getTypeName(data.orderType, "orderTypeList");
      submain.product_category = data.productCategory;
      submain.product_category_name = getTypeName(
        data.productCategory,
        "productCategoryList"
      );
      submain.org_belong_classify_name = data.belongClassify;
      submain.customer_name = data.customerName;
      submain.customer_phone = data.customerTel;
      submain.customer_address = data.customerRegionName + data.customerAddress;
      submain.service_order_id = data.serviceOrderId;
      submain.service_order_no = data.serviceOrderNo;
      submain.relation_id = data.id;
      let res = await qualityFeedbackApi.getPhysicalShopChannelByFictitiousShopId(
        {
          fictitiousShopId: data.shopId,
          shopBrand: data.brand,
          shopCategory: data.category
        }
      );
      if (res.status) {
        submain.belong_market_classify_id = res.data.shopBelongMarketClassify;
        submain.belong_market_classify_name =
          res.data.shopBelongMarketClassifyName;
      }
    }
    function setFormContent(accountList) {
      let content = JSON.parse(JSON.stringify(formContent.value));
      content.formData.forEach(item => {
        if (item.dyfo_special_apply) {
          if (accountList) {
            item.dyfo_special_apply.installation_manager_no = accountList.nos;
            item.dyfo_special_apply.installation_manager_name =
              accountList.names;
            item.dyfo_special_apply.installation_manager_id = accountList.ids;
          }
          if (
            item.dyfo_special_apply.attachments_one &&
            Array.isArray(item.dyfo_special_apply.attachments_one)
          ) {
            item.dyfo_special_apply.attachments_one = JSON.stringify(
              item.dyfo_special_apply.attachments_one
            );
          }
          if (
            item.dyfo_special_apply.attachments_two &&
            Array.isArray(item.dyfo_special_apply.attachments_two)
          ) {
            item.dyfo_special_apply.attachments_two = JSON.stringify(
              item.dyfo_special_apply.attachments_two
            );
          }
          item.dyfo_special_apply.sub_dyfo_installation_feedback.forEach(
            sub => {
              // 将附件处理成字符串
              if (sub.attachments && Array.isArray(sub.attachments)) {
                sub.attachments = JSON.stringify(sub.attachments);
              }
              if (
                sub.attachments_three &&
                Array.isArray(sub.attachments_three)
              ) {
                sub.attachments_three = JSON.stringify(sub.attachments_three);
              }
              if (sub.sound_record && Array.isArray(sub.sound_record)) {
                sub.sound_record = JSON.stringify(sub.sound_record);
              }
              handleApprove(sub);
            }
          );
        }
      });
      return JSON.stringify(content);
    }
    function handleApprove(sub) {
      const responsibilityMap = {
        market_design: "0",
        factory_category: "1",
        shipping_damage_category: "2"
      };
      let names = [],
        nos = [];
      userList.value.forEach(item => {
        if (
          isPeek(sub.brand_first_id, item.categoryCodes) &&
          isPeek(sub.bases, item.base) &&
          isPeek(
            sub.liability_judgment,
            responsibilityMap[item.responsibility]
          ) &&
          isPeek(sub.improvement_type, item.refineType) &&
          item.assigneeNo
        ) {
          let assignee = item.assignee.split(",");
          let assigneeNo = item.assigneeNo.split(",");
          if (
            item.flowNodeId == "Activity_1e27fgg" &&
            route.path.indexOf("qualityFeedback/myStart") != -1
          ) {
            // 问题处理
            names.push(...assignee);
            nos.push(...assigneeNo);
          }
        }
      });
      if (route.path.indexOf("qualityFeedback/myStart") != -1) {
        // 问题处理
        sub.prob_handler = names.join(",");
        sub.prob_handler_no = nos.join(",");
      }
    }
    function toViewFiles(alias) {
      ImagePreview({
        images: [filesUrl.value[alias]],
        closeable: true
      });
    }
    function getTypeName(value, alias) {
      const item = mtdsDicList.value[alias].find(item => item.code === value);
      return item ? item.name : "";
    }
    async function initCondition() {
      dicList.value = await getDicData();
      mtdsDicList.value = await getMtdsDicData(
        "category,orderCategory,orderType,productCategory"
      );
    }
    // 制造选中板件数据
    async function getFlowQueryInfo() {
      let subFormOne = JSON.parse(JSON.stringify(subForm));
      let idx = null;
      if (
        mainInfoForm.value.formData.some((item, index) => {
          if (
            item.dyfo_special_apply.production_order_contract_no ==
            flowQueryOb.value.orderSelfNum
          ) {
            idx = index;
            return true;
          } else {
            return false;
          }
        })
      ) {
        // 已经存在合同自编号
        let subFormContent =
          mainInfoForm.value.formData[idx].dyfo_special_apply
            .sub_dyfo_installation_feedback;
        await batchSubInitHandle(subFormOne, subFormContent);
      } else {
        // 不存在合同自编号
        await getProductOrder(
          subFormOne.dyfo_special_apply,
          flowQueryOb.value.orderSelfNum
        );
        mainInfoForm.value.formData.push(
          await batchNewSubInitHandle(subFormOne)
        );
      }
    }
    // 处理新子表的数据
    async function batchNewSubInitHandle(main) {
      let subItem = main.dyfo_special_apply.initData.dyfo_installation_feedback;
      main.dyfo_special_apply.production_order_contract_no =
        flowQueryOb.value.orderSelfNum;
      main.dyfo_special_apply.applicants =
        currentUserInfo.loginUserCategory == "IDENTITY_PROXY"
          ? ""
          : userName.value;
      main.dyfo_special_apply.phone =
        currentUserInfo.loginUserCategory == "IDENTITY_PROXY"
          ? currentUserInfo.mobile.slice(2)
          : currentUserInfo.mobile;
      main.dyfo_special_apply.application_dt = dayjs(new Date()).format(
        "YYYY-MM-DD HH:mm:ss"
      );
      flowQueryOb.value.data.forEach(async item => {
        let sub = {
          ...subItem,
          attachments: item.defectAttach,
          attachments_three: item.boardLabelAttach,
          board_UPI: item.itemCode,
          production_order_contract_no: item.productionOrderContractNo,
          special_apply:
            isWujin(item) || pageType.value == "SPECIAL_APPLY"
              ? 1
              : getSpecialApply(main.dyfo_special_apply),
          shi_wujin: isWujin(item) ? "1" : "0"
        };
        // TODO: 如果是五金件，不调用此接口
        if (!isWujin(item)) {
          await getBoardInfo(sub, main);
        } else {
          setWujinInfo(sub, item);
        }
        main.dyfo_special_apply.sub_dyfo_installation_feedback.push(sub);
      });
      return main;
    }
    // 处理子表的数据
    async function batchSubInitHandle(main, subFormContent) {
      let subItem = main.dyfo_special_apply.initData.dyfo_installation_feedback;
      await flowQueryOb.value.data.forEach(async item => {
        if (subFormContent.some(i => i.board_UPI == item.itemCode)) {
          Notify({
            type: "danger",
            message: "该板件已存在，请勿重复添加!"
          });
        } else {
          let sub = {
            ...subItem,
            attachments: item.defectAttach,
            attachments_three: item.boardLabelAttach,
            board_UPI: item.itemCode,
            production_order_contract_no: item.productionOrderContractNo,
            special_apply: getSpecialApply(main.dyfo_special_apply)
          };
          if (!isWujin(item)) {
            await getBoardInfo(sub);
          }
          subFormContent.push(sub);
        }
      });
    }
    /**
     *若当前登录账号为集团账号，则“是否申请遗留” 不显示，默认“否”

     *当前登录的账号非集团账号（如经销商账号、外部安装工白名单）

     *①获取到的工厂合同自编号 【是否遗留单=否】，则是否申请遗留 显示，默认空，由安装工判断选择

     *②若获取到的工厂合同自编号 【是否遗留单=是】，则“是否申请遗留” 不显示，默认“否”
     * @param submain
     */
    function getSpecialApply(submain) {
      if (pageType.value == "SPECIAL_APPLY") return 1;
      if (isOppein.value) {
        return 0;
      } else if (submain.special_apply == 1) {
        return 0;
      } else {
        return null;
      }
    }
    async function selectChange(
      productCategory,
      category,
      itemRange,
      sub,
      val
    ) {
      handleField(val, "liability_judgment");
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      await getClassifyLeaveDic(productCategory, category, itemRange);
      isLoading.clear();
      sub.phenom_judgment = "";
      const label = dicList.value.responseCategory.find(
        item => item.value == val
      ).label;
      sub.liability_judgment_desc = label;
      vm.proxy.$forceUpdate();
    }

    function handleChangePhoneJudgment(val, sub, form) {
      handleField(val, "phenom_judgment");

      const _list = getClassifyLeaveOne(
        form.dyfo_special_apply.product_category,
        sub.brand_first_id,
        sub.liability_judgment
      );
      const label = _list.find(item => item.value == val).label;
      sub.phenom_judgment_desc = label;
    }
    function getDicOne(productCategory, category, itemRange) {
      return getClassifyLeaveOne(productCategory, category, itemRange);
      // return dicList.value.appearanceCategory
    }
    function handleField(value, alias) {
      mainInfoForm.value.formData.forEach(main => {
        if (
          main.dyfo_special_apply &&
          main.dyfo_special_apply.sub_dyfo_installation_feedback
        ) {
          main.dyfo_special_apply.sub_dyfo_installation_feedback.forEach(
            sub => {
              if (sub[alias] === "" || sub[alias] === null) {
                sub[alias] = value;
              }
            }
          );
        }
      });
      getFillList();
    }
    function getFillList() {
      if (mainInfoForm.value.formData && mainInfoForm.value.formData.length) {
        let sub =
          mainInfoForm.value.formData[0].dyfo_special_apply
            .sub_dyfo_installation_feedback;
        if (sub.length > 0) {
          fillList.value.forEach(item => {
            item.value = sub[0][item.name];
          });
        }
      }
    }
    function setFillList(sub) {
      fillList.value.forEach(item => {
        if (sub[item.name] === "" || sub[item.name] === null) {
          sub[item.name] = item.value;
        }
      });
    }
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
    onMounted(async () => {
      await initCondition();
      // await navigateTo();
      if (route.query.draftId) {
        await getDraftDetail();
        getFillList();
      }
    });
    return {
      pageType,
      title,
      activeNames,
      dicList,
      filesUrl,
      draftId,
      formContent,
      loginUserCategory,

      showSpecial,
      hasSpecial,
      isWujinInForm,
      validatorRule,
      toViewFiles,
      handleCollapse,
      navigateTo,
      handleScan,
      getBoardInfo,
      deleteBoard,
      goBack,
      onSaveDraft,
      onSubmit,
      selectChange,
      getDicOne,
      handleChangePhoneJudgment,
      handleField,
      isWujinSub,
      loading,
      checkInput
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
    margin-bottom: 80px;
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
