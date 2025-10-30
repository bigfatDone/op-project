<template>
  <div>
    <FormContent
      ref="formContent"
      :instId="instId"
      :taskId="taskId"
      :type="type"
      :leaderId="leaderId"
      :readId="readId"
      :readDoneId="readDoneId"
      :nodeId="nodeId"
      :nodeName="nodeName"
      :getFormData="getFormData"
    />
    <ProcessRecord
      v-show="
        (isProcessRecord && approvalArea) ||
          ['read', 'request', 'formModify'].includes(type) ||
          status == 'COMMU' ||
          status == 'FOLLOW'
      "
      :instId="instId"
    />

    <!-- 流程图 -->
    <ImageBpm
      v-show="
        (isImageBpm && approvalArea) ||
          ['read', 'request', 'formModify'].includes(type) ||
          status == 'COMMU' ||
          status == 'FOLLOW'
      "
      :instId="instId"
    />
    <div
      class="btn_region"
      v-if="
        status != 'COPYTO' &&
          status != 'FOLLOW' &&
          (type != undefined || taskId != undefined) &&
          instStatus != 'end' &&
          instStatus != 'manualend' &&
          type != 'formModify'
      "
    >
      <div class="btn_region_in" v-if="type != 'request'">
        <br />
        <div class="action-container"><span>流程处理</span></div>
        <div>
          <table style="width: 100%">
            <tbody>
              <tr v-if="type != 'done' && type != 'request' && type != 'read'">
                <td class="region">审批按钮：</td>
                <td
                  width="600"
                  v-if="status != 'COMMU' && status != 'TRANSFORMEDINQU'"
                  class="action-group action-btn"
                >
                  <div
                    class="action-btn"
                    v-for="(item, index) in rowsBtn"
                    :key="index"
                  >
                    <!-- 无强制签收配置  且有签收按钮-->
                    <div
                      v-if="
                        item.isLock == false && (canLock == 3 || canLock == 1)
                      "
                    >
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'saveDraft'"
                      >
                        <el-radio v-model="btnAilas" label="saveDraft">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskSaveDraft" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'agree'">
                        <el-radio v-model="btnAilas" label="agree">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskAgree" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'agreeTrans'"
                      >
                        <el-radio v-model="btnAilas" label="agreeTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskAgreeTrans" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'opposeTrans'"
                      >
                        <el-radio v-model="btnAilas" label="opposeTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskOpposeTrans" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'inqu'">
                        <el-radio v-model="btnAilas" label="inqu">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToInqu">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'addSign'">
                        <el-radio v-model="btnAilas" label="addSign">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToAddSign">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'delegate'"
                      >
                        <el-radio v-model="btnAilas" label="delegate">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToDelegate">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'startTrans'"
                      >
                        <el-radio v-model="btnAilas" label="startTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToTrans">{{item.name}}</el-button> -->
                      </el-row>
                      <!-- <el-row class="action-btn" v-if="item.alias=='instanceTrans'">
												<el-button type="default" @click="taskToCopyTo">{{item.name}}</el-button>
										</el-row>-->
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'taskDelay'"
                      >
                        <el-radio v-model="btnAilas" label="taskDelay">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskToDelay">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'reject'">
                        <el-radio v-model="btnAilas" label="reject">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="danger" @click="taskToReject">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'endProcess'"
                      >
                        <el-radio v-model="btnAilas" label="endProcess">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="danger" @click="taskToEndProcess">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'oppose'">
                        <el-radio v-model="btnAilas" label="oppose">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskOppose">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'lockUnlock' && canLock == 1"
                      >
                        <el-radio v-model="btnAilas" label="lockUnlock"
                          >签收</el-radio
                        >
                        <!-- <el-button type="default" @click="lockUnlock">签收</el-button> -->
                      </el-row>
                      <!-- <el-row class="action-btn" v-if="item.alias=='lockUnlock' &&  canLock==3">
												<el-button type="default" @click="lockUnlock">取消签收</el-button>
										</el-row>-->
                    </div>
                    <!-- 有强制签收配置  且无签收-->
                    <div v-else-if="item.isLock == true && canLock == 1">
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'lockUnlock' && canLock == 1"
                      >
                        <el-radio v-model="btnAilas" label="lockUnlock"
                          >签收</el-radio
                        >
                        <!-- <el-button type="default" @click="lockUnlock">签收</el-button> -->
                      </el-row>
                    </div>
                    <!-- 有强制签收配置  且已签收-->
                    <div v-else-if="item.isLock == true && canLock == 3">
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'saveDraft'"
                      >
                        <el-radio v-model="btnAilas" label="saveDraft">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskSaveDraft" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'agree'">
                        <el-radio v-model="btnAilas" label="agree">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskAgree" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'agreeTrans'"
                      >
                        <el-radio v-model="btnAilas" label="agreeTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskAgreeTrans" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'opposeTrans'"
                      >
                        <el-radio v-model="btnAilas" label="opposeTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskOpposeTrans" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'inqu'">
                        <el-radio v-model="btnAilas" label="inqu">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToInqu">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'addSign'">
                        <el-radio v-model="btnAilas" label="addSign">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToAddSign">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'delegate'"
                      >
                        <el-radio v-model="btnAilas" label="delegate">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToDelegate">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'startTrans'"
                      >
                        <el-radio v-model="btnAilas" label="startTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToTrans">{{item.name}}</el-button> -->
                      </el-row>
                      <!-- <el-row class="action-btn" v-if="item.alias=='instanceTrans'">
												<el-button type="default" @click="taskToCopyTo">{{item.name}}</el-button>
										</el-row>-->
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'taskDelay'"
                      >
                        <el-radio v-model="btnAilas" label="taskDelay">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskToDelay">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'reject'">
                        <el-radio v-model="btnAilas" label="reject">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="danger" @click="taskToReject">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'endProcess'"
                      >
                        <el-radio v-model="btnAilas" label="endProcess">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="danger" @click="taskToEndProcess">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'oppose'">
                        <el-radio v-model="btnAilas" label="oppose">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskOppose">{{item.name}}</el-button> -->
                      </el-row>
                      <!-- <el-row class="action-btn" v-if="item.alias=='lockUnlock' &&  canLock==3">
												<el-button type="default" @click="lockUnlock">取消签收</el-button>
										</el-row>-->
                    </div>
                    <!-- 正常审批-->
                    <div v-else>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'saveDraft'"
                      >
                        <el-radio v-model="btnAilas" label="saveDraft">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskSaveDraft" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'agree'">
                        <el-radio v-model="btnAilas" label="agree">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskAgree" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'agreeTrans'"
                      >
                        <el-radio v-model="btnAilas" label="agreeTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="primary" @click="taskAgreeTrans"  :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'opposeTrans'"
                      >
                        <el-radio v-model="btnAilas" label="opposeTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskOpposeTrans" :disabled="disabled">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'inqu'">
                        <el-radio v-model="btnAilas" label="inqu">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToInqu">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'addSign'">
                        <el-radio v-model="btnAilas" label="addSign">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToAddSign">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias.trim() == 'delegate'"
                      >
                        <el-radio v-model="btnAilas" label="delegate">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToDelegate">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'startTrans'"
                      >
                        <el-radio v-model="btnAilas" label="startTrans">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="default" @click="taskToTrans">{{item.name}}</el-button> -->
                      </el-row>
                      <!-- <el-row class="action-btn" v-if="item.alias=='instanceTrans'">
												<el-button type="default" @click="taskToCopyTo">{{item.name}}</el-button>
										</el-row>-->
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'taskDelay'"
                      >
                        <el-radio v-model="btnAilas" label="taskDelay">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskToDelay">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'reject'">
                        <el-radio v-model="btnAilas" label="reject">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="danger" @click="taskToReject">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'endProcess'"
                      >
                        <el-radio v-model="btnAilas" label="endProcess">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="danger" @click="taskToEndProcess">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row class="action-btn" v-if="item.alias == 'oppose'">
                        <el-radio v-model="btnAilas" label="oppose">{{
                          item.name
                        }}</el-radio>
                        <!-- <el-button type="warning" @click="taskOppose">{{item.name}}</el-button> -->
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'approveLine'"
                      >
                        <el-radio v-model="btnAilas" label="approveLine">{{
                          item.name
                        }}</el-radio>
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'signSequence'"
                      >
                        <el-radio v-model="btnAilas" label="signSequence">{{
                          item.name
                        }}</el-radio>
                      </el-row>
                      <el-row
                        class="action-btn"
                        v-if="item.alias == 'signLine'"
                      >
                        <el-radio v-model="btnAilas" label="signLine">{{
                          item.name
                        }}</el-radio>
                      </el-row>
                    </div>
                  </div>
                </td>
                <td
                  width="600"
                  v-if="status == 'TRANSFORMEDINQU'"
                  class="action-group action-btn"
                >
                  <el-radio v-model="btnAilas" label="taskToInquReply"
                    >征询回复</el-radio
                  >
                  <!-- <el-button type="primary" @click="taskToInquReply">征询回复</el-button> -->
                </td>
                <td
                  width="600"
                  v-if="status == 'COMMU'"
                  class="action-group action-btn"
                >
                  <el-radio v-model="btnAilas" label="commuFeedBack"
                    >沟通反馈</el-radio
                  >
                  <!-- <el-button type="primary" @click="commuFeedBack">沟通反馈</el-button> -->
                </td>
              </tr>
              <tr v-if="type == 'done' || type == 'request'">
                <td class="region">审批按钮：</td>
                <td width="600" class="action-group action-btn">
                  <el-radio v-model="btnAilas" label="handleRevoke"
                    >撤回</el-radio
                  >
                  <!-- <el-button type="danger" @click="handleRevoke">撤回</el-button> -->
                </td>
              </tr>
              <tr v-if="type == 'read'">
                <td class="region">审批按钮：</td>
                <td width="600" class="action-group action-btn">
                  <el-radio v-model="btnAilas" label="handleRead"
                    >回复</el-radio
                  >
                  <!-- <el-button type="primary" @click="handleRead">回复</el-button> -->
                </td>
              </tr>
              <tr
                v-show="
                  (isApprovalOpinion && approvalArea) ||
                    type == 'read' ||
                    type == 'request' ||
                    status == 'COMMU'
                "
                v-if="
                  status != 'COPYTO' &&
                    status != 'FOLLOW' &&
                    (type != undefined || taskId != undefined)
                "
              >
                <td width="40">审批意见：</td>
                <td width="600">
                  <OpinionText
                    :text="text"
                    ref="opinionText"
                    @getOpinion="getOpinion"
                  />
                </td>
                <el-dialog
                  :title="dailogTitle"
                  :visible.sync="dialogFormVisible"
                  :close-on-click-modal="false"
                >
                  <el-input
                    type="textarea"
                    :autosize="{ minRows: 4, maxRows: 4 }"
                    placeholder="请输入撤回意见"
                    v-model="opinion"
                  ></el-input>
                  <div slot="footer" class="dialog-footer">
                    <el-button type="primary" @click="saveRevoke" size="small"
                      >确 定</el-button
                    >
                    <el-button @click="exitRevoke" size="small"
                      >取 消</el-button
                    >
                  </div>
                </el-dialog>
                <!-- 驳回设置 -->
                <TaskToReject
                  ref="taskToReject"
                  :taskId="taskId"
                  :leaderId="leaderId"
                  :opinion="text"
                  :extraConfig="extraConfig"
                  @dimission="showPersonSelection"
                />
                <!-- 转办设置 -->
                <TaskToDelegate ref="taskToDelegate" :taskId="taskId" />
                <!-- 流程抄送 -->
                <TaskToCopyTo
                  ref="taskToCopyTo"
                  :taskId="taskId"
                  :instId="instId"
                />
                <!-- 征询设置 -->
                <TaskToInqu ref="taskToInqu" :taskId="taskId" />
                <!-- 流程终止 -->
                <TaskToEndProcess ref="taskToEndProcess" :taskId="taskId" />
                <!-- 流转设置 -->
                <TaskToTrans ref="taskToTrans" :taskId="taskId" />
                <!-- 加签设置 -->
                <TaskToAddSign ref="taskToAddSign" :taskId="taskId" />
                <!-- 任务延期 -->
                <TaskToDelay ref="taskToDelay" :taskId="taskId" />
                <!-- 选择路径跳转 -->
                <TaskSelectDestination
                  ref="taskSelectDestination"
                  :taskId="taskId"
                  defId
                />
                <!-- 并行审批设置 -->
                <TaskToApproveLine ref="taskToApproveLine" :taskId="taskId" />
                <!-- 顺序签署设置 -->
                <taskToSignSequence ref="taskToSignSequence" :taskId="taskId" />
                <!-- 并行签署设置 -->
                <taskToSignLine
                  ref="taskToSignLine"
                  :taskId="taskId"
                  :execId="execId"
                />
              </tr>
              <!-- <div
						  v-show="(isApprovalOpinion && approvalArea) || (type=='read' || type=='request' || status=='COMMU')"
						  v-if="status!='COPYTO' && status!='FOLLOW' && (type!=undefined || taskId!=undefined)"
						>
						  <div class="action-container">
							<span>意见</span>
						  </div>
						  <div class="action-content">
							<table style="width:100%;">
							  <tbody>
								<tr>
								  <td width="40">审批意见：</td>
								  <td width="600">
									<OpinionText :text="text" ref="opinionText" @getOpinion="getOpinion" />
								  </td>
								</tr>
							  </tbody>
							</table>
						  </div>
						</div> -->

              <tr>
                <td></td>
                <td>
                  <el-button
                    type="primary"
                    @click="checkInstStatus(submitRevoke, true)"
                    size="small"
                    :disabled="disabled"
                    >提 交
                  </el-button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <div class="btn_region" v-else-if="type == 'formModify'">
      <div class="btn_region_in">
        <br />
        <div class="action-container"><span>实例表单处理</span></div>
        <div style="padding: 20px 30px 30px">
          <el-button
            v-if="hasPermission('flowDataTable')"
            type="primary"
            @click="handleFormModify"
            size="small"
            :disabled="disabled"
            >保存修改
          </el-button>
        </div>
      </div>
    </div>
    <!-- 申请修改实例表单弹窗 -->
    <InstanceEndDialog
      v-if="type == 'formModify'"
      ref="instanceFormModify"
      type="1"
      @onRefresh="saveFormData"
    />
    <auxiliaryFlowDialog
      ref="auxiliaryFlowDialog"
      @handDjFlow="handDjFlow"
    ></auxiliaryFlowDialog>
  </div>
