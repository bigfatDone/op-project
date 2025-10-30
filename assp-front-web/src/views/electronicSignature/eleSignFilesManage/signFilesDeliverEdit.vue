<template>
  <div
    v-if="isShowPage"
    class="createEleDeliver"
    v-loading.fullscreen.lock="fullscreenLoading"
  >
    <el-form
      ref="form"
      :model="formParams"
      :rules="formRules"
      label-width="150px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="资料发布名称" prop="name">
            <el-input
              v-model="formParams.name"
              placeholder="请输入活动名称"
              :maxlength="50"
              :disabled="isViewPage"
            ></el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="所属事业部" prop="belongMarketClassify">
            <classifySelector
              ref="djRelation"
              v-model="formParams.belongMarketClassify"
              :permission="isViewPage ? 'r' : 'w'"
              :showAllClassify="isViewPage"
              :updateClassify="updateClassify"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="资料类型" prop="type">
            <el-select
              v-model="formParams.type"
              placeholder="请选择"
              clearable
              :disabled="isViewPage"
            >
              <el-option
                v-for="item in eleTemplateTypeList"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              ></el-option>
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="接收范围" prop="receiveRange">
            <EipUserAllSelector
              v-model="formParams.receiveRange"
              :config="{}"
              :ganged="{ bind: { '': '' } }"
              :permission="isViewPage ? 'r' : 'w'"
              :tabsConfig="['agent_position', 'agent_market']"
            ></EipUserAllSelector>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="发布说明" prop="requiredDesc">
            <el-input
              type="textarea"
              :rows="5"
              placeholder="请输入说明，限制1000字"
              v-model="formParams.requiredDesc"
              :maxlength="1000"
              show-word-limit
              :disabled="isViewPage"
            >
            </el-input>
          </el-form-item>
        </el-col>
      </el-row>
      <el-form-item>
        <el-button @click="router.back()">返回</el-button>
        <el-button v-if="!isViewPage" type="primary" @click="saveEleDeliver"
          >发布</el-button
        >
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import {
  computed,
  defineComponent,
  getCurrentInstance,
  ref,
  onUnmounted
} from "vue-demi";
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector";
import OpEditor from "@/views/marketSubsidy/components/OpEditor";
import projectMixins from "../mixins/index";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import { Message } from "element-ui";
import electronicSignature from "@/api/electronicSignature";
import moment from "moment";
import { saveAs } from "file-saver";
import eventBus from "@/views/electronicSignature/components/eventbus";
import investment from "@/api/investment";

export default defineComponent({
  name: "createEleDeliver",
  mixins: [projectMixins],
  components: {
    classifySelector,
    EipUserAllSelector,
    OpEditor
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const vm = getCurrentInstance();
    const fullscreenLoading = ref(false);
    const fileToUpload = ref(null);
    const { $refs } = proxyGetCurrentInstance();
    const formParams = ref({
      id: "",
      name: "",
      belongMarketClassify: "",
      belongMarketClassifyName: "",
      type: "",
      receiveRange: {},
      requiredDesc: ""
    });
    const checkReceiveRange = (rule, value, callback) => {
      let receiveRangeLength = 0;
      if (JSON.stringify(value) !== "{}") {
        for (let key in value) {
          receiveRangeLength += value[key].length;
        }
      }
      if (
        JSON.stringify(value) === "{}" ||
        (JSON.stringify(value) !== "{}" && !receiveRangeLength)
      ) {
        callback(new Error("请选择接收范围"));
      } else {
        callback();
      }
    };
    const formRules = {
      name: [
        { required: true, message: "请输入资料发布名称", trigger: "change" }
      ],
      belongMarketClassify: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      type: [{ required: true, message: "请选择资料类型", trigger: "change" }],
      receiveRange: [{ validator: checkReceiveRange, trigger: "change" }]
    };
    const eleTemplateLoading = ref(false);
    const isShowPage = ref(false);
    const eleDeliverDetail = ref({});
    const isViewPage = computed(() => {
      return route.name === "signFilesDeliverView";
    });
    const allMarketClassifyList = ref({});

    const updateClassify = marketClassify => {
      allMarketClassifyList.value = marketClassify;
    };
    const getSaveParams = type => {
      return new Promise(resolve => {
        let ajaxName = "createDataRelease";
        if (route.query.businessId) {
          ajaxName = "updateDataRelease";
        }
        let message = "活动已成功发布！";
        let ajaxParams = Object.assign({}, formParams.value);
        ajaxParams.receiveRange = JSON.stringify(ajaxParams.receiveRange);
        const classsifyObj = allMarketClassifyList.value.find(
          x =>
            x.orgBelongMarketClassify === formParams.value.belongMarketClassify
        );
        ajaxParams.belongMarketClassifyName =
          classsifyObj.orgBelongMarketClassifyName;
        delete ajaxParams.importTableData;
        resolve({ ajaxName, ajaxParams, message });
      });
    };
    const validateFormKey = () => {
      return new Promise((resolve, reject) => {
        $refs.form.validate(valid => {
          if (valid) {
            resolve(true);
          } else {
            reject(false);
          }
        });
      });
    };
    const saveEleDeliver = async () => {
      await validateFormKey();
      const { ajaxName, ajaxParams, message } = await getSaveParams();
      fullscreenLoading.value = true;
      electronicSignature[ajaxName](ajaxParams).then(res => {
        fullscreenLoading.value = false;
        if (res.status) {
          Message.success(message);
          router.back();
        } else {
          Message(res.message);
        }
      });
    };
    const getEleDeliverDetail = () => {
      eleDeliverDetail.value = JSON.parse(route.query.data);
      for (let key in formParams.value) {
        if (key === "receiveRange") {
          formParams.value[key] = JSON.parse(eleDeliverDetail.value[key]);
        } else {
          formParams.value[key] = eleDeliverDetail.value[key];
        }
      }
      isShowPage.value = true;
    };
    if (!route.query.businessId) {
      isShowPage.value = true;
    } else {
      getEleDeliverDetail();
    }
    return {
      router,
      route,
      fullscreenLoading,
      fileToUpload,
      formParams,
      formRules,
      eleTemplateLoading,
      isShowPage,
      eleDeliverDetail,
      isViewPage,
      updateClassify,
      validateFormKey,
      saveEleDeliver,
      getEleDeliverDetail
    };
  }
});
</script>

<style lang="scss" scoped>
.createEleDeliver {
  margin-right: 50px;
  .exportMsg {
    font-size: 12px;
    color: #999;
  }
  .downloadMsg {
    padding-left: 20px;
    font-size: 12px;
    color: #999;
  }
  .elTagContent {
    margin-right: 10px;
  }
  .pagination {
    text-align: right;
    padding-top: 10px;
  }
  .collapsetitle {
    border-left: 3px solid var(--primary-color);
    font-weight: bold;
    font-size: 16px;
    padding-left: 10px;
    color: #666;
    height: 15px;
  }
}
</style>
