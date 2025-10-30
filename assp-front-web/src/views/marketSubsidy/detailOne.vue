<template>
  <el-main class="activity-page">
    <div style="min-width:1080px; margin: 0px auto 0; background-color: #fff;">
      <h4>1、设置基本属性</h4>
      <el-form
        v-form
        ref="form"
        :model="form"
        :rules="rules"
        label-width="150px"
        onSubmit="return false"
        size="mini"
        v-if="!disabled"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="补贴制度项目名称" prop="projectName">
              <el-input v-model="form.projectName" v-if="!isView"></el-input>
              <span v-else>{{ form.projectName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="所属年份" prop="year">
              <el-select
                v-model="form.year"
                placeholder="请选择所属年份"
                v-if="!isView"
                :disabled="action !== 'add'"
              >
                <el-option
                  v-for="year in yearList"
                  :label="year.label"
                  :value="year.value"
                  :key="year.value"
                ></el-option>
              </el-select>
              <span v-else>{{ form.year }}</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="所属事业部" prop="classifyCode">
              <el-select
                v-model="form.classifyCode"
                placeholder="请选择所属事业部"
                v-if="!isView"
                :disabled="action !== 'add'"
                @change="changeClassify"
              >
                <el-option
                  v-for="classify in classifyList"
                  :label="classify.name"
                  :value="classify.belongMarketClassify"
                  :key="classify.id"
                ></el-option>
              </el-select>
              <span v-else>{{ form.classifyName }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="补贴类型" prop="type">
              <el-select
                v-model="form.type"
                @change="onTypeChange"
                placeholder="请选择补贴类型"
                v-if="!isView"
                :disabled="action !== 'add'"
              >
                <el-option
                  v-for="butieType in butieTypeList"
                  :label="butieType.businessTypeName"
                  :value="butieType.businessType"
                  :key="butieType.id"
                ></el-option>
              </el-select>
              <span v-else>{{ form.typeName }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="所属流程" prop="defKey">
              <el-select
                v-model="form.defKey"
                placeholder="请选择所属流程"
                v-if="!isView"
                @change="onFlowChange"
                :disabled="action !== 'add'"
              >
                <template v-if="action === 'add'">
                  <el-option
                    v-for="flow in flowList"
                    :label="flow.flowDefName"
                    :value="flow.flowDefKey"
                    :key="flow.flowDefKey + Math.random() + ''"
                  ></el-option>
                </template>
                <template v-else>
                  <el-option
                    v-for="flow in relationshipLists"
                    :label="flow.flowDefName"
                    :value="flow.flowDefKey"
                    :key="flow.flowDefKey + Math.random() + ''"
                  ></el-option>
                </template>
              </el-select>
              <span v-else>{{ filterDefKey(form.defKey) }}</span>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="12">
            <el-form-item label="版本号">
              <el-input
                v-model="form.versionNo"
                disabled
                v-if="!isView"
              ></el-input>
              <span v-else>{{ form.versionNo }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="版本时效" prop="startDt">
              <el-date-picker
                v-model="versionDate"
                type="datetimerange"
                range-separator="至"
                start-placeholder="开始日期"
                end-placeholder="结束日期"
                format="yyyy-MM-dd HH:mm"
                value-format="yyyy-MM-dd HH:mm"
                @change="onDateChange"
                v-if="!isView"
              >
              </el-date-picker>
              <span v-else>{{ `${form.startDt} 至 ${form.endDt}` }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="是否关联备案" prop="needForRecord">
              <el-select
                v-model="form.needForRecord"
                placeholder="请选择是否关联备案"
                :disabled="form.type === 4"
                v-if="!isView"
              >
                <el-option
                  v-for="boolean in booleanList"
                  :label="boolean.label"
                  :value="boolean.value"
                  :key="boolean.value"
                ></el-option>
              </el-select>
              <span v-else>{{ form.needForRecord === "1" ? "是" : "否" }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="12"
            ><el-form-item label="填报主体" prop="fillType">
              <el-select
                v-model="form.fillType"
                placeholder="请选择填报主体"
                v-if="!isView"
              >
                <el-option
                  v-for="boolean in fillTypeList"
                  :label="boolean.label"
                  :value="boolean.value"
                  :key="boolean.value"
                ></el-option>
              </el-select>
              <span v-else>{{ transfer(form.fillType, fillTypeList) }}</span>
            </el-form-item></el-col
          >
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-form-item label="内容描述" prop="content">
              <op-editor
                id="zhidu"
                v-model="form.content"
                :isClear="isClear"
                v-if="!isView && !disabled"
              ></op-editor>
              <div class="w-e-text" v-else v-html="form.content"></div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-form-item label="相关制度文件" prop="attachments">
              <op-file-upload
                appCode="ASSP"
                subAppCode="ASSPPC001"
                sysPlatForm="ASSP"
                businessType="Public"
                v-model="form.attachments"
                size="small"
                :isDelete="!isView"
                :isUpload="!isView"
              ></op-file-upload>
            </el-form-item>
          </el-col>
        </el-row>
        <div v-if="isShowCaiwu && form.type" class="bpmConfigList">
          <div class="bpmTitle">
            <h4 class="title">财务对接配置</h4>
            <el-button
              v-if="form.type && !isView"
              type="primary"
              size="mini"
              @click="onAddBpm"
              >增加</el-button
            >
          </div>
          <el-table :data="form.bpmConfList" border style="width: 100%;">
            <el-table-column
              prop="typeName"
              label="补贴类型"
              width="150"
            ></el-table-column>
            <el-table-column
              width="200"
              v-if="form.type != 11"
              key="confClassifyCode"
            >
              <template slot="header">
                <span
                  v-if="computedRequired('confClassifyCode')"
                  style="color:red;"
                  >*</span
                >
                归属事业部
              </template>
              <template slot-scope="scope">
                <el-form-item
                  :prop="`bpmConfList.${scope.$index}.confClassifyCode`"
                  :rules="rules.confClassifyCode"
                  v-if="!isView"
                >
                  <el-select
                    v-model="scope.row.confClassifyCode"
                    filterable
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in ucDicData['ROOT_market_classify']"
                      :label="item.label"
                      :value="item.value"
                      :key="item.id"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <span v-else>{{
                  getLabelByDic(
                    ucDicData["ROOT_market_classify"],
                    scope.row.confClassifyCode
                  )
                }}</span>
              </template>
            </el-table-column>
            <el-table-column v-if="computedClassifyShow()">
              <template slot="header">
                <span
                  v-if="computedRequired('subsidyClassify')"
                  style="color:red;"
                  >*</span
                >
                补贴分类
              </template>
              <template slot-scope="scope" v-if="form.type != 12">
                <el-form-item
                  label=""
                  :prop="`bpmConfList.${scope.$index}.subsidyClassify`"
                  :rules="rules.subsidyClassify"
                  v-if="!isView"
                >
                  <el-select
                    v-model="scope.row.subsidyClassifyCode"
                    multiple
                    filterable
                    placeholder="请选择"
                  >
                    <el-option
                      v-for="item in ucDicData[
                        'ROOT_ASSP_common_subsidy_classify'
                      ]"
                      :label="item.label"
                      :value="item.value"
                      :key="item.value"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <span v-else>{{ scope.row.subsidyClassify }}</span>
              </template>
            </el-table-column>
            <el-table-column v-if="computedProjectShow()">
              <template slot="header">
                <el-tooltip
                  :disabled="!budgetYear"
                  class="item"
                  effect="dark"
                  content="项目只能被选中一次"
                  placement="top-start"
                >
                  <div class="elTooltipSection">
                    <el-icon slot="content" class="el-icon-question"></el-icon>
                    <span
                      v-if="computedRequired('subsidyProject')"
                      style="color:red;"
                      >*</span
                    >
                  </div>
                </el-tooltip>
                补贴项目
              </template>
              <template slot-scope="scope">
                <el-form-item
                  label=""
                  :prop="`bpmConfList.${scope.$index}.subsidyProject`"
                  :rules="rules.subsidyProject"
                  v-if="!isView"
                >
                  <el-select
                    v-model="scope.row.subsidyProjectCode"
                    multiple
                    filterable
                    placeholder="请选择"
                    @change="selectedSubsidyProjectCode"
                    @remove-tag="removeSubsidyProjectCode"
                  >
                    <el-option
                      v-for="item in ucDicData[
                        'ROOT_ASSP_common_subsidy_project'
                      ]"
                      :label="item.label"
                      :value="item.value"
                      :key="item.value"
                      :disabled="item.disabled"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <span v-else>{{ scope.row.subsidyProject }}</span>
              </template>
            </el-table-column>
            <el-table-column v-if="computedAccordingShow()">
              <template slot="header">
                <el-tooltip
                  :disabled="!budgetYear"
                  class="item"
                  effect="dark"
                  content="附件依据：针对一、二、广东事业部经销商发起标准品活动类补贴，若需经销商下单依据，系统支持获取单据信息并保存在表单，无需手动上传下单附件"
                  placement="top-start"
                >
                  <div class="elTooltipSection">
                    <el-icon slot="content" class="el-icon-question"></el-icon>
                    <span style="color:red;">*</span>
                  </div>
                </el-tooltip>
                附件依据
              </template>
              <template slot-scope="scope">
                <el-form-item
                  label=""
                  :prop="`bpmConfList.${scope.$index}.attachmentBasis`"
                  :rules="rules.attachmentBasis"
                  v-if="!isView"
                >
                  <el-select
                    v-model="scope.row.attachmentBasis"
                    placeholder="请选择"
                  >
                    <el-option label="无" value="无"></el-option>
                    <el-option
                      label="标准品需下单依据"
                      value="标准品需下单依据"
                    ></el-option>
                  </el-select>
                </el-form-item>
                <span v-else>{{ scope.row.attachmentBasis }}</span>
              </template>
            </el-table-column>
            <el-table-column width="150">
              <template slot="header">
                <span v-if="computedRequired('undertake')" style="color:red;"
                  >*</span
                >
                是否当年承担
              </template>
              <template slot-scope="scope">
                <el-form-item
                  label=""
                  :prop="`bpmConfList.${scope.$index}.undertake`"
                  :rules="rules.undertake"
                  required
                  v-if="!isView"
                >
                  <el-select
                    disabled
                    v-model="scope.row.undertake"
                    placeholder="请选择"
                  >
                    <el-option label="是" value="1"></el-option>
                    <el-option label="否" value="0"></el-option>
                  </el-select>
                </el-form-item>
                <span v-else>{{
                  scope.row.undertake === "1" ? "是" : "否"
                }}</span>
              </template>
            </el-table-column>
            <el-table-column>
              <template slot="header">
                <el-tooltip
                  class="item"
                  effect="dark"
                  content="请严格按补贴制度规定的“补贴总额度”填入，事业部将按此额度进行管控。"
                  placement="top-start"
                >
                  <div class="elTooltipSection">
                    <el-icon slot="content" class="el-icon-question"></el-icon>
                    <span
                      v-if="computedRequired('projectBudget')"
                      style="color:red;"
                      >*</span
                    >
                  </div>
                </el-tooltip>
                补贴项目预算(元)
              </template>
              <template slot-scope="scope">
                <el-form-item
                  label=""
                  :prop="`bpmConfList.${scope.$index}.projectBudget`"
                  :rules="rules.projectBudget"
                  v-if="!isView"
                >
                  <el-input
                    v-model="scope.row.projectBudget"
                    placeholder="请输入"
                  >
                  </el-input>
                </el-form-item>
                <span v-else>{{ scope.row.projectBudget }}</span>
              </template>
            </el-table-column>
            <el-table-column>
              <template slot="header">
                <span v-if="computedRequired('materialCode')" style="color:red;"
                  >*</span
                >
                费用物料
              </template>
              <template slot-scope="scope">
                <el-form-item
                  label=""
                  :prop="`bpmConfList.${scope.$index}.materialCode`"
                  :rules="rules.materialCode"
                >
                  <el-input
                    @click.native="openMaterial(scope.$index)"
                    v-if="!isView"
                    v-model="scope.row.materialName"
                    placeholder="请选择费用物料"
                    type="text"
                    readonly="readonly"
                    suffix-icon="el-icon-s-goods"
                    class="material"
                  ></el-input>
                  <span v-else>{{ scope.row.materialName }}</span>
                </el-form-item>
              </template>
            </el-table-column>
            <template v-if="showBenifit()">
              <el-table-column width="220">
                <template slot="header">
                  <span
                    v-if="computedRequired('benefitDeptName')"
                    style="color:red;"
                    >*</span
                  >
                  收益承担部门
                </template>
                <template slot-scope="scope">
                  <el-form-item
                    label=""
                    :prop="`bpmConfList.${scope.$index}.benefitDeptName`"
                    :rules="rules.benefitDeptName"
                  >
                    <el-input
                      @click.native="openBenefitDept(scope.$index)"
                      v-if="!isView"
                      v-model="scope.row.benefitDeptName"
                      placeholder="请选择收益承担部门"
                      type="text"
                      readonly="readonly"
                      suffix-icon="el-icon-s-ticket"
                      class="material"
                    ></el-input>
                    <span v-else>{{ scope.row.benefitDeptName }}</span>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column width="150">
                <template slot="header">
                  收益承担部门编码
                </template>
                <template slot-scope="scope">
                  <el-form-item
                    label=""
                    :prop="`bpmConfList.${scope.$index}.benefitDeptCode`"
                  >
                    <span>{{ scope.row.benefitDeptCode }}</span>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column width="150">
                <template slot="header">
                  <span v-if="computedRequired('benefitOrgId')" style="color:red;"
                    >*</span
                  >
                  承担部门组织
                </template>
                <template slot-scope="scope">
                  <el-form-item
                    label=""
                    :prop="`bpmConfList.${scope.$index}.benefitOrgId`"
                    :rules="rules.benefitOrgId"
                  >
                    <span>{{ scope.row.benefitOrgName }}</span>
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column width="150">
                <template slot="header">
                  承担部门组织编码
                </template>
                <template slot-scope="scope">
                  <el-form-item
                    label=""
                    :prop="`bpmConfList.${scope.$index}.benefitOrgCode`"
                  >
                    <span>{{ scope.row.benefitOrgCode }}</span>
                  </el-form-item>
                </template>
              </el-table-column>
            </template>
            <el-table-column
              v-if="
                form.type && !isView && (form.type == 11 || form.type == 12)
              "
              label="操作"
              width="150"
              align="center"
              fixed="right"
            >
              <template slot-scope="scope">
                <el-button
                  type="text"
                  size="small"
                  v-if="
                    scope.row.type == 'YXBT_TY' ||
                      scope.row.type == 'YXBT_TY_WB'
                  "
                  @click="onAddRowBpm(scope)"
                  >复制</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  v-if="form.bpmConfList.length > 1"
                  @click="onDeleteBpm(scope.$index)"
                  >删除</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form>
      <div v-if="action !== 'audit'" class="bottom-wrap">
        <div class="left">
          <span v-if="isView">{{ statusList[form.status] }}</span>
        </div>
        <div class="center">
          <template v-if="action !== 'view' && action !== 'audit'">
            <!-- <el-button
              type="primary"
              v-if="action === 'audit'"
              @click="onAudit"
              :disabled="disabled"
              >审核</el-button
            > -->
            <el-button
              type="primary"
              @click="next()"
              :disabled="disabled"
              v-if="filterHandleStep()"
              >下一步</el-button
            >
            <el-button
              type="primary"
              @click="next('save')"
              :disabled="disabled"
              v-else
              >保存</el-button
            >
          </template>
        </div>
        <div class="right">
          <el-button
            v-if="isView"
            type="text"
            @click="onShowApproveList({ isCompare: true })"
            >查看审批记录</el-button
          >
        </div>
      </div>
    </div>
    <approve-list ref="ApproveList" :list="form.approveList"></approve-list>
    <audit-form
      v-if="action === 'audit'"
      :data="form"
      @onShowApproveList="onShowApproveList"
      ref="AuditForm"
    ></audit-form>
    <k3-material
      ref="K3Material"
      :loading="loading"
      :pageBean.sync="pageK3"
      @getK3MaterialList="getK3MaterialList"
      @onMaterialSelect="onMaterialSelect"
      :tableList="materialNameList"
    ></k3-material>
    <benefit-org
      ref="BenefitOrg"
      :loading="orgLoading"
      :pageBean.sync="pageOrg"
      @getK3OrgList="getK3OrgList"
      @onBenefitOrgChange="onBenefitOrgChange"
      :tableList="benefitOrgList"
    ></benefit-org>
    <benefit-dept
      ref="BenefitDept"
      :loading="deptLoading"
      :pageBean.sync="pageDept"
      @getK3DepartmentList="getK3DepartmentList"
      @onBenefitDepChange="onBenefitDepChange"
      :tableList="benefitDeptList"
    ></benefit-dept>
  </el-main>
</template>
<script>
import { classifyMap } from "./constract/newClassifyMap";

import { OpFileUpload } from "@oppein/oppein-component";
import EipAttachment from "@/components/eipControl/EipAttachment.vue";
import EipUserSelector from "@/components/eipControl/selector/EipUserSelector.vue";
import utils from "@/utils.js";
import req from "@/request.js";
import OpEditor from "./components/OpEditor";
import AuditForm from "./components/AuditForm";
import ApproveList from "./components/ApproveList";
import K3Material from "./components/K3MaterialList";
import BenefitOrg from "./components/BenefitOrgList";
import BenefitDept from "./components/BenefitDeptList";
import _uniqBy from "lodash/uniqBy";
import K3 from "@/api/k3";
import PageBus from "@/components/eipControl/bus/PageBus.js";
import ucApi from "@/api/uc";

import { defineComponent } from "vue-demi";
export default defineComponent({
  name: "one",
  props: [],
  components: {
    OpFileUpload,
    EipAttachment,
    OpEditor,
    AuditForm,
    ApproveList,
    EipUserSelector,
    K3Material,
    BenefitOrg,
    BenefitDept
  },
  directives: {
    // 表单指令，会在表单的vue实例上添加一个map，用以存放数学运算的表达式
    form: {
      bind: function(el, binding, vnode) {
        const inst = vnode.context;
        // eslint-disable-next-line no-prototype-builtins
        if (inst && !inst.hasOwnProperty("watchMap")) {
          inst["watchMap"] = new Map();
        }
      }
    }
  },
  computed: {
    budgetYear() {
      return this.form.year ? Number(this.form.year) >= 2024 : false;
    }
  },
  data() {
    var validateAmount = (rule, value, callback) => {
      if (!this.budgetYear) {
        callback();
        return;
      }
      if (value === "") {
        callback(new Error("请输入补贴预算总额"));
      } else if (!/^\d+(\.\d{1,2})?$/.test(value)) {
        callback(new Error("请输入数字最多2位小数"));
      } else if (value < 0) {
        callback(new Error("不能输入负数"));
      } else {
        callback();
      }
    };
    return {
      active: 0,
      action: "",
      isShowCaiwu: true,
      loading: false,
      isView: false,
      disabled: false,
      orgLoading: false,
      deptLoading: false,
      permission: {},
      ucDicData: {},
      remark: "",
      form: {
        projectName: "", // 补贴项目名称
        year: "", // 所属年份
        type: "", // 补贴类型(3:广告补贴4:样品补贴,5:装修补贴)
        typeName: "", // 类型名称
        classifyCode: "", // 所属事业部code
        classifyName: "", // 所属事业部
        versionNo: "", // 版本号
        startDt: "", // 版本开始时间
        endDt: "", // 版本结束时间
        attachments: [], // 相关制度文件
        documentType: "", // 单据类型
        financialAuditAccount: "", // 财务审核人工号
        materialCode: "", // 费用物料编码
        materialName: "", // 费用物料名称
        benefitDeptCode: "", // 收益/承担部门编码
        benefitDeptName: "", // 收益/承担部门
        benefitOrgCode: "", // 收益/承担组织编码
        benefitOrgName: "", // 收益/承担组织
        undertake: "", // 是否当年承担
        handleDeptId: "", // 经办部门
        benefitOrgId: "", // 收益/承担组织id
        content: "", // 内容描述
        needForRecord: "", // 是否关联备案
        fillType: "", // 填报主体
        defKey: "", // 流程key
        formKey: "", // 表单key
        isMain: "Y", // 是否主版本
        bpmConfList: []
      },
      // bpmConfig: {
      //   id: "",
      //   projectId: "",
      //   type: 9,
      //   typeName: "样品补贴",
      //   undertake: null,
      //   materialCode: "",
      //   materialName: "",
      //   financialAuditAccount: "",
      //   financialAuditName: "",
      //   benefitOrgCode: "",
      //   benefitOrgId: "",
      //   benefitOrgName: "",
      //   benefitDeptCode: "",
      //   benefitDeptName: "",
      //   confClassifyCode: "" // 归属事业部，这个字段主要用于事业部品类融合
      // },
      versionDate: [], // 版本时效
      isClear: false, // 富文本清除
      fillTypeList: [
        {
          label: "按商场",
          value: 1
        },
        {
          label: "按门店",
          value: 2
        }
        // {
        //   label: "按门店/商场",
        //   value: 3
        // }
      ],
      yearList: [
        {
          label: new Date().getFullYear() - 1 + "",
          value: new Date().getFullYear() - 1 + ""
        },
        {
          label: new Date().getFullYear() + "",
          value: new Date().getFullYear() + ""
        },
        {
          label: new Date().getFullYear() + 1 + "",
          value: new Date().getFullYear() + 1 + ""
        }
      ],
      relationshipLists: [], // 关系维护列表
      classifyList: [], // 所属事业部列表
      flowList: [], // 所属流程
      booleanList: [
        {
          label: "是",
          value: "1"
        },
        {
          label: "否",
          value: "0"
        }
      ],
      butieTypeList: [],
      handleDeptList: [
        {
          value: "1",
          label: "橱柜内务部"
        }
      ],
      materialNameList: [], // 物料列表
      benefitOrgList: [], // K3组织列表
      benefitDeptList: [], //  K3 部门列表
      statusList: ["草稿", "待确认", "已审批", "待审批", "被驳回"],
      pageK3: {
        pageNo: 1,
        pageSize: 5
      },
      pageOrg: {
        pageNo: 1,
        pageSize: 5
      },
      pageDept: {
        pageNo: 1,
        pageSize: 5
      },
      rules: {
        projectName: [
          { required: true, message: "请输入补贴项目名称", trigger: "blur" },
          { min: 1, max: 30, message: "长度在 30 个字符内", trigger: "blur" }
        ],
        attachments: [
          // { required: true, message: "请上传相关制度文件", trigger: "blur" }
        ],
        year: [
          { required: true, message: "请选择所属年份", trigger: "change" }
        ],
        classifyCode: [
          { required: true, message: "请选择所属事业部", trigger: "change" }
        ],
        confClassifyCode: [
          { required: true, message: "请选择归属事业部", trigger: "change" }
        ],
        attachmentBasis: [
          { required: true, message: "请选择附件依据", trigger: "change" }
        ],
        type: [
          { required: true, message: "请选择补贴类型", trigger: "change" }
        ],
        defKey: [
          { required: true, message: "请选择所属流程", trigger: "change" }
        ],
        startDt: [
          { required: true, message: "请选择版本时效", trigger: "change" }
        ],
        needForRecord: [
          { required: true, message: "请选择是否关联备案", trigger: "change" }
        ],
        fillType: [
          { required: true, message: "请选择填报主体", trigger: "change" }
        ],
        undertake: [
          { required: true, message: "请选择专项承担", trigger: "change" }
        ],
        materialCode: [
          { required: true, message: "请选择费用物料", trigger: "change" }
        ],
        benefitDeptName: [
          { required: true, message: "请选择收益承担部门", trigger: "change" }
        ],
        // benefitOrgId: [
        //   { required: true, message: "请选择承担部门组织", trigger: "change" }
        // ],
        materialName: [
          { required: true, message: "请选择物料名称", trigger: "change" }
        ],
        projectBudget: [
          {
            required: true,
            trigger: "change",
            validator: validateAmount
          }
        ]
      }
    };
  },
  watch: {
    "form.year"(val, oldVal) {
      if (val && oldVal) {
        // 只有在切换年份时清空值，第一次进来时不用清空值
        this.form.classifyCode = "";
        this.form.type = "";
        this.form.needForRecord = "";
      }
      this.maintainRelationship();
    },
    "form.classifyCode"(val) {
      if (val) {
        this.onClassifyChange(val);
      }
    },
    "form.type"(val) {
      this.$emit("onTypeChange", val);
      this.isShowCaiwu = val == 14 ? false : true;
      if (val) {
        // 填充项目id
        // if (this.form.id) {
        //   this.bpmConfig.projectId = this.form.id;
        //   this.bpmConfig.id = this.form.id;
        // }
        const butieType = this.butieTypeList.find(_b => _b.businessType == val);
        if (butieType) {
          this.form.typeName = butieType.businessTypeName;
          this.form.type = val;
          let bpmConfList = JSON.parse(butieType.prop1 || `[]`);
          if (
            !this.$route.query.id ||
            !Array.isArray(this.form.bpmConfList) ||
            !this.form.bpmConfList.length
          ) {
            this.form.bpmConfList = bpmConfList.map(item => {
              // TODO: 这里有问题，没有所谓主版本修改的概念，这里的逻辑后续要检查一下
              if (this.action == "add" || this.form.isMain == "Y") {
                // 新增 || 主版本
                item.undertake = "1";
              }
              if (this.form.type == 11) {
                item.confClassifyCode = this.form.classifyCode;
              }
              return item;
            });
          }
        }

        // 存在项目id的时候回填进去
        this.form.bpmConfList = this.form.bpmConfList.map(bpm => {
          if (this.form.id) {
            if (!bpm.id) bpm.id = this.form.id;
            if (!bpm.projectId) bpm.projectId = this.form.id;
          }
          return bpm;
        });
      }
    }
  },

  methods: {
    onAddRowBpm(scope) {
      let row = { ...scope.row };
      row.id = "";
      this.form.bpmConfList.splice(scope.$index, 0, row);
    },
    onAddBpm() {
      const butieType = this.butieTypeList.find(
        _b => _b.businessType == this.form.type
      );
      if (butieType) {
        let bpmConfList = JSON.parse(butieType.prop1 || `[]`);
        bpmConfList.map(item => {
          // 新增 || 主版本
          item.undertake = "1";
          if (this.form.type == 11) {
            item.confClassifyCode = this.form.classifyCode;
          }
          return item;
        });
        this.form.bpmConfList = this.form.bpmConfList.concat(bpmConfList);
      } else {
        this.$message.info("找不到对应的BPM信息，请联系开发者");
      }
    },
    computedProjectShow() {
      return ["11", "12"].some(i => i == this.form.type);
    },
    computedAccordingShow() {
      return (
        ["12"].some(i => i == this.form.type) &&
        ["OP-YG0", "OP-CG0", "OP-GD0"].some(i => i == this.form.classifyCode)
      );
    },
    computedClassifyShow() {
      return ["11"].some(i => i == this.form.type);
    },

    onDeleteBpm(index) {
      this.form.bpmConfList.splice(index, 1);
    },
    computedRequired(prop) {
      if (prop === "projectBudget" && !this.budgetYear) return false;
      return (
        this.rules[prop] &&
        this.rules[prop].some(_ => {
          return _.required;
        })
      );
    },
    // 回显所属流程name
    filterDefKey(value) {
      let name;
      if (value) {
        this.relationshipLists.map(item => {
          if (value === item.flowDefKey) {
            name = item.flowDefName;
          }
        });
      }
      return name;
    },
    transfer(val, arr) {
      const index = arr.findIndex(item => {
        return item.value === val;
      });
      if (index > -1) return arr[index].label;
    },
    next(type) {
      this.$refs["form"].validate(async valid => {
        if (valid && this.checkDuplicateSubsidyProjects()) {
          this.onSubmitForm(type);
        } else if (!this.checkDuplicateSubsidyProjects()) {
          this.$message.error("同一补贴项目不能配置多个！");
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    },
    onShowApproveList(params = {}) {
      this.$refs.ApproveList.onShow(
        Object.assign({ id: this.form.id }, params)
      );
    },
    getLabelByDic(dic, arr) {
      return dic
        .reduce((prev, cur) => {
          if (arr.includes(cur.value)) prev.push(cur.label);
          return prev;
        }, [])
        .join(",");
    },
    onSubmitForm(type) {
      let url = window.context.portal + "/assp/subsidiesProject/v1/save";
      const form = utils.deepClone(this.form);
      form.attachments.map(item => {
        item.name = item.filename;
      });
      form.attachments = JSON.stringify(form.attachments);
      // 补贴分类，补贴项目，字典数组转字符串，字典翻译中文转字符串 --start
      form.bpmConfList.map(bpm => {
        const subsidyClassifyArr = utils.deepClone(
          bpm.subsidyClassifyCode || []
        );
        const subsidyProjectArr = utils.deepClone(bpm.subsidyProjectCode || []);
        bpm.subsidyClassifyCode = subsidyClassifyArr.join(",");
        bpm.subsidyProjectCode = subsidyProjectArr.join(",");
        bpm.subsidyClassify = this.getLabelByDic(
          this.ucDicData.ROOT_ASSP_common_subsidy_classify,
          subsidyClassifyArr
        );
        bpm.subsidyProject = this.getLabelByDic(
          this.ucDicData.ROOT_ASSP_common_subsidy_project,
          subsidyProjectArr
        );
      });
      // 补贴分类，补贴项目，字典数组转字符串，字典翻译中文转字符串 --end
      if (form.formData) delete form.formData;
      if (form.approveList) delete form.approveList;
      this.disabled = true;
      req.post(url, form).then(res => {
        this.disabled = false;
        if (res.data.status) {
          PageBus.$emit("listPage");
          const query = Object.assign(this.$route.query, {
            formKey: this.form.formKey,
            id: res.data.data.id
          });
          if (type) {
            this.$message.success("保存成功");
            this.$router.replace({
              name: "marketSubsidyList"
            });
          } else {
            this.$message.success("提交成功");
            this.$router.push({
              path: `/marketSubsidyDetail/${this.action}/two/two`,
              query
            });
          }
        }
      });
    },
    //关闭窗口
    close(isDelay) {
      let _me = this;
      if (isDelay) {
        setTimeout(function() {
          _me.$router.go(-1);
          _me.disabled = false;
        }, 2000);
      } else {
        _me.$router.go(-1);
        _me.disabled = false;
      }
      // start 关闭 路由 tag
      let crumbsList = JSON.parse(sessionStorage.getItem("crumbsList"));
      let list = crumbsList.filter(item => {
        return item.path != "/marketSubsidyDetail/add/one";
      });
      sessionStorage.setItem("crumbsList", JSON.stringify(list));
      // end 关闭 路由 tag
    },
    // 获取维护关系
    maintainRelationship() {
      if (!this.form.year) return;
      const postData = {
        groupRelation: "AND",
        params: {},
        querys: [
          {
            property: "YEAR",
            value: this.form.year,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          },
          {
            property: "TYPE",
            value: 1,
            group: "main",
            operation: "EQUAL",
            relation: "AND"
          }
        ],
        sorter: [
          {
            direction: "ASC",
            property: "id"
          }
        ]
      };
      this.$store
        .dispatch("subsidyMarketing/shopFlowSelectListJson2", postData)
        .then(res => {
          if (res.status === 200) {
            this.relationshipLists = res.data.rows;
            this.getPermissionLineCo();
            if (this.form.classifyCode) {
              this.onClassifyChange(this.form.classifyCode);
            }
          }
        });
    },
    // 版本时效发生变化时
    onDateChange(value) {
      this.form.startDt = (value && value[0]) || "";
      this.form.endDt = (value && value[1]) || "";
    },
    // 所属事业部发生变化时
    onClassifyChange(classifyCode) {
      // console.log(classifyCode);
      if (!this.relationshipLists.length) return;

      const butieTypeList = this.relationshipLists.filter(_ => {
        return _.businessOnlineId === classifyCode;
      });
      // 依据 businessType 去重显示广告类型
      this.butieTypeList = _uniqBy(butieTypeList, "businessType");
      this.form.classifyName = this.relationshipLists.filter(_ => {
        return _.businessOnlineId === classifyCode;
      })[0].businessOnline;
    },
    // 承担组织变化时
    onBenefitOrgChange(fUseOrgId, index) {
      if (!this.form.bpmConfList.length)
        return this.$message.error("请先选择补贴类型！");
      this.form.bpmConfList[index].benefitDeptName = "";
      this.form.bpmConfList[index].benefitDeptCode = "";
      this.form.bpmConfList[index].benefitOrgId = fUseOrgId;
      const benefitOrg = this.benefitOrgList.find(
        bo_ => bo_.fOrgId === fUseOrgId
      );
      if (benefitOrg) {
        this.form.bpmConfList[index].benefitOrgName = benefitOrg.fName;
        this.form.bpmConfList[index].benefitOrgCode = benefitOrg.fNumber;
        this.getK3DepartmentList({ index });
      }
    },
    // 承担部门修改自动带出承担组织
    async onBenefitDepChange(fNumber, index) {
      this.form.bpmConfList[index].benefitDeptCode = fNumber;
      const benefitDept = this.benefitDeptList.find(
        bo_ => bo_.fNumber === fNumber
      );
      if (benefitDept) {
        this.form.bpmConfList[index].benefitDeptName = benefitDept.fName;
        this.form.bpmConfList[index].benefitOrgName =
          benefitDept.fUseOrgIdFName;
        this.form.bpmConfList[index].benefitOrgCode =
          benefitDept.fUseOrgIdFNumber;
        await this.getK3OrgList(benefitDept.fUseOrgIdFName);
        const benefitOrg = this.benefitOrgList.find(
          bo_ =>
            bo_.fName == benefitDept.fUseOrgIdFName &&
            bo_.fNumber == benefitDept.fUseOrgIdFNumber
        );
        this.form.bpmConfList[index].benefitOrgId = benefitOrg.fOrgId;
      }
    },
    // 选择项所属事业部改变时
    changeClassify() {
      let options = [
        "type",
        "defKey",
        "undertake",
        "materialCode",
        "benefitOrgId",
        "benefitDeptCode"
      ];
      options.map(key => {
        this.form[key] = "";
      });
    },
    // 补贴类型 发生变化时
    onTypeChange(val) {
      // 切换补贴类型重置，所属流程
      this.form.defKey = "";
      this.form.formKey = "";
      // 当补贴类型为 4 广告补贴时，一定要关联备案
      if (val === 4) this.form.needForRecord = "1";
      this.flowList = this.relationshipLists.filter(_ => {
        return (
          _.businessType === val &&
          _.businessOnlineId === this.form.classifyCode &&
          _.year === this.form.year
        );
      });
      const _item = this.butieTypeList.filter(x => x.businessType == val);
      if (_item.length) {
        this.form.typeName = _item[0].businessTypeName;
      }
      // TODO 切换监听所属流程 need delete code
      // if (item.length) {
      //   this.form.typeName = item[0].businessTypeName;
      // this.form.defKey = item[0].flowDefKey;
      // this.form.formKey = item[0].flowFormKey;
      // } else {
      //   this.$message.info("找不到该流程");
      // }
    },
    // 监听所属流程选择器
    onFlowChange(val) {
      const currentFlow = this.relationshipLists.find(
        flow => flow.flowDefKey === val
      );
      if (currentFlow) {
        this.form.typeName = currentFlow.businessTypeName;
        this.form.defKey = currentFlow.flowDefKey;
        this.form.formKey = currentFlow.flowFormKey;
      } else {
        this.$message.warning("找不到该流程");
      }
    },
    onHandleDeptChange(dept) {
      this.form.handleDeptName = this.handleDeptList.filter(_ => {
        return _.value === dept;
      })[0].label;
    },
    // 项目 详情
    getDetail() {
      const params = { id: this.$route.query.id };
      this.disabled = true;
      this.$store
        .dispatch("subsidyMarketing/getProjectJson", params)
        .then(res => {
          this.disabled = false;
          if (res.status) {
            const data = res.data.data;
            this.form = data;
            this.$emit("onTypeChange", this.form.type);
            this.versionDate = [data.startDt, data.endDt];
            this.form.attachments = JSON.parse(this.form.attachments);
            // 补贴分类，补贴项目，字符串转数组
            this.form.bpmConfList.map((config, index) => {
              config.subsidyClassifyCode =
                (config.subsidyClassifyCode &&
                  config.subsidyClassifyCode.length &&
                  config.subsidyClassifyCode.split(",")) ||
                [];
              config.subsidyProjectCode =
                (config.subsidyProjectCode &&
                  config.subsidyProjectCode.length &&
                  config.subsidyProjectCode.split(",")) ||
                [];
            });
            this.$route.query.formKey = this.form.formKey;
            this.$route.query.defKey = this.form.defKey;
            if (this.form.benefitOrgId) {
              this.getK3DepartmentList();
            }
            // this.$store.dispatch("subsidyMarketing/setProjectDetail", data);
            sessionStorage.setItem("data", JSON.stringify(data));
            this.setDisabelSubsidyProjectCode();
            // this.permission.attachments = "r";
          }
        })
        .catch(err => {
          this.disabled = false;
          this.$message.error("接口请求异常");
        });
    },
    // 获取权限事业部
    getPermissionLineCo() {
      this.$store
        .dispatch("subsidyMarketing/getPermissionLineCo")
        .then(res => {
          if (res.status) {
            let relationshipLine = new Set();
            this.relationshipLists.map(item => {
              relationshipLine.add(item.businessOnlineId);
            });
            this.classifyList = res.data.filter(item => {
              return relationshipLine.has(item.belongMarketClassify);
            });
            this.classifyList.push({
              belongMarketClassify: "OP-JTGG",
              name: "集团公共事业部"
            },{
              belongMarketClassify: "OP-GD0",
              name: "欧派营销广东事业部"
            });
          }
        })
        .catch(err => {
          this.$message.error("接口请求异常");
        });
    },
    // 获取编辑的数据
    getRouterData() {
      this.action = this.$route.params.action;
      this.isView = ["audit", "view"].includes(this.action);
      if (this.$route.query) {
        let query = this.$route.query;
        this.id = query.id;
        this.formKey = query.formKey;
        this.boAlias = query.boAlias;
        if (this.id) {
          this.getDetail();
        }
      }
    },
    // 获取k3物料列表
    async getK3MaterialList(keyword = "", pageBean) {
      // if (!this.form.classifyCode) return;
      if (keyword === "" || !pageBean) {
        this.pageK3.pageNo = 1;
      }
      // FIXME: 这里特殊处理事业线编码，如果是OP-JTGG，忽略传参
      // const classifyCode =
      //   this.form.classifyCode === "OP-JTGG" ||
      //   this.form.classifyCode === "OP-GD0"
      //     ? ""
      //     : this.form.classifyCode;
      const option = {
        orgBelongMarketClassify: "",
        ...this.pageK3
      };
      if (keyword) option.fName = keyword;

      this.loading = true;
      const { status, data } = await K3.materialList(option).finally(
        () => (this.loading = false)
      );
      if (status) {
        this.materialNameList = data;
      }
    },
    // 监听物料选择情况
    onMaterialSelect(fNumber, index) {
      if (!this.form.classifyCode) {
        return this.$message.warning("先选在所属事业部！");
      }
      if (!fNumber) {
        return this.$message.warning("物料编码错误！");
      }
      this.form.bpmConfList[index].materialCode = fNumber;
      const material = this.materialNameList.find(m => m.fNumber === fNumber);
      if (material && material.fName) {
        this.form.bpmConfList[index].materialName = material.fName;
      }
    },
    // 获取k3组织列表
    async getK3OrgList(keyword = "", pageBean) {
      if (keyword === "" || !pageBean) {
        this.pageOrg.pageNo = 1;
      }
      const option = {
        ...this.pageOrg
      };
      if (keyword) option.fName = keyword;
      this.orgLoading = true;
      const { status, data } = await K3.orgList(option).finally(
        () => (this.orgLoading = false)
      );
      if (status) {
        this.benefitOrgList = data;
      }
    },
    // 获取k3部门列表
    async getK3DepartmentList(params = {}) {
      const { keyword, pageBean, index } = params;
      if (!keyword || !pageBean) {
        this.pageDept.pageNo = 1;
      }
      const option = {
        // fUseOrgId:
        //   index === undefined ? "" : this.form.bpmConfList[index].benefitOrgId,
        // fUseOrgNo:
        //   index === undefined
        //     ? ""
        //     : this.form.bpmConfList[index].benefitOrgCode,
        ...this.pageDept
      };
      if (keyword) option.fName = keyword;
      this.deptLoading = true;
      const { status, data } = await K3.departmentList(option).finally(
        () => (this.deptLoading = false)
      );
      if (status) {
        this.benefitDeptList = data;
      }
    },
    // 打开费用物料
    openMaterial(index) {
      this.$refs.K3Material.onShow(
        this.form.bpmConfList[index].materialCode,
        index
      );
    },
    // 打开承担部门组织
    openBenefitOrg(index) {
      this.$refs.BenefitOrg.onShow(
        this.form.bpmConfList[index].benefitOrgId,
        index
      );
    },
    // 打开收益承担部门
    openBenefitDept(index) {
      this.$refs.BenefitDept.onShow(
        this.form.bpmConfList[index].benefitDeptCode,
        index
      );
    },
    getUcDic() {
      const dictTypeList = [
        "ROOT_ASSP_common_subsidy_classify", // 通用补贴类型
        "ROOT_ASSP_common_subsidy_project", // 通用补贴项目
        "ROOT_market_classify"
      ];
      return new Promise((resolve, reject) => {
        ucApi.getUcDic(dictTypeList).then(res => {
          if (res) {
            resolve();
            this.ucDicData = res.reduce((prev, cur) => {
              if (!prev[cur.type]) prev[cur.type] = [];
              prev[cur.type].push({
                label: cur.label,
                value: cur.value
              });
              return prev;
            }, {});
          }
        });
      });
    },
    filterHandleStep() {
      let allBelongClassify =
        this.$currentUser.currentUser().allBelongClassify || [];
      let extendCode = [];
      classifyMap.forEach(item => {
        if (allBelongClassify.some(x => x == item.code)) {
          extendCode = item.extendCode;
        }
      });
      return (
        extendCode.some(x => x === this.form.classifyCode) ||
        allBelongClassify.includes("OP-YXZNBM") ||
        allBelongClassify.includes(this.form.classifyCode) ||
        this.action == "add"
      );
    },
    selectedSubsidyProjectCode(value) {
      this.ucDicData["ROOT_ASSP_common_subsidy_project"].forEach(obj => {
        if (value.includes(obj.value) && this.budgetYear) {
          obj.disabled = true;
        }
      });
    },
    removeSubsidyProjectCode(value) {
      this.ucDicData["ROOT_ASSP_common_subsidy_project"].forEach(obj => {
        if (obj.value === value) {
          obj.disabled = false;
        }
      });
    },
    // 初始已选择的化补贴项目，增加disable
    setDisabelSubsidyProjectCode() {
      this.form.bpmConfList.forEach(valList => {
        this.ucDicData["ROOT_ASSP_common_subsidy_project"].forEach(item => {
          if (valList.subsidyProjectCode.indexOf(item.value) > -1) {
            item.disabled = true;
          }
        });
      });
    },
    // 提交的时候判断是否有重复的补贴项目
    checkDuplicateSubsidyProjects() {
      let codeArr = [];
      if (!this.budgetYear) {
        return true;
      }
      if (this.form.bpmConfList.length > 0) {
        this.form.bpmConfList.forEach(valList => {
          if (valList.subsidyProjectCode !== undefined) {
            codeArr = [...codeArr, ...valList.subsidyProjectCode];
          }
        });
      }
      let projectSet = new Set();
      for (let project of codeArr) {
        if (projectSet.has(project)) {
          return false; // 发现重复的补贴项目
        } else {
          projectSet.add(project);
        }
      }
      return true; // 没有重复的补贴项目
    },
    showBenifit() {
      return !["4", "9", "11", "12"].some(i => i == this.form.type);
    }
  },
  async created() {
    await this.getUcDic(); // 获取字典值
    await this.getRouterData();
    this.maintainRelationship(); // 获取维护关系
    this.getK3OrgList(); // 获取K3组织编码
  },
  mounted() {}
});
</script>

<style lang="scss" scoped>
.bpmTitle {
  display: flex;
  align-items: center;
  .title {
    margin-right: 15px;
  }
}
.bottom-wrap {
  display: flex;
  justify-content: space-between;
  width: calc(100% - 200px);
  text-align: center;
  padding: 10px;
  position: fixed;
  bottom: 0;
  right: 0;
  background: #fff;
  z-index: 100;
  align-items: center;
  .left {
    color: #a30014;
    text-shadow: 1px 0px 3px white;
    font-size: 16px;
  }
}
.bpmConfigList {
  ::v-deep {
    .el-form-item__content {
      margin-left: 0 !important;
    }
  }
}
.activity-page {
  padding-bottom: 220px;
}
.elTooltipSection {
  display: inline-block;
  line-height: 1;
  position: relative;
  top: 2px;
  padding-left: 0;
  padding-right: 0;
}
::v-deep {
  .material {
    .el-input__inner {
      cursor: default !important;
    }
    .el-input__icon {
      font-size: 15px;
    }
  }
}
</style>