</template>
<script>
import ProcessRecord from "@/components/flow/processRecord.vue";
import ImageBpm from "@/components/flow/imageBpm.vue";
import FormContent from "@/components/flow/formContent.vue";
import OpinionText from "@/components/common/opinionText.vue";
import FileUpload from "@/components/common/fileUpload.vue";

import { mapState } from "vuex";
import { Message } from "element-ui";
import TaskToReject from "@/components/flow/task/taskToReject.vue";
import TaskToDelegate from "@/components/flow/task/taskToDelegate.vue";
import TaskToCopyTo from "@/components/flow/task/taskToCopyTo.vue";
import TaskToInqu from "@/components/flow/task/taskToInqu.vue";
import TaskToEndProcess from "@/components/flow/task/taskToEndProcess.vue";
import TaskToTrans from "@/components/flow/task/taskToTrans.vue";
import TaskToAddSign from "@/components/flow/task/taskToAddSign.vue";
import TaskToDelay from "@/components/flow/task/taskToDelay.vue";
import TaskSelectDestination from "@/components/flow/task/taskSelectDestination.vue";
import TaskToApproveLine from "@/components/flow/task/taskToApproveLine.vue";
import taskToSignSequence from "@/components/flow/task/taskToSignSequence.vue";
import taskToSignLine from "@/components/flow/task/taskToSignLine.vue";
import InstanceEndDialog from "@/components/assp/flowDataManage/instanceEndDialog.vue";
import auxiliaryFlowDialog from "@/components/groupDj/components/auxiliaryFlowDialog.vue";
import utils from "@/utils.js";
import { Base64 } from "js-base64";

