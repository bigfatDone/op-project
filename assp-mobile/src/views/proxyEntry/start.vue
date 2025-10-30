<template>
  <div class="page">
    <van-sticky>
      <HeaderBar>
        <span slot="title">{{ route.query.title }}</span>
      </HeaderBar>
    </van-sticky>
    <div class="page_content">
      <el-form
        @submit.prevent
        label-position="left"
        label-width="125px"
        :rules="rules"
        ref="ruleForm"
        :model="params"
      >
        <el-collapse :value="['custmer', 'qualify']">
          <el-collapse-item title="客户信息" name="custmer">
            <template slot="title">
              <div class="title">客户基本信息</div>
            </template>
            <el-row>
              <el-col :span="24">
                <el-form-item label="客户姓名" prop="customer_name">
                  <el-input
                    v-model="params.customer_name"
                    placeholder="请输入"
                    maxlength="20"
                  ></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="客户电话" prop="customer_phone">
                  <el-input
                    v-model="params.customer_phone"
                    placeholder="请输入"
                    type="tel"
                  >
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="客户所在地区" prop="customer_area_code">
                  <op-region-select
                    v-model="params.customer_area_code"
                    @chooseRegionData="chooseRegionData"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="客户详细地址" prop="customer_addr">
                  <el-input
                    v-model="params.customer_addr"
                    placeholder="请输入"
                    type="textarea"
                    :rows="3"
                    maxlength="200"
                  >
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
          <el-collapse-item title="安装信息" name="qualify">
            <template slot="title">
              <div class="title">安装信息</div>
            </template>
            <el-row>
              <el-col :span="24">
                <el-form-item label="安装时间" prop="install_time">
                  <el-date-picker
                    v-model="params.install_time"
                    type="date"
                    placeholder="选择日期"
                    style="width: 100%;"
                    format="yyyy-MM-dd "
                    value-format="yyyy-MM-dd"
                  >
                  </el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="产品类别" prop="product_type">
                  <el-select
                    v-model="params.product_type"
                    placeholder="请选择"
                    style="width: 100%;"
                    @change="changeProductType"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in productTypeOptions"
                      :key="item.name"
                      :label="item.name"
                      :value="item.name"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="产品型号" prop="product_mode">
                  <el-select
                    v-model="params.product_mode"
                    placeholder="请选择"
                    style="width: 100%;"
                    clearable
                    filterable
                  >
                    <el-option
                      v-for="item in productModeOptions"
                      :key="item.name"
                      :label="item.name"
                      :value="item.name"
                    >
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-collapse-item>
        </el-collapse>
      </el-form>
    </div>
    <div class="page_footer">
      <van-button
        type="primary"
        size="normal"
        color="#f08519"
        class="page_footer_btn"
        @click="save('sub')"
        >提交申请</van-button
      >
      <van-button
        type="primary"
        color="#f08519"
        size="normal"
        plain
        class="page_footer_btn"
        @click="toEntryList()"
        >填报记录</van-button
      >
    </div>
  </div>
</template>
<script>
import Vue from "vue";
import {
  defineComponent,
  ref,
  getCurrentInstance,
  computed,
  onMounted
} from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import useUserInfo from "@/hooks/useUserInfo";
import { Toast, Sticky } from "vant";
import { OpRegionSelect } from "@oppein/oppein-component";
import proxyEntry from "@/api/proxyEntry";
import base64 from "js-base64";
import dayjs from "dayjs"; //日期格式化插件
import { title } from "@oppein/op-web-form";

Vue.use(Sticky);
Vue.use(OpRegionSelect, { mode: "mobile" });

