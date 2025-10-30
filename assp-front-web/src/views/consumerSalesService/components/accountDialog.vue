<template>
  <el-dialog
    title="修改扣款信息"
    :visible.sync="visiable"
    destroy-on-close
    width="1000px"
  >
    <el-form v-model="accountObj" label-width="160px">
      <el-row>
        <el-col>
          <div class="accountTips">
            以当前信息同步给BPM【商场费用补贴申请单】
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="经办人">
            <op-user-selector
              v-if="!isView"
              v-model="accountObj.applyPersonName"
              :append-to-body="true"
              checked-status-key="id"
              single
              :config="{
                name: 'accountObj.applyPersonName',
                account: 'accountObj.applyPersonNo',
                departmentSuperName: 'accountObj.applyDeptName'
              }"
              @onConfirm="onConfirm"
            />
            <span v-else>{{ accountObj.applyPersonName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="经办人工号">
            <span>{{ accountObj.applyPersonNo }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="经办部门">
            <span>{{ accountObj.applyDeptName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="申请日期">
            <el-date-picker
              v-if="!isView"
              v-model="accountObj.createDt"
              type="date"
              placeholder="选择日期"
            >
            </el-date-picker>
            <span v-else>{{
              accountObj.createDt | dataFormat("YYYY-MM-DD")
            }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="单据类型">
            {{ bpmTypeMap[accountObj.bpmType] }}
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="当年承担">
            <el-select
              v-if="!isView"
              clearable
              v-model="accountObj.currentYear"
              placeholder="当年承担"
            >
              <el-option label="是" :value="1"></el-option>
              <el-option label="否" :value="0"></el-option>
            </el-select>
            <span v-else>{{ accountObj.currentYear === 1 ? "是" : "否" }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="物料名称">
            <el-input
              v-if="!isView"
              v-model="accountObj.materielName"
              placeholder="物料名称"
            ></el-input>
            <span v-else>{{ accountObj.materielName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="物料编码">
            <el-input
              v-if="!isView"
              v-model="accountObj.materielCode"
              placeholder="物料编码"
            ></el-input>
            <span v-else>{{ accountObj.materielCode }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="经销商需付金额">
            <el-input
              type="number"
              v-if="!isView"
              v-model="accountObj.bpmAmount"
              placeholder="经销商需付金额"
            ></el-input>
            <span v-else>{{ accountObj.bpmAmount }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <div class="accountTips">
            ①以上金额若为0，则系统不触发扣经销商款；②若为正数，则扣经销商款；③若为负数，系统不做支付，需您另外走财务单支付。
          </div>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="集团确认扣款K3客户">
            <K3SelectDialog
              v-if="!isView"
              :currentK3="accountObj.groupConfirmK3AccountName"
              :detailData="accountObj"
              @getK3Data="getK3Data"
            ></K3SelectDialog>
            <span v-else>{{ accountObj.groupConfirmK3AccountName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="集团确认扣款K3编码">
            <span>{{ accountObj.groupConfirmK3Account }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="收益承担部门">
            <el-input
              v-if="!isView"
              v-model="accountObj.profitDepartName"
              placeholder="收益承担部门"
            ></el-input>
            <span v-else>{{ accountObj.profitDepartName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="收益承担部门编码">
            <el-input
              v-if="!isView"
              v-model="accountObj.profitDepartCode"
              placeholder="收益承担部门编码"
            ></el-input>
            <span v-else>{{ accountObj.profitDepartCode }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="承担部门组织">
            <el-input
              v-if="!isView"
              v-model="accountObj.profitOrgName"
              placeholder="承担部门组织"
            ></el-input>
            <span v-else>{{ accountObj.profitOrgName }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="承担部门组织编码">
            <el-input
              v-if="!isView"
              v-model="accountObj.profitOrgCode"
              placeholder="承担部门组织编码"
            ></el-input>
            <span v-else>{{ accountObj.profitOrgCode }}</span>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row>
        <el-col>
          <div class="accountTips">
            外部服务商师傅与客户预约上门后，系统将自动从K3账户扣款~
          </div>
        </el-col>
      </el-row>
      <el-form-item>
        <el-button @click="visiable = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确定</el-button>
      </el-form-item>
    </el-form>
  </el-dialog>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message } from "element-ui";
import { useRouter } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import K3SelectDialog from "../components/k3SelectDialog";

export default defineComponent({
  components: {
    K3SelectDialog
  },
  props: {
    isView: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const visiable = ref(false);
    const loading = ref(false);
    const accountObj = ref({});
    const bpmTypeMap = {
      CHARGE: "费用单",
      SUBSIDY: "补贴单"
    };

    const getK3Data = row => {
      accountObj.value.groupConfirmK3Account = row.orgK3Code;
      accountObj.value.groupConfirmK3AccountName = row.orgK3Name;
    };
    const openDialog = row => {
      visiable.value = true;
      accountObj.value = Object.assign({}, row);
    };
    const handleConfirm = () => {
      if (props.isView) {
        visiable.value = false;
        emit("handleUpdata");
        return;
      }
      loading.value = true;
      consumerSalesService
        .updateBpmInfo(accountObj.value)
        .then(res => {
          if (res.data.status) {
            visiable.value = false;
            Message.success("修改成功");
            emit("upDataList");
          }
        })
        .finally(() => {
          loading.value = false;
        });
    };
    const onConfirm = user => {
      if (user && user[0]) {
        accountObj.value.applyPersonId = user[0].id;
        accountObj.value.applyPersonName = user[0].name;
        accountObj.value.applyPersonNo = user[0].account;
        accountObj.value.applyDeptName = user[0].departmentName;
        accountObj.value.applyDeptCode = user[0].departmentId;
      } else {
        accountObj.value.applyPersonId = "";
        accountObj.value.applyPersonName = "";
        accountObj.value.applyPersonNo = "";
        accountObj.value.applyDeptName = "";
        accountObj.value.applyDeptCode = "";
      }
    };

    return {
      visiable,
      accountObj,
      bpmTypeMap,
      openDialog,
      handleConfirm,
      getK3Data,
      onConfirm
    };
  }
});
</script>

<style lang="scss" scoped>
.accountTips {
  color: red;
  padding-left: 20px;
}
</style>
