<!-- 申请服务商售后弹窗 -->
<template>
  <div>
    <el-dialog
      title="申请服务商售后"
      :visible.sync="visiable"
      @close="cloeseDialog"
      destroy-on-close
    >
      <el-form :model="params" ref="applySupportForm" :rules="rules">
        <el-row>
          <el-col :span="12">
            <el-form-item label="是否过保" prop="inWarranty">
              <el-radio-group v-model="params.inWarranty">
                <el-radio :label="true">保内</el-radio>
                <el-radio :label="false">保外</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item
              label="服务类型"
              prop="serviceType"
              v-if="serviceTypeList.length"
            >
              <el-select
                clearable
                v-model="params.serviceType"
                placeholder="请选择服务类型"
              >
                <el-option
                  v-for="(item, index) in serviceTypeList"
                  :key="index"
                  :label="item.label"
                  :value="item.value"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item
              label="K3账户"
              :prop="detailData.otherCategory !== 'CDBH' ? 'k3Account' : ''"
            >
              <K3SelectDialog
                :currentK3="params.k3AccountName"
                :detailData="detailData"
                @getK3Data="getK3Data"
              ></K3SelectDialog>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="K3编码">
              <span>{{ params.k3Account }}</span>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="说明缘由或希望如何解决" prop="msgContent">
          <el-input
            type="textarea"
            v-model="params.msgContent"
            maxlength="500"
            :rows="3"
            show-word-limit
          >
          </el-input>
        </el-form-item>
      </el-form>
      <div>
        申请服务商售后，若是保外，将产生费用。<br />
        申请后，将由集团售后相关人员审核后派单给外部服务商。<br />
        是否确认继续申请？
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="cloeseDialog">取 消</el-button>
        <template v-if="priceList.length">
          <el-button
            v-for="(item, index) in priceList"
            :key="index"
            @click="viewPriceList(item)"
            >查看价格表{{ priceList.length > 1 ? index + 1 : "" }}</el-button
          >
        </template>
        <el-button type="primary" @click="affirm">确 定</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { defineComponent, ref, watch } from "@vue/composition-api";
import consumerSalesService from "@/api/consumerSalesService";
import { Message, MessageBox } from "element-ui";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import K3SelectDialog from "../components/k3SelectDialog";
import dictionary from "@/views/consumerSalesService/hooks/dictionary";

export default defineComponent({
  components: {
    K3SelectDialog
  },
  props: {
    serviceProviderApplyDialogVisible: {
      type: Boolean,
      default: false
    },
    orderId: {
      type: String,
      default: ""
    },
    detailData: {
      type: Object,
      default: () => {}
    },
    serveDetalisGetData: {
      type: Function,
      default: null
    },
    processingRecordGetData: {
      type: Function,
      default: null
    }
  },
  setup(props, { emit }) {
    const { serviceTypeList, getServiceTypeList } = dictionary();
    watch(
      () => props.serviceProviderApplyDialogVisible,
      (newVal, oldVal) => {
        visiable.value = newVal;
        if (newVal) {
          params.value.inWarranty = props.detailData.inWarranty;
          params.value.serviceType = props.detailData.serviceType;
          params.value.k3Account = props.detailData.k3Account;
          params.value.k3AccountName = props.detailData.k3AccountName;
          params.value.orgId = props.detailData.orgId;
          params.value.orgNo = props.detailData.orgNo;
          params.value.orgName = props.detailData.orgName;
          params.value.orgShortName = props.detailData.orgShortName;
          params.value.orgBelongMarketClassify =
            props.detailData.belongMarketClassify;
          params.value.orgBelongMarketClassifyName =
            props.detailData.belongMarketClassifyName;
          getServiceTypeList(
            { otherCategory: props.detailData.otherCategory },
            "AFTER_SALE"
          );
          getPriceList();
          setTimeout(() => {
            if (
              !params.value.serviceType &&
              serviceTypeList.value.length == 1
            ) {
              params.value.serviceType = serviceTypeList.value[0].value;
            }
          }, 1000);
        }
      }
    );
    const router = useRouter();
    let params = ref({
      orderId: props.orderId,
      msgContent: "",
      inWarranty: null,
      serviceType: "",
      k3Account: "",
      k3AccountName: "",
      orgId: "",
      orgNo: "",
      orgName: "",
      orgShortName: "",
      orgBelongMarketClassify: "",
      orgBelongMarketClassifyName: ""
    });
    let count = ref(0);
    const cloeseDialog = () => {
      emit("update:serviceProviderApplyDialogVisible", false);
    };
    let applySupportForm = ref(null);
    let visiable = ref(false);
    const rules = {
      inWarranty: [
        { required: true, message: "请选择是否过保", trigger: "change" }
      ],
      serviceType: [
        { required: true, message: "请选择服务类型", trigger: "change" }
      ],
      k3Account: [
        { required: true, message: "请选择K3账户", trigger: "change" }
      ]
      // msgContent: [
      //   { required: true, message: "请说明缘由或希望如何解决", trigger: "blur" }
      // ]
    };
    const priceList = ref([]);
    const getK3Data = row => {
      params.value.k3Account = row.orgK3Code;
      params.value.k3AccountName = row.orgK3Name;
      params.value.orgId = row.orgId;
      params.value.orgNo = row.orgNo;
      params.value.orgName = row.orgName;
      params.value.orgShortName = row.orgSimpleName;
      params.value.orgBelongMarketClassify = row.orgBelongMarketClassify;
      params.value.orgBelongMarketClassifyName =
        row.orgBelongMarketClassifyName;
    };

    const affirm = () => {
      applySupportForm.value.validate(valid => {
        if (valid) {
          consumerSalesService
            .marketsupplierUpgrade(params.value)
            .then(res => {
              if (res.status === 200 && res.data.status) {
                Message.success("操作成功");
                cloeseDialog();
                let innerUsers = res.data.data.map(item => item.name).join(",");
                if (innerUsers.length) {
                  MessageBox.alert(
                    `集团人员: ${innerUsers} 已收到待办，请等待其处理~`,
                    "提交至集团",
                    {
                      dangerouslyUseHTMLString: true,
                      confirmButtonText: "我知道了"
                    }
                  );
                }
                setTimeout(() => {
                  props.processingRecordGetData();
                  props.serveDetalisGetData();
                }, 2000);
              }
            })
            .finally(() => {
              cloeseDialog();
            });
        }
      });
    };
    const getPriceList = () => {
      priceList.value = [];
      consumerSalesService
        .getPriceFileList({
          otherCategory: props.detailData.otherCategory,
          belongMarketClassifyName: props.detailData.belongMarketClassifyName,
          bigChannel: props.detailData.bigChannel,
          middleChannelCode: props.detailData.midChannel,
          regionCode: props.detailData.customerRegion
        })
        .then(res => {
          if (res.data.status && res.data.data.length) {
            priceList.value = res.data.data;
          }
        });
    };
    const viewPriceList = data => {
      window.open(`${window.context.fileViewPath}${data.ossKey}`);
    };

    return {
      cloeseDialog,
      count,
      affirm,
      params,
      applySupportForm,
      rules,
      visiable,
      getK3Data,
      serviceTypeList,
      priceList,
      viewPriceList
    };
  }
});
</script>

<style lang="scss" scoped></style>