export default defineComponent({
  setup() {
    const route = useRoute();
    const router = useRouter();
    const vm = getCurrentInstance();
    const ruleForm = ref(null);
    const params = ref({
      org_name: "",
      org_id: "",
      org_no: "",
      classify_name: "",
      classify_code: "",
      customer_name: "",
      customer_phone: "",
      customer_area: "",
      customer_area_code: "",
      customer_addr: "",
      distributor_phone: "",
      distributor_name: "",
      submit_time: "",
      install_time: "",
      product_type: "",
      form_instance_id: "",
      product_mode: ""
    });
    const activityDetail = ref({});
    const productTypeOptions = ref([]);
    const productModeOptions = ref([]);
    const rules = ref({
      customer_name: [
        { required: true, message: "请输入客户姓名", trigger: "blur" }
      ],
      customer_phone: [
        {
          required: true,
          message: "请输入客户电话",
          pattern: /1[3-9]\d{9}/,
          trigger: "blur"
        }
      ],
      customer_area_code: [
        {
          required: true,
          message: "请选择客户所在地区",
          trigger: ["blur", "change"]
        }
      ],
      customer_addr: [
        { required: true, message: "请输入客户详细地址", trigger: "blur" }
      ],
      install_time: [
        {
          required: true,
          message: "请选择安装时间",
          trigger: ["blur", "change"]
        }
      ],
      product_type: [
        {
          required: true,
          message: "请选择产品类别",
          trigger: ["blur", "change"]
        }
      ],
      product_mode: [
        {
          required: true,
          message: "请选择产品型号",
          trigger: ["blur", "change"]
        }
      ]
    });
    function back() {
      router.go(-1);
    }
    function chooseRegionData(regionData) {
      if (regionData.pidsName) {
        let pidsName = regionData.pidsName.split(".");
        pidsName.shift();
        params.value.customer_area = pidsName.join("");
      }
    }
    function save() {
      ruleForm.value.validate(async valid => {
        if (valid) {
          const isLoading = Toast.loading({
            duration: 0,
            mask: true,
            message: "正在加载..."
          });
          const paramsData = {
            extendParams: {},
            formData: Base64.encode(
              JSON.stringify({
                dyfo_cddls_info: params.value
              })
            ),
            modelKey: "CDDLSKHTZBLC",
            scenario: "START"
          };
          const res = await proxyEntry.createFlowForm(paramsData);
          if (res.status) {
            proxyEntry
              .startFlow({ ...paramsData, businessKey: res.data.businessKey })
              .then(res => {
                if (res.status) {
                  Toast.success("提交成功");
                  isLoading.clear();
                  setTimeout(() => {
                    back();
                  }, 1000);
                }
              });
          }
        } else {
          Toast.fail("请检查页面必填项，带*号需填写完才能提交！");
        }
      });
    }
    function getFormDetail() {
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      proxyEntry.getFlowKey("CDDLSKHTZBLC").then(res => {
        if (res.status) {
          proxyEntry
            .getInitForm({
              id: res.data,
              type: "H5"
            })
            .then(res => {
              if (res.status) {
                params.value = res.data.data.dyfo_cddls_info;
                params.value.activity_id = route.query.id;
                params.value.activity_title = route.query.title;
                params.value.org_name = route.query.orgName;
                params.value.org_id = route.query.orgId;
                params.value.org_no = route.query.orgNo;
                params.value.distributor_name = route.query.distributorName;
                params.value.distributor_phone = route.query.distributorNumber;
                params.value.submit_time = dayjs().format(
                  "YYYY-MM-DD HH:mm:ss"
                );
                params.value.classify_name = activityDetail.value.classifyName;
                params.value.classify_code = activityDetail.value.classifyCode;
                isLoading.clear();
              }
            });
        }
      });
    }
    function getCategoryTreeList(val) {
      const isLoading = Toast.loading({
        duration: 0,
        mask: true,
        message: "正在加载..."
      });
      const paramsData = {
        businessType: "DISTRIBUTORS_PRODUCT",
        parentId: val
      };
      proxyEntry.getCategoryTreeList(paramsData).then(res => {
        if (res.status) {
          if (val === "0") {
            productTypeOptions.value = res.data;
          } else {
            productModeOptions.value = res.data;
          }
          isLoading.clear();
        }
      });
    }
    function changeProductType(val) {
      params.value.product_mode = "";
      if (val) {
        let peek = productTypeOptions.value.find(item => item.name === val);
        getCategoryTreeList(peek.id);
      } else {
        productModeOptions.value = [];
      }
    }
    function toEntryList() {
      router.push({
        name: "proxyEntryEntryList",
        query: {
          id: route.query.id,
          title: route.query.title
        }
      });
    }
    function getActivityClassify() {
      return new Promise(resolve => {
        proxyEntry.getActivityClassify(route.query.id).then(res => {
          if (res.status) {
            activityDetail.value = res.data;
            resolve(true);
          }
        });
      });
    }
    onMounted(async () => {
      await getActivityClassify();
      getFormDetail();
      getCategoryTreeList("0");
    });
    return {
      route,
      rules,
      ruleForm,
      params,
      activityDetail,
      productTypeOptions,
      productModeOptions,
      chooseRegionData,
      changeProductType,
      save,
      back,
      toEntryList
    };
  }
});
</script>
<style lang="scss" scoped>
.page {
  .title {
    font-weight: 600;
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
    position: absolute;
    bottom: 0;
    background-color: white;
    z-index: 999;
    &_btn {
      border-radius: 5px;
      margin: 0 10px;
      height: 32px;
      width: 100px;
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
