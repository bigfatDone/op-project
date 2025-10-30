<template>
  <div class="editInfoTemplate" v-loading.fullscreen.lock="fullscreenLoading">
    <!--    <goBackHeader style="background-color: white;;" />-->
    <div class="searchHeader">
      <el-form
        :model="formParams"
        ref="ruleForm"
        :rules="rules"
        label-width="120px"
      >
        <el-card shadow="never">
          <div slot="header" class="clearfix">
            <span class="card-title">基本信息</span>
          </div>
          <el-form-item label="活动名称" prop="name">
            <el-col :span="8">
              <el-input v-model="formParams.name" clearable></el-input>
            </el-col>
          </el-form-item>
          <el-row>
            <el-col :span="11">
              <el-form-item label="所属事业部" prop="belongMarketClassify">
                <classifySelector v-model="formParams.belongMarketClassify" />
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item label="活动类型" prop="activityType">
                <el-select
                  v-model="formParams.activityType"
                  placeholder="请选择活动类型"
                >
                  <el-option label="征订" value="1"></el-option>
                </el-select> </el-form-item
            ></el-col>
            <el-col :span="11">
              <el-form-item label="活动开始时间" prop="startDt">
                <el-date-picker
                  type="datetime"
                  placeholder="选择活动开始时间"
                  value-format="timestamp"
                  :picker-options="pickerOptions"
                  v-model="formParams.startDt"
                  style="width: 100%;"
                  placement="bottom-start"
                ></el-date-picker>
              </el-form-item>
            </el-col>
            <el-col :span="11">
              <el-form-item label="活动结束时间" prop="endDt">
                <el-date-picker
                  type="datetime"
                  :picker-options="endPickerOptions"
                  value-format="timestamp"
                  placeholder="选择活动结束时间"
                  v-model="formParams.endDt"
                  placement="bottom-start"
                  style="width: 100%;"
                ></el-date-picker></el-form-item
            ></el-col>
          </el-row>
          <el-form-item label="活动内容" required>
            <el-table
              :data="formParams.activityContentList"
              border
              style="width: 100%"
            >
              <el-table-column
                fixed
                prop="materialCode"
                label="物料编号"
                width="200"
              >
                <template slot-scope="scope">
                  {{
                    wipeOffNum(
                      formParams.activityContentList[scope.$index].materialCode
                    ) +
                      (scope.$index + 1)
                  }}
                </template>
              </el-table-column>
              <el-table-column prop="type" label="征订型号" width="300">
                <template slot-scope="scope">
                  <el-form-item
                    required=""
                    :prop="`activityContentList.${scope.$index}.subscribeModel`"
                    :rules="rules.subscribeModel"
                  >
                    <el-input
                      v-model="scope.row.subscribeModel"
                      clearable
                      :maxlength="50"
                    />
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="名称" width="300">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`activityContentList.${scope.$index}.materialName`"
                    :rules="rules.materialName"
                  >
                    <el-input
                      v-model="scope.row.materialName"
                      clearable
                      :maxlength="50"
                    />
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column prop="price" label="单价" width="300">
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`activityContentList.${scope.$index}.price`"
                    :rules="rules.price"
                  >
                    <el-input v-model="scope.row.price" clearable />
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column
                prop="materialDescription"
                label="说明"
                width="300"
              >
                <template slot-scope="scope">
                  <el-form-item
                    :prop="`activityContentList.${scope.$index}.description`"
                    :rules="rules.description"
                  >
                    <el-input
                      type="textarea"
                      v-model="scope.row.description"
                      clearable
                      :maxlength="100"
                    />
                  </el-form-item>
                </template>
              </el-table-column>
              <el-table-column fixed="right" label="操作" min-width="100">
                <template slot-scope="scope">
                  <el-button
                    type="text"
                    size="small"
                    v-if="
                      scope.$index ===
                        formParams.activityContentList.length - 1 &&
                        scope.$index < 15 - 1
                    "
                    @click="addNewMaterial"
                    >添加</el-button
                  >
                  <el-button
                    type="text"
                    size="small"
                    @click="deleteMaterial(scope.$index)"
                    >删除</el-button
                  >
                </template>
              </el-table-column>
            </el-table>
          </el-form-item>
          <el-form-item label="接收范围" prop="receiveRange">
            <EipUserAllSelector
              v-model="formParams.receiveRange"
              permission="b"
              :config="{}"
              :ganged="{ bind: { '': '' } }"
            />
          </el-form-item>
          <el-form-item label="相关文件上传:">
            <span style="margin-bottom: 10px;font-size: 12px;color: #666666;"
              >限制上传PDF、WORD、EXCEL格式，大小不超过10M，数量不超过5个</span
            >
            <op-file-upload
              accept="doc,docx,xls,xlsx,pdf"
              appCode="ASSP"
              subAppCode="ASSPPC001"
              sysPlatForm="ASSP"
              :businessType="businessType()"
              v-model="formParams.commonAttachmentList"
              :props="propsFn"
              :maxLength="5"
              size="small"
            ></op-file-upload>
          </el-form-item>
          <el-form-item label="活动描述：" prop="description">
            <el-input
              type="textarea"
              v-model="formParams.description"
            ></el-input>
          </el-form-item>
          <el-form-item>
            <el-button @click="$router.back()">返回</el-button>
            <el-button type="primary" @click="onSubmit">{{
              formParams.id ? "更新发布" : "发布"
            }}</el-button>
          </el-form-item>
        </el-card>
      </el-form>
    </div>
  </div>