import req from "@/request.js";
import Permission from "@/mixins/permission.js";
import { defineComponent } from "vue-demi";
import { useFlowHandler } from "@/composables/useFlowHandler.js";

export default defineComponent({
  components: {
    ImageBpm,
    ProcessRecord,
    FormContent,
    OpinionText,
    FileUpload,
    TaskToReject,
    TaskToDelegate,
    TaskToCopyTo,
    TaskToInqu,
    TaskToEndProcess,
    TaskToTrans,
    TaskToAddSign,
    TaskToDelay,
    TaskSelectDestination,
    InstanceEndDialog,
    TaskToApproveLine,
    taskToSignSequence,
    taskToSignLine,
    auxiliaryFlowDialog
  },
  mixins: [Permission],
  props: [
    "instId",
    "subject",
    "type",
    "taskId",
    "execId",
    "defId",
    "status",
    "choiceExcutor",
    "jumpType",
    "instStatus",
    "leaderId",
    "readId", //知会任务待办传阅任务的主键ID
    "readDoneId", //知会任务已办传阅任务的主键ID
    "approvalArea", //审批区域显示的内容
    "nodeId",
    "nodeName",
    "procDefKey"
  ],
  setup() {
    const { handleRouterBack } = useFlowHandler();
    return {
      handleRouterBack
    };
  },
  data() {
    return {
      dialogFormVisible: false,
      dailogTitle: "",
      opinion: "",
      isHand: "",
      state: "",
      canLock: "",
      formData: "",
      actionName: "",
      text: "",
      disabled: false,
      btnAilas: "", //选择的按钮
      token: utils.getUrlKey("token"),
      isApprovalOpinion: true, //是否显示审批意见
      iszFile: true, //是否显示正文
      isFile: true, //是否显示附件
      isProcessRecord: true, //是否显示处理记录
      isImageBpm: true, //是否显示处理记录
      taskStatusArray: [
        "APPROVELINEING",
        "APPROVELINEED",
        "SIGNSEQUENCEING",
        "SIGNSEQUENCEED",
        "SIGNLINEING",
        "SIGNLINEED"
      ],
      afterJumpNodes: null,
      instFormAndBO: null,
      extraConfig: {
        dimissionTips: "", // 存在离职时提示
        noPersonSelect: false,
        showBackCurrentNode: true,
        exceptSelectNodeIds: []
      }
    };
  },
  watch: {
    status: function(newVal, oldVal) {
      this.state = newVal; //newVal即是status
      if (this.status == "TRANSFORMEDINQU") {
        this.btnAilas = "taskToInquReply";
      } else if (this.status == "COMMU") {
        this.btnAilas = "commuFeedBack";
      }
      if (
        this.state != "COPYTO" &&
        this.state != "FOLLOW" &&
        this.state != "COMMU"
      ) {
        this.$store.dispatch(
          "storeProcess/taskDetail",
          this.taskId + "&reqParams=&leaderId=" + this.leaderId
        ); //获取操作按钮
        this.$store
          .dispatch("storeProcess/canLock", {
            taskId: this.taskId,
            leaderId: this.leaderId
          })
          .then(canLock => {
            //获取任务是否能锁定
            if (
              canLock == 4 &&
              this.$router.history.current.fullPath.indexOf("token") > -1
            ) {
              canLock = "5";
            }
            this.canLock = canLock;
            if (this.canLock == 4) {
              /* this.status = "COPYTO";
              const this_ = this;*/
              // this_.$message.warning({
              //   duration: 2000, message:"任务已经其他人锁定了", onClose: function () {
              //     this_.$router.push({ path: "/home" });
              //   }
              // });
            }
            //获取任务是否能锁定，1为能锁定，审批按钮为默认勾选签收
            // 默认同意按钮
            if (canLock == 1) {
              this.btnAilas = "agree";
            }
          });
      }
    },
    rowsBtn: function(newVal, oldVal) {
      //单选操作按钮默认选择第一个
      if (newVal && newVal.length > 0 && this.canLock != 1) {
        this.btnAilas = newVal[0].alias;
      }
    },
    approvalArea: function(newVal, oldVal) {
      //审批区域显示的内容
      if (newVal) {
        this.approvalArea = newVal;
        if (this.approvalArea) {
          if (this.approvalArea.indexOf("approvalOpinion") == -1) {
            this.isApprovalOpinion = false;
          }
          if (this.approvalArea.indexOf("zFile") == -1) {
            this.iszFile = false;
          }
          if (this.approvalArea.indexOf("file") == -1) {
            this.isFile = false;
          }
          if (this.approvalArea.indexOf("processRecord") == -1) {
            this.isProcessRecord = false;
          }
          if (this.approvalArea.indexOf("imageBpm") == -1) {
            this.isImageBpm = false;
          }
        }
      }
    }
  },
  computed: mapState({
    rowsBtn: state => state.storeProcess.rowsBtn
  }),
  mounted() {
    //单选操作按钮默认选择第一个
    if (this.type == "done" || this.type == "request") {
      this.btnAilas = "handleRevoke";
    } else if (this.type == "read") {
      this.btnAilas = "handleRead";
    } else if (this.type == "formModify") {
      this.btnAilas = "saveDraft";
    } else {
      if (this.rowsBtn.length > 0 && this.canLock != 1) {
        this.btnAilas = this.rowsBtn[0].alias;
      }
    }
  },
  methods: {
    //返回instFormAndBO 数据
    getFormData(instFormAndBO) {
      this.instFormAndBO = instFormAndBO;
    },
    //执行前置脚本
    tempScript(script) {
      if (script == undefined || script == "") {
        return true;
      }
      let _this = this;
      let _req = req;
      let boData = _this.$refs.formContent.data;
      function evil() {
        let Fn = Function("_req", "boData", "_this", script); //一个变量指向Function，防止有些前端编译工具报错
        let result = Fn(_req, boData, _this);
        return result;
      }

      let resultValue = evil();
      return resultValue;
    },
    getOpinion(opinion) {
      this.text = opinion;
    },
    //保存按钮
    saveDraftBtn() {
      this.$loading({ fullscreen: true });
      this.$store
        .dispatch("storeProcess/canLock", {
          taskId: this.taskId,
          leaderId: this.leaderId
        })
        .then(canLock => {
          //获取任务是否能锁定
          if (
            canLock == 4 &&
            this.$router.history.current.fullPath.indexOf("token") > -1
          ) {
            canLock = "5";
          }
          if (canLock == 4) {
            this.$message.warning("任务已被其他人签收了");
          } else {
            this.taskSaveDraft();
          }
          this.$loading().close();
        });
    },
    //同意按钮
    agreeBtn() {
      this.$loading({ fullscreen: true });
      this.$store
        .dispatch("storeProcess/canLock", {
          taskId: this.taskId,
          leaderId: this.leaderId
        })
        .then(canLock => {
          this.$loading().close();
          //获取任务是否能锁定
          if (
            canLock == 4 &&
            this.$router.history.current.fullPath.indexOf("token") > -1
          ) {
            canLock = "5";
          }
          if (canLock == 4) {
            this.$message.warning("任务已被其他人签收了");
          } else {
            this.taskAgree();
          }
        });
    },
    handDjFlow() {
      this.checkInstStatus(this.submitRevoke);
    },
    checkInstStatus(callback, isCheckAuxiliary) {
      if (isCheckAuxiliary && this.isNewDJ) {
        let auxiliaryFlowList = [];
        if (this.auxiliaryFlowList) {
          auxiliaryFlowList = this.auxiliaryFlowList.filter(
            x => x.triggerNodeCode === this.nodeId && !x.automatic
          );
        }
        if (auxiliaryFlowList.length) {
          this.$refs.auxiliaryFlowDialog.openDialog(auxiliaryFlowList);
          return;
        }
      }
      let this_ = this;
      this.$http
        .get(
          "${bpmRunTime}/runtime/instance/v1/getDefStatus?instId=" +
            (this.instId || "") +
            "&taskId=" +
            (this.taskId || "")
        )
        .then(function(resp) {
          if (resp.data) {
            resp.data += "";
            if (resp.data.indexOf("1") > -1) {
              this_.disabled = true;
              this_.$message.warning("当前流程实例已被挂起，无法审批");
            } else if (resp.data.indexOf("3") > -1) {
              this_.disabled = true;
              this_.$message.warning("当前流程定义已被禁止实例，无法审批");
            } else {
              callback();
            }
          } else if (callback) {
            callback();
          }
        });
    },
    //提交事件
    async submitRevoke() {
      if (this.btnAilas == "saveDraft") {
        //保存
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        //执行前置脚本返回false时终止按钮操作
        if (scriptResult) {
          _this.saveDraftBtn();
        }
      } else if (this.btnAilas == "agree") {
        //同意
        let _this = this;
        let formElementAry = document.getElementsByName("online-form");
        if (!formElementAry || !formElementAry[0]) {
          this.$message.warning("未获取到表单信息.");
          return;
        }
        let frmInst = formElementAry[0].__vue__;
        frmInst.$root.$validator
          .validateAll("custom-form")
          .then(async result => {
            if (result) {
              let item = utils.indexOfList(
                _this.rowsBtn,
                "alias",
                _this.btnAilas
              );
              let beforeScript = item.beforeScript; //前置脚本
              let scriptResult = await _this.tempScript(beforeScript);
              if (scriptResult) {
                _this.agreeBtn();
              }
            } else {
              this.$message.warning("请正确的填写表单内容.");
            }
          });
      } else if (this.btnAilas == "handleRead") {
        //传阅回复
        this.handleRead();
      } else if (this.btnAilas == "handleRevoke") {
        //撤回
        this.handleRevoke();
      } else if (this.btnAilas == "commuFeedBack") {
        //沟通反馈
        this.commuFeedBack();
      } else if (this.btnAilas == "taskToInquReply") {
        //征询回复
        this.taskToInquReply();
      } else if (this.btnAilas == "reject") {
        //驳回
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToReject();
        }
      } else if (this.btnAilas == "delegate") {
        //转办
        this.taskToDelegate();
      } else if (this.btnAilas == "inqu") {
        //征询
        this.taskToInqu();
      } else if (this.btnAilas == "endProcess") {
        //流程终止
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToEndProcess();
        }
      } else if (this.btnAilas == "startTrans") {
        //流转
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToTrans();
        }
      } else if (this.btnAilas == "addSign") {
        //加签
        this.taskToAddSign();
      } else if (this.btnAilas == "taskDelay") {
        //任务延期
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          _this.taskToDelay();
        }
      } else if (this.btnAilas == "agreeTrans") {
        //同意（流转）
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        //执行前置脚本返回false时终止按钮操作
        if (scriptResult) {
          this.taskAgreeTrans();
        }
      } else if (this.btnAilas == "opposeTrans") {
        //反对（流转）
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          this.taskOpposeTrans();
        }
      } else if (this.btnAilas == "oppose") {
        //反对
        let _this = this;
        let item = utils.indexOfList(_this.rowsBtn, "alias", _this.btnAilas);
        let beforeScript = item.beforeScript; //前置脚本
        let scriptResult = await this.tempScript(beforeScript);
        if (scriptResult) {
          this.taskOppose();
        }
        //执行前置脚本返回false时终止按钮操作
      } else if (this.btnAilas == "lockUnlock") {
        //签收
        this.$store
          .dispatch("storeProcess/canLock", this.taskId)
          .then(canLock => {
            //获取任务是否能锁定
            if (
              canLock == 4 &&
              this.$router.history.current.fullPath.indexOf("token") > -1
            ) {
              canLock = "5";
            }
            if (canLock == 4) {
              this.$message.warning("任务已被其他人签收了");
            } else {
              this.lockUnlock();
            }
          });
      } else if (this.btnAilas == "approveLine") {
        //并行审批
        this.taskApproveLine();
      } else if (this.btnAilas == "signSequence") {
        // 顺序签署
        this.taskSignSequence();
      } else {
        // 并行签署
        this.taskSignLine();
      }
    },
    //保存草稿
    taskSaveDraft() {
      utils.getOnlineFormData(false).then(
        formDataStr => {
          let data = this.handleFormData(formDataStr);
          data.defId = this.defId;
          data.approval = true;
          this.$store.dispatch("storeProcess/saveDraft", data).then(() => {
            if (JSON.stringify(this.$route.query) == "{}") {
              this.$router.go(-1);
            } else {
              this.$router.push("/home");
            }
          });
        },
        reason => {
          if (reason == 1) {
            this.$message.warning("未获取到表单信息.");
          } else if (reason == 5) {
            this.$message.warning("处理业务数据超时！");
          }
        }
      );
    },
    //保存实例
    saveFormData() {
      utils.getOnlineFormData(false).then(
        formDataStr => {
          this.disabled = true;
          this.$store
            .dispatch("storeProcess/saveFormData", {
              proInstId: this.instId,
              data: Base64.encode(formDataStr),
              expression: "",
              updateSchedule: true
            })
            .then(resp => {
              if (resp && resp.state) {
                this.$message.success("修改成功");
                this.$router.go(-1);
              } else {
                let message = resp && resp.message ? resp.message : "修改失败";
                this.$message.error(message);
              }
            })
            .finally(() => {
              this.disabled = false;
            });
        },
        reason => {
          //TODO iframe表单
          if (reason == 3) {
            let formElementAry = document.getElementsByName("online-form");
            if (formElementAry && formElementAry.length == 1) {
              let frmInst = formElementAry[0].__vue__;

              let erritems = frmInst.$root.$validator.errors.items;
              let msg = "";
              for (let item of erritems) {
                let fieldLabel = "";
                if (item.field) {
                  fieldLabel = item.field;
                }
                if (item.field && item.field.indexOf("-") != -1) {
                  fieldLabel = item.field.substr(item.field.indexOf("-") + 1);
                }
                msg += fieldLabel + " " + item.msg + "<br/>";
              }
              if (msg) {
                this.$notify.error({
                  title: this.$t("common.errTip"),
                  dangerouslyUseHTMLString: true,
                  message: msg
                });
                return;
              }
            }
            this.$message.warning("请正确的填写表单内容.");
          }
        }
      );
    },
    //传阅回复
    handleRead() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Message.warning("请输入回复意见");
      } else {
        let files = "";
        let zfiles = "";
        // this.$refs.fileUpload.isFinishUpload();
        // this.$refs.zfileUpload.isFinishUpload();

        // if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
        //   zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
        // }
        // if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
        //   files = JSON.stringify(this.$refs.fileUpload.getFiles());
        // }
        let data = {
          instId: this.instId,
          taskId: this.taskId,
          opinion: this.$refs.opinionText.getOpinion(),
          files: files,
          zfiles: zfiles
        };
        this.$store.dispatch("storeProcess/doNextCopyto", data).then(() => {
          if (this.token != null) {
            window.close();
          } else {
            this.handleRouterBack();
          }
        });
      }
    },
    // 准备要提交的数据
    handleFormData(formDataStr) {
      let files = "";
      let zfiles = "";
      // this.$refs.fileUpload.isFinishUpload();
      // this.$refs.zfileUpload.isFinishUpload();

      // if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
      //   zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
      // }
      // if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
      //   files = JSON.stringify(this.$refs.fileUpload.getFiles());
      // }
      let opinion = "";
      if (this.$refs.opinionText && this.$refs.opinionText.getOpinion() != "") {
        opinion = this.$refs.opinionText.getOpinion();
      }

      let data = {
        taskId: this.taskId,
        actionName: this.actionName,
        destination: "",
        files: files,
        zfiles: zfiles,
        opinion: opinion,
        jumpType: "",
        agentLeaderId: this.leaderId,
        nodeUsers: "[]"
      };
      if (formDataStr.businessKey) {
        data.businessKey = formDataStr.businessKey;
        data.sysCode = formDataStr.sysCode;
        data.formType = "frame";
        if (formDataStr.vars) {
          data.vars = formDataStr.vars;
        }
      } else {
        data.data = Base64.encode(formDataStr);
        data.formType = "inner";
      }

      if (window.urgentStateValue) {
        data.urgentStateValue = window.urgentStateValue;
      }

      return data;
    },
    handleClose() {
      this.dialogFormVisible = true;
    },
    //获取任务锁定状态
    lockUnlock() {
      this.$store
        .dispatch(
          "storeProcess/lockUnlock",
          this.taskId + "&leaderId=" + this.leaderId
        )
        .then(() => {
          // this.$router.go(this.$router.currentRoute);
          utils.reload();
        });
    },
    //撤回
    handleRevoke(id, status) {
      if (status == "revokeToStart") {
        this.$message.warning("已撤回，不能再撤回");
        return false;
      }
      /*if (this.$refs.opinionText.getOpinion() == '') {
				this.$message.warning('请填写撤回意见')
				return false
			}*/
      let data = {
        instanceId: this.instId,
        isHandRevoke: this.isHand,
        cause: this.$refs.opinionText.getOpinion()
      };
      this.$confirm("确认" + this.dailogTitle + "?", "提示", {
        cancelButtonText: "取消",
        confirmButtonText: "确定",
        type: "warning",
        closeOnClickModal: false
      }).then(() => {
        this.$store
          .dispatch("storeProcess/revokeInstanceBtn", data)
          .then(isHandRevoke => {
            if (this.token != null) {
              window.close();
            } else {
              this.handleRouterBack();
            }
          });
      });
    },
    saveRevoke() {
      /*if (this.opinion == '') {
				this.$message.warning('请填写撤回意见')
				return false
			}*/
      let data = {
        instanceId: this.instId,
        isHandRevoke: this.isHand,
        cause: this.opinion
      };
      this.$store.dispatch("storeProcess/revokeInstanceBtn", data).then(() => {
        if (this.token != null) {
          window.close();
        } else {
          this.handleRouterBack();
        }
      });
      this.dialogFormVisible = false;
      this.opinion = "";
    },
    exitRevoke() {
      this.dialogFormVisible = false;
      this.opinion = "";
    },
    //沟通反馈
    commuFeedBack() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Message.warning("请输入意见内容");
      } else {
        let files = "";
        let zfiles = "";
        // this.$refs.fileUpload.isFinishUpload();
        // this.$refs.zfileUpload.isFinishUpload();

        // if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
        //   zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
        // }
        // if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
        //   files = JSON.stringify(this.$refs.fileUpload.getFiles());
        // }
        let data = {
          instId: this.instId,
          taskId: this.taskId,
          opinion: this.$refs.opinionText.getOpinion(),
          files: files,
          zfiles: zfiles
        };
        this.$store.dispatch("storeProcess/doNextcommu", data).then(() => {
          if (this.token != null) {
            window.close();
          } else {
            this.handleRouterBack();
          }
        });
      }
    },
    //征询回复
    taskToInquReply() {
      if (this.$refs.opinionText.getOpinion() == "") {
        Message.warning("请输入意见内容");
      } else {
        let files = "";
        let zfiles = "";
        // this.$refs.fileUpload.isFinishUpload();
        // this.$refs.zfileUpload.isFinishUpload();

        // if (this.$refs.zfileUpload && this.$refs.zfileUpload.getFiles() != "") {
        //   zfiles = JSON.stringify(this.$refs.zfileUpload.getFiles());
        // }
        // if (this.$refs.fileUpload && this.$refs.fileUpload.getFiles() != "") {
        //   files = JSON.stringify(this.$refs.fileUpload.getFiles());
        // }
        let data = {
          procDefId: this.defId,
          procInstId: this.instId,
          status: "inqu_reply",
          taskId: this.taskId,
          opinion: this.$refs.opinionText.getOpinion(),
          files: files,
          zfiles: zfiles
        };
        this.$store.dispatch("storeProcess/taskToInquReply", data).then(() => {
          if (this.token != null) {
            window.close();
          } else {
            this.handleRouterBack();
          }
        });
      }
    },
    //驳回设置
    taskToReject() {
      this.$loading({ fullscreen: true });
      if (this.$refs.opinionText.getOpinion() == "") {
        this.$loading().close();
        Message.warning("请填写驳回审批意见");
        return;
      }
      this.$refs.taskToReject.handleOpen(); //父组件调用子组件方法
    },
    //转办设置
    taskToDelegate() {
      this.$refs.taskToDelegate.handleClose(); //父组件调用子组件方法
    },
    // //流程抄送
    // taskToCopyTo() {
    //   this.$refs.taskToCopyTo.handleClose(); //父组件调用子组件方法
    // },
    //修改实例单申请
    handleFormModify() {
      if (!this.instFormAndBO) {
        Message.warning("未获取到表单信息，请刷新重试");
        return;
      }
      this.$refs.instanceFormModify.openPage({
        instId: this.instId,
        subject: this.subject,
        djBaseId: this.instFormAndBO.data.djsqjb.id_
      });
    },
    //征询设置
    taskToInqu() {
      this.$refs.taskToInqu.handleClose(); //父组件调用子组件方法
    },
    //流程终止
    taskToEndProcess() {
      this.$refs.taskToEndProcess.handleClose(); //父组件调用子组件方法
    },
    //流转设置
    taskToTrans() {
      this.$refs.taskToTrans.handleClose(); //父组件调用子组件方法
    },
    //加签设置
    taskToAddSign() {
      this.$refs.taskToAddSign.handleClose(); //父组件调用子组件方法
    },
    //任务延期
    taskToDelay() {
      this.$refs.taskToDelay.handleClose(); //父组件调用子组件方法
    },
    //并行审批
    taskApproveLine() {
      this.$refs.taskToApproveLine.handleClose(); //父组件调用子组件方法
    },
    // 顺序签署
    taskSignSequence() {
      this.$refs.taskToSignSequence.handleClose(); //父组件调用子组件方法
    },
    // 并行签署
    taskSignLine() {
      this.$refs.taskToSignLine.handleClose(); //父组件调用子组件方法
    },
    async doNext() {
      const this_ = this;
      utils.getOnlineFormData(true).then(
        async formDataStr => {
          let item = utils.indexOfList(this_.rowsBtn, "alias", this_.btnAilas);
          let afterScript = item.afterScript; //后置脚本
          let afterScriptResult = await this.tempScript(afterScript);
          if (afterScriptResult) {
            let data = this_.handleFormData(formDataStr);
            if (!data.opinion) {
              if (
                this_.actionName == "opposeTrans" ||
                this_.actionName == "oppose"
              ) {
                this_.$message.warning("请输入反对意见");
                return;
              }
              data.opinion = this_.text = "同意";
            }
            if (
              (this_.choiceExcutor || this_.jumpType) &&
              !this_.taskStatusArray.includes(this_.status)
            ) {
              this.$loading({ fullscreen: true });
              this_.$store
                .dispatch("storeProcess/getAfterJumpNodes", {
                  taskId: this_.taskId,
                  data: data.data,
                  defId: "",
                  instId: ""
                })
                .then(res => {
                  this.afterJumpNodes = res;
                  this.$loading().close();
                  let personSelect = true;
                  let isClean = false;
                  if (
                    this_.instStatus == "back" ||
                    this_.instStatus == "backToStart"
                  ) {
                    //驳回配置不是选择回到本节点 //这段没必要把处理人置空，隐藏该逻辑
                    // if (res.targetNode != "direct") {
                    //   personSelect = false;
                    //   if (res.afterNodes && res.afterNodes.length > 0) {
                    //     res.afterNodes.forEach(item => (item.excutorList = []));
                    //     this.afterJumpNodes = res;
                    //   }
                    // }
                  } else {
                    isClean = true;
                  }
                  if (
                    res.targetNode == "direct" ||
                    this_.extraConfig.noPersonSelect ||
                    res.afterNodes.length == 0 ||
                    (personSelect &&
                      res.afterNodes.length == 1 &&
                      res.afterNodes[0].excutorList != undefined &&
                      res.afterNodes[0].excutorList.length > 0)
                  ) {
                    this_.disabled = true;
                    this_
                      .$confirm("确认办理此任务?", "提示", {
                        cancelButtonText: "取消",
                        confirmButtonText: "确定",
                        type: "warning",
                        closeOnClickModal: false
                      })
                      .then(() => {
                        this.$loading({ fullscreen: true });
                        this_.$store
                          .dispatch("storeProcess/complete", {
                            data,
                            message: this_.extraConfig.dimissionTips
                          })
                          .then(res => {
                            this.$loading().close();
                            if (res.code === "210004") {
                              if (
                                !this.extraConfig.noPersonSelect &&
                                res.showPersonSelection
                              ) {
                                let afterNodeValue = res.value;
                                this.$loading().close();
                                this.showPersonSelection(
                                  afterNodeValue,
                                  data,
                                  formDataStr
                                );
                              }
                            } else {
                              const { sourceFrom } = this_.$route.query;
                              if (sourceFrom && sourceFrom === "mvue") {
                                window.close();
                              }
                              if (this_.token != null) {
                                window.close();
                              } else {
                                this_.handleRouterBack();
                              }
                            }
                          });
                      })
                      .finally(() => {
                        this.$loading().close();
                        this_.disabled = false;
                      });
                  } else {
                    if (isClean) {
                      this.afterJumpNodes.afterNodes.forEach(item => {
                        item.excutorList = [];
                      });
                    }
                    this_.$refs.taskSelectDestination.showDailog(
                      data.data,
                      data.files,
                      data.zfiles,
                      data.opinion,
                      {
                        exceptSelectNodeIds: this.extraConfig
                          .exceptSelectNodeIds,
                        afterJumpNodes: this.afterJumpNodes
                      }
                    );
                  }
                });
            } else {
              this_.disabled = true;
              let tipMsg = "确认办理此任务?";
              if (
                this.actionName == "agree" &&
                this.status == "SIGNSEQUENCEED"
              ) {
                this.$http
                  .get(
                    "${bpmRunTime}/runtime/task/v1/nextExecutor?taskId=" +
                      this.taskId
                  )
                  .then(response => {
                    if (response.data.state && response.data.value) {
                      tipMsg = `下一步的执行人为：${response.data.value.name}。<br/> 您确定要提交吗？`;
                    }
                    this.$confirm(tipMsg, "提示", {
                      cancelButtonText: "取消",
                      confirmButtonText: "确定",
                      type: "warning",
                      closeOnClickModal: false,
                      dangerouslyUseHTMLString: true
                    })
                      .then(() => {
                        this.$store
                          .dispatch("storeProcess/complete", {
                            data,
                            message: this_.extraConfig.dimissionTips
                          })
                          .then(() => {
                            const { sourceFrom } = this.$route.query;
                            if (sourceFrom && sourceFrom === "mvue") {
                              window.close();
                            }
                            if (this.token != null) {
                              window.close();
                            } else {
                              this.handleRouterBack();
                            }
                          });
                      })
                      .finally(() => {
                        this.disabled = false;
                      });
                  });
                return;
              }

              let conFirmText =
                this.procDefKey == "yxznbmxsglyydj" &&
                this.nodeId == "UserTask5"
                  ? "请核对确认点将接单数据是否无误!"
                  : "确认办理此任务?";
              this_
                .$confirm(conFirmText, "提示", {
                  cancelButtonText: "取消",
                  confirmButtonText: "确定",
                  type: "warning",
                  closeOnClickModal: false
                })
                .then(() => {
                  this.$loading({ fullscreen: true });
                  this_.$store
                    .dispatch("storeProcess/complete", {
                      data,
                      message: this_.extraConfig.dimissionTips
                    })
                    .then(res => {
                      this.$loading().close();
                      if (res.code === "210004") {
                        if (
                          !this.extraConfig.noPersonSelect &&
                          res.showPersonSelection
                        ) {
                          let afterNodeValue = res.value;
                          this.showPersonSelection(
                            afterNodeValue,
                            data,
                            formDataStr
                          );
                        }
                      } else {
                        const { sourceFrom } = this.$route.query;
                        if (sourceFrom && sourceFrom === "mvue") {
                          window.close();
                        }
                        this.$loading().close();
                        if (this_.token != null) {
                          window.close();
                        } else {
                          this_.handleRouterBack();
                        }
                      }
                    });
                })
                .finally(() => {
                  this.$loading().close();
                  this_.disabled = false;
                });
            }
          }
        },
        reason => {
          //TODO iframe表单
          if (reason == 3) {
            this_.$message.warning("请正确的填写表单内容.");
          }
        }
      );
    },
    //同意
    taskAgree() {
      this.actionName = "agree";
      this.doNext();
    },
    //同意（流转）
    taskAgreeTrans() {
      this.actionName = "agreeTrans";
      this.doNext();
    },
    //反对
    taskOppose() {
      this.actionName = "oppose";
      this.doNext();
    },
    //反对（流转）
    taskOpposeTrans() {
      this.actionName = "opposeTrans";
      this.doNext();
    },
    // 重新选人
    showPersonSelection(afterNode, data, formDataStr) {
      const this_ = this;
      const afterNodeValue = afterNode.reduce((prev, cur) => {
        prev.push(cur.nextNodeId);
        return prev;
      }, []);
      //如果下一个节点有人离职
      this_.$store
        .dispatch("storeProcess/getNextNodes", {
          taskId: this_.taskId,
          data: data.data,
          defId: "",
          instId: "",
          nodeId: afterNodeValue.join()
        })
        .then(res => {
          this.afterJumpNodes = res;
          this.afterJumpNodes.choiceExcutor = "candidate";
          this.afterJumpNodes.jumpType = "select";
          // 历史候选人离职时，历史候选人置空
          this.afterJumpNodes.afterNodes.map(item => {
            if (item.nodeId === afterNodeValue) {
              item.excutorList = [];
            }
          });
          let formData = {};
          if (formDataStr.businessKey) {
            formData = formDataStr;
            formData.data = "";
          } else {
            formData.data = Base64.encode(formDataStr);
          }
          this.$refs.taskSelectDestination.showDailog(
            formData,
            "",
            "",
            data.opinion,
            {
              exceptSelectNodeIds: this.extraConfig.exceptSelectNodeIds,
              afterJumpNodes: this.afterJumpNodes,
              leaveNodeIds: [afterNodeValue]
            }
          ); //父组件调用子组件方法
        });
    }
  },
  created() {
    this.checkInstStatus();
    if (this.type == "done") {
      this.dailogTitle = "撤回";
      this.isHand = true;
    } else if (this.type == "request") {
      this.dailogTitle = "撤回到发起人";
      this.isHand = false;
    }
  }
});
</script>

<style lang="stylus" scoped>
.action-container {
  border-bottom: 1px solid #ebeef5;
  padding-bottom: 10px;
}

.action-container > span {
  border-left: 3px solid var(--primary-color);
  font-weight: bold;
  font-size: 14px;
  padding-left: 10px;
  color: #666;
}

.action-content {
  padding: 20px 0;
}

.action-group {
  padding-top: 10px;
}

.action-btn {
  float: left;
  padding-right: 5px;
}

.btn_region {
  position: fixed;
  bottom: 0px;
  z-index: 100;
  width: 85%;
}

.btn_region_in {
  margin: 0 auto;
  background-color: #fff;
}

.region {
  padding-top: 10px;
}
</style>