</template>

<script>
import { OpFileUpload } from "@oppein/oppein-component";
import { defineComponent, onMounted, reactive, ref } from "vue-demi";
import goBackHeader from "../components/goBackHeader";
import classifySelector from "../components/classifySelector";
import maskPdf from "../components/makePdf";
import paramsLibrary from "../components/paramsLibrary";
import previewPdf from "../components/previewPdf";
import projectMixins from "../mixins/index";
import FileUpload from "@/components/common/fileUpload.vue";
import EipUserAllSelector from "@/components/eipControl/selector/EipUserAllSelector.vue";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import req from "@/request";
import { Message } from "element-ui";
import dayjs from "dayjs";

const infoFeedback = req.getContext().infoFeedback;

export default defineComponent({
  name: "editInfoTemplate",
  methods: {
    businessType() {
      return `infoFeedbackManage/activeManage/${dayjs(new Date()).format(
        "YYYYMMDD-HHmmss"
      )}`;
    }
  },
  mixins: [projectMixins],
  components: {
    goBackHeader,
    classifySelector,
    maskPdf,
    paramsLibrary,
    previewPdf,
    OpFileUpload,
    FileUpload,
    EipUserAllSelector
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const fullscreenLoading = ref(false);
    const users = ref("");
    const ruleForm = ref("ruleForm");
    const activityContentList = ref([
      {
        materialCode: "物料",
        materialName: "",
        subscribeModel: "",
        price: "",
        description: ""
      }
    ]);
    let formParams = reactive({
      name: "", // 活动名称
      belongMarketClassify: "", // 所属事业部
      activityType: "", // 活动类型:1:征订
      startDt: "", // 活动开始时间
      endDt: "", // 活动结束时间
      commonAttachmentList: [],
      activityContentList: [
        {
          materialCode: "物料",
          materialName: "",
          subscribeModel: "",
          price: "",
          description: ""
        }
      ],
      description: "", // 活动描述
      receiveRange: "" // 接收范围 ,前端传
    });
    const checkUniPrice = (rule, value, callback) => {
      // 限制在1.00-9999.99之间，限制输入两位小数。
      const reg = /^[0-9]+(\.[0-9]{1,2})?$/;
      if (value && (value < 1 || value > 9999.99 || !reg.test(value))) {
        callback(new Error("限制在1.00-9999.99之间，限制输入两位小数"));
      }
      callback();
    };
    const rules = {
      name: [{ required: true, message: "请输入活动名称", trigger: "blur" }],
      belongMarketClassify: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      activityType: [
        { required: true, message: "请选择活动类型", trigger: "change" }
      ],
      subscribeModel: [
        {
          required: true,
          message: "请输入征订号",
          trigger: "blur"
        }
      ],
      materialName: [
        {
          required: true,
          message: "请输入名称",
          trigger: "blur"
        }
      ],
      price: [{ trigger: "blur", validator: checkUniPrice }],
      description: [
        { max: 100, message: "长度最大为100个字符", trigger: "blur" }
      ],
      receiveRange: [
        { required: true, message: "请选择接收范围", trigger: "blur" }
      ],
      startDt: [
        { required: true, message: "请选择活动开始时间！", trigger: "change" }
      ],
      endDt: [
        { required: true, message: "请选择活动结束时间！", trigger: "change" }
      ]
    };
    const searchForm = ref(null);

    onMounted(() => {
      if (route.query.id) {
        detail();
      }
    });

    function setAttachment(arr) {
      return arr.map(_ => {
        if (_.businessType) {
          return _;
        }
        return {
          attachmentId: _.uid,
          ossKey: _.ossKey,
          attachmentName: _.name,
          businessType: "activity",
          attachmentType: "file",
          attachmentFormat: _.suffix
        };
      });
    }

    async function onSubmit() {
      ruleForm.value.validate(async valid => {
        if (valid) {
          fullscreenLoading.value = true;
          const _formParams = Object.assign(formParams, {});
          _formParams.commonAttachmentList = setAttachment(
            formParams.commonAttachmentList
          );
          _formParams.activityContentList.map((_, index) => {
            _.materialCode = `物料${index + 1}`;
            return _;
          });
          if (_formParams.id) {
            const resp = await req
              .post(infoFeedback + "/activity/update", _formParams)
              .then(res => res.data)
              .catch(e => e);
            if (!resp.status) {
              fullscreenLoading.value = false;
              return;
            }
            Message({
              type: "success",
              message: "活动已更新成功！",
              duration: 2000,
              onClose: function() {
                fullscreenLoading.value = false;
                router.back();
              }
            });
          } else {
            const resp = await req
              .post(infoFeedback + "/activity/create", _formParams)
              .then(res => res.data)
              .catch(e => e);
            if (!resp.status) {
              fullscreenLoading.value = false;
              return;
            }
            Message({
              type: "success",
              message: "活动已成功发布！",
              duration: 2000,
              onClose: function() {
                fullscreenLoading.value = false;
                router.back();
              }
            });
          }
        } else {
          console.log("error submit!!");
          return false;
        }
      });
    }

    function addNewMaterial() {
      formParams.activityContentList.push({
        materialCode: "物料",
        subscribeModel: "",
        materialName: ""
      });
    }

    function deleteMaterial(index) {
      if (formParams.activityContentList.length > 1) {
        formParams.activityContentList.splice(index, 1);
      }
    }

    async function detail() {
      const resp = await req
        .get(infoFeedback + "/activity/detail", { id: route.query.id })
        .then(res => res.data)
        .catch(e => e);
      if (resp && resp.status) {
        if (!resp.data.commonAttachmentList) {
          resp.data.commonAttachmentList = [];
        }
        formParams = Object.assign(formParams, resp.data);
      }
    }

    function wipeOffNum(str) {
      let reg = /[0-9]+/g;
      return str.replace(reg, "");
    }

    return {
      router,
      fullscreenLoading,
      formParams,
      pickerOptions: {
        disabledDate(time) {
          return time.getTime() <= Date.now() - 24 * 60 * 60 * 1000;
        }
      },
      endPickerOptions: {
        disabledDate(time) {
          return time < formParams.startDt + 24 * 60 * 60 * 100;
        }
      },
      rules,
      searchForm,
      onSubmit,
      addNewMaterial,
      deleteMaterial,
      users,
      ruleForm,
      propsFn: {
        src: "fullPath",
        name: "attachmentName"
      },
      wipeOffNum
    };
  }
});
</script>

<style lang="scss" scoped>
.card-title {
  position: relative;
  padding-left: 8px;
  font-size: 16px;
  &::before {
    position: absolute;
    content: "";
    top: 0;
    left: 0;
    height: 16px;
    width: 4px;
    display: inline-block;
    background-color: var(--primary-color)ff;
  }
}
</style>
