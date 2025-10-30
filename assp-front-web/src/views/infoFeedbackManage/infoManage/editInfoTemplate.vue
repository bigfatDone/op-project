<template>
  <div class="editInfoTemplate" v-loading.fullscreen.lock="fullscreenLoading">
    <goBackHeader>
      <div>
        <el-button
          v-if="['ACTIVATED', 'DRAFT'].includes(formParams.tmpStatus)"
          @click="deprecatedTemplate"
          >废弃</el-button
        >
        <!--        <el-button-->
        <!--          v-if="['ACTIVATED', 'DRAFT'].includes(formParams.tmpStatus)"-->
        <!--          @click="downloadPdf"-->
        <!--          >下载</el-button-->
        <!--        >-->
        <!--        <el-button @click="previewTemplate">预览</el-button>-->
        <el-button
          v-if="formParams.tmpStatus !== 'ACTIVATED'"
          type="primary"
          @click="saveTemplate"
          >保存草稿</el-button
        >
        <el-button type="primary" @click="activeTemplate">保存并启用</el-button>
      </div>
    </goBackHeader>
    <div class="searchHeader">
      <el-form
        class="searchForm"
        :model="formParams"
        :rules="searchFormRules"
        ref="searchForm"
        :inline="true"
      >
        <el-form-item label="信息模板名称" prop="name">
          <el-input
            v-model="formParams.name"
            placeholder="请输入信息模板名称"
            maxlength="50"
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item label="所属事业部" prop="belongMarketClassify">
          <classifySelector
            ref="djRelation"
            v-model="formParams.belongMarketClassify"
            :permission="noCreated ? 'r' : 'w'"
            :showAllClassify="noCreated"
            :updateClassify="updateClassify"
            :isList="false"
            classifyType="infoManage"
          />
        </el-form-item>
        <el-form-item label="模板类型" prop="tmpType">
          <el-select
            v-if="!noCreated"
            v-model="formParams.tmpType"
            placeholder="全部"
            clearable
          >
            <el-option
              v-for="item in templateTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
          <el-input v-else v-model="tmpTypeName" readonly></el-input>
        </el-form-item>
        <el-form-item prop="tmpContentType">
          <el-popover trigger="hover" v-if="!noCreated">
            <div>
              <el-button type="text" @click="changeModePopover('PDF')"
                >本地上传（PDF模板）</el-button
              >
              <input
                type="file"
                accept="application/pdf"
                name="file"
                v-show="false"
                ref="uploadPdf"
                @change="fileSelected"
              />
            </div>
            <div>
              <el-button type="text" @click="changeModePopover('RICH_TEXT')"
                >在线制作模板</el-button
              >
            </div>
            <el-button slot="reference" type="primary"
              >选择模板方式<i class="el-icon-caret-bottom el-icon--right"></i
            ></el-button>
          </el-popover>
        </el-form-item>
        <el-form-item
          v-if="formParams.tmpContentType === 'PDF' && formParams.content"
          label="是否需要配印章"
          prop="needSeal"
        >
          <el-select
            v-if="!noCreated"
            v-model="formParams.needSeal"
            placeholder="请选择"
            clearable
            @change="handleNeedSign"
          >
            <el-option
              v-for="item in needSealList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
          <el-input v-else v-model="needSealName" readonly></el-input>
        </el-form-item>
        <el-form-item style="float: right">
          <el-button @click="previewTemplate">
            <el-tooltip
              class="item"
              effect="dark"
              content="点击可预览配置的参数样式。"
              placement="top-start"
            >
              <i
                style="color: #000;margin-right: 5px;"
                class="el-icon-question"
              ></i>
            </el-tooltip>
            预览</el-button
          >
          <el-button @click="downloadPdf">
            <el-tooltip
              class="item"
              effect="dark"
              content="点击可下载配置的参数样式。"
              placement="top-start"
            >
              <i
                style="color: #000;margin-right: 5px;"
                class="el-icon-question"
              ></i>
            </el-tooltip>
            下载</el-button
          >
        </el-form-item>
      </el-form>
    </div>
    <div class="templateBox">
      <div class="pdfAndRichText">
        <template
          v-if="formParams.tmpContentType === 'PDF' && formParams.content"
        >
          <maskPdf ref="maskPdf"></maskPdf>
        </template>

        <maskRichText
          ref="makeRichText"
          v-else-if="formParams.tmpContentType === 'RICH_TEXT'"
        >
        </maskRichText>
      </div>
      <paramsLibrary
        class="paramsLibrary"
        :belongMarketClassify="formParams.belongMarketClassify"
        :tmpType="formParams.tmpType"
        :needSeal="Boolean(formParams.needSeal)"
        @setCoordinateParams="handleSetCoordinateParams"
        @setSealsList="setSealsList"
        @setPoiList="setPoiList"
      ></paramsLibrary>
      <previewPdf
        :isShow="previewPdf.isShow"
        :data="previewPdf.data"
      ></previewPdf>
    </div>
  </div>
</template>

<script>
import {
  defineComponent,
  ref,
  getCurrentInstance,
  computed,
  nextTick
} from "vue-demi";
import goBackHeader from "../components/goBackHeader";
import classifySelector from "../components/classifySelector";
import maskPdf from "../components/makePdf";
import paramsLibrary from "../components/paramsLibrary";
import previewPdf from "../components/previewPdf";
import maskRichText from "../components/makeRichText";
import projectMixins from "../mixins/index";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import electronicSignature from "@/api/electronicSignature";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { downloadFile } from "@/helper/tool";
import { Message } from "element-ui";

export default defineComponent({
  name: "editInfoTemplate",
  mixins: [projectMixins],
  components: {
    goBackHeader,
    classifySelector,
    maskPdf,
    paramsLibrary,
    previewPdf,
    maskRichText
  },
  setup(props) {
    const router = useRouter();
    const route = useRoute();
    const fullscreenLoading = ref(false);
    const maskPdf = ref(null);
    const vm = getCurrentInstance();
    const formParams = ref({
      id: "",
      name: "",
      belongMarketClassify: "",
      belongMarketClassifyName: "欧派集成家居营销线",
      tmpType: "",
      tmpContentType: "",
      content: "",
      params: "[]",
      seals: "[]",
      tmpStatus: "",
      needSeal: null
    });
    const noCreated = computed(() => {
      return route.name !== "createInfoTemplate";
    });
    const isPdfTemplate = computed(() => {
      return formParams.value.tmpContentType === "PDF";
    });
    const isRichTextTemplate = computed(() => {
      return formParams.value.tmpContentType === "RICH_TEXT";
    });
    const tmpTypeName = computed(() => {
      return vm.proxy.getListName(
        vm.proxy.templateTypeList,
        formParams.value.tmpType,
        "value",
        "label"
      );
    });
    const needSealName = computed(() => {
      return vm.proxy.getListName(
        vm.proxy.needSealList,
        formParams.value.needSeal,
        "value",
        "label"
      );
    });
    const searchForm = ref(null);
    const searchFormRules = {
      name: [
        { required: true, message: "请输入信息模板名称", trigger: "change" }
      ],
      belongMarketClassify: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      tmpType: [
        { required: true, message: "请选择模板类型", trigger: "change" }
      ],
      tmpContentType: [
        { required: true, message: "请选择模板方式", trigger: "change" }
      ],
      needSeal: [
        { required: true, message: "请选择是否需要配印章", trigger: "change" }
      ]
    };

    /* 富文本相关 */
    const makeRichText = ref(null);
    /* pdf相关 */
    const uploadPdf = ref(null);
    const { $refs } = proxyGetCurrentInstance();
    const previewPdf = ref({
      data: {},
      isShow: false
    });
    const allMarketClassifyList = ref({});

    const updateClassify = marketClassify => {
      allMarketClassifyList.value = marketClassify;
    };
    /* 模板相关 */
    const getInfoTemplate = () => {
      fullscreenLoading.value = true;
      infoFeedbackManage
        .getInfoTemplate({ id: formParams.value.id })
        .then(res => {
          if (res.status) {
            for (let key in formParams.value) {
              formParams.value[key] = res.data[key];
            }
            nextTick(() => {
              if (isPdfTemplate.value) {
                maskPdf.value.init(
                  JSON.parse(formParams.value.params),
                  formParams.value.content,
                  JSON.parse(formParams.value.seals)
                );
              } else if (isRichTextTemplate.value) {
                makeRichText.value.init(formParams.value.content);
              }
            });
          }
        })
        .finally(() => {
          fullscreenLoading.value = false;
        });
    };
    const changeModePopover = type => {
      formParams.value.tmpContentType = type;
      if (type === "PDF") {
        $refs.uploadPdf.value = "";
        $refs.uploadPdf.click();
      } else {
        formParams.value.needSeal = 0;
      }
    };
    const fileSelected = () => {
      const file = $refs.uploadPdf.files[0];
      vm.proxy.$upload
        .uploadFile(
          {
            file: file
          },
          { sysPlatform: "ASSP", businessType: "public" }
        )
        .then(res => {
          formParams.value.content = res.url;
          nextTick(() => {
            maskPdf.value.init([], res.url, []);
          });
        });
    };
    const getParamsList = () => {
      return new Promise(resolve => {
        infoFeedbackManage
          .getInfoTemplateParamsList({
            pageNo: 1,
            pageSize: 10000
          })
          .then(res => {
            if (res.status) {
              resolve(res.data.records);
            }
          });
      });
    };
    const getSaveParams = async type => {
      const paramsListDic = await getParamsList();
      return new Promise((resolve, reject) => {
        const classsifyObj = allMarketClassifyList.value.find(
          x =>
            x.orgBelongMarketClassify === formParams.value.belongMarketClassify
        );
        formParams.value.belongMarketClassifyName =
          classsifyObj.orgBelongMarketClassifyName;
        if (isPdfTemplate.value) {
          if (type === "active") {
            if (
              formParams.value.needSeal &&
              !maskPdf.value.allPoiList.length &&
              !maskPdf.value.allSealsList.length
            ) {
              Message("您需配置参数和签章。");
              reject(false);
              return;
            }
            if (!maskPdf.value.allPoiList.length) {
              Message("您需配置参数。");
              reject(false);
              return;
            }
            if (
              formParams.value.needSeal &&
              !maskPdf.value.allSealsList.length
            ) {
              Message("您需配置签章。");
              reject(false);
              return;
            }
          }
          formParams.value.params = JSON.stringify(maskPdf.value.allPoiList);
          formParams.value.seals = JSON.stringify(maskPdf.value.allSealsList);
        } else if (isRichTextTemplate.value) {
          richTextParams(paramsListDic);
        }
        resolve(true);
      });
    };
    const richTextParams = paramsListDic => {
      formParams.value.content = makeRichText.value.html;
      let keyList = makeRichText.value.html.match(/data-key=(\S*)/g);
      if (keyList && keyList.length) {
        keyList = keyList.map(item => {
          return item.slice(10, -1);
        });
        let paramsList = [];
        keyList.forEach((item, index) => {
          const paramsNameObj = paramsListDic.find(x => x.paramsCode === item);
          paramsList.push({
            paramsName: paramsNameObj.paramsName,
            paramsCode: item
          });
        });
        formParams.value.params = JSON.stringify(paramsList);
      }
    };
    const saveTemplate = () => {
      $refs.searchForm.validate(async valid => {
        if (valid) {
          await getSaveParams();
          let result = null;
          if (formParams.value.id) {
            result = await infoFeedbackManage.modifyInfoTemplate(
              formParams.value
            );
          } else {
            result = await infoFeedbackManage.createInfoTemplate(
              formParams.value
            );
          }
          if (result.status) {
            if (formParams.value.id) {
              Message.success("您已成功保存草稿，可在草稿中再次编辑！");
            } else {
              Message.success("您已成功创建草稿，可在草稿中再次编辑！");
              formParams.value.id = result.data.id;
            }
          }
        }
      });
    };
    const handleSetCoordinateParams = data => {
      if (isRichTextTemplate.value) {
        if (makeRichText.value.currentActiveItem.id) {
          makeRichText.value.handleChangeItem(data.paramsName, data.paramsCode);
        } else {
          makeRichText.value.insertItem({
            name: data.paramsName,
            key: data.paramsCode
          });
        }
      } else if (isPdfTemplate.value) {
        maskPdf.value.setPoiParams(data);
      }
    };

    const downloadPdf = async () => {
      if (!isPdfTemplate.value && !isRichTextTemplate.value) {
        Message("请先制作模板！");
        return;
      }
      if (isPdfTemplate.value && !formParams.value.content) {
        Message("请先制作模板！");
        return;
      }
      if (isRichTextTemplate.value && !makeRichText.value.html) {
        Message("请先制作模板！");
        return;
      }
      let ajaxParams = await getPreviewParams();
      fullscreenLoading.value = true;
      infoFeedbackManage.previewInfoTemplateNow(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        const blob = new Blob([res.data], { type: "application/pdf" });
        downloadFile(blob, formParams.value.name || "信息模板");
      });
    };
    const getPreviewParams = async () => {
      let previewParams = {};
      if (isPdfTemplate.value) {
        previewParams.content = formParams.value.content;
        previewParams.params = JSON.stringify(maskPdf.value.allPoiList);
        previewParams.seals = JSON.stringify(maskPdf.value.allSealsList);
        previewParams.tmpContentType = "PDF";
      } else {
        const paramsListDic = await getParamsList();
        richTextParams(paramsListDic);
        previewParams.content = formParams.value.content;
        previewParams.params = formParams.value.params;
        previewParams.tmpContentType = "RICH_TEXT";
      }
      return previewParams;
    };
    const previewTemplate = async () => {
      if (!isPdfTemplate.value && !isRichTextTemplate.value) {
        Message("请先制作模板！");
        return;
      }
      if (isPdfTemplate.value && !formParams.value.content) {
        Message("请先制作模板！");
        return;
      }
      if (isRichTextTemplate.value && !makeRichText.value.html) {
        Message("请先制作模板！");
        return;
      }
      let ajaxParams = await getPreviewParams();
      fullscreenLoading.value = true;
      infoFeedbackManage.previewInfoTemplateNow(ajaxParams).then(res => {
        fullscreenLoading.value = false;
        const blob = new Blob([res.data], { type: "application/pdf" });
        const url = URL.createObjectURL(blob);
        window.open(url);
      });
    };
    const activeTemplate = () => {
      $refs.searchForm.validate(async valid => {
        if (valid) {
          await getSaveParams("active");
          infoFeedbackManage.activeInfoTemplate(formParams.value).then(res => {
            if (res.status) {
              Message.success("您已成功启用模板！");
              router.back();
            }
          });
        }
      });
    };
    const deprecatedTemplate = () => {
      vm.proxy
        .$confirm("废弃后该模板将不可使用!", "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          infoFeedbackManage
            .deprecatedInfoTemplate({ ids: [formParams.value.id] })
            .then(res => {
              if (res.status) {
                Message.success("您已成功废弃该模板！");
                router.back();
              }
            });
        });
    };
    const handleNeedSign = val => {
      if (!val) {
        maskPdf.value.init(
          maskPdf.value.allPoiList,
          formParams.value.content,
          []
        );
      }
    };
    const setSealsList = data => {
      data.forEach((item, index) => {
        item.order = index + 1;
      });
      maskPdf.value.updataSealsList(data);
    };
    const setPoiList = data => {
      maskPdf.value.updataPoiList(data);
    };
    if (route.name === "editInfoTemplate") {
      formParams.value.id = route.query.id;
      getInfoTemplate();
    }
    return {
      maskPdf,
      makeRichText,

      fullscreenLoading,
      noCreated,
      tmpTypeName,
      needSealName,
      formParams,
      searchForm,
      searchFormRules,
      uploadPdf,
      previewPdf,
      updateClassify,
      getInfoTemplate,
      downloadPdf,
      changeModePopover,
      fileSelected,
      saveTemplate,
      handleSetCoordinateParams,
      previewTemplate,
      activeTemplate,
      deprecatedTemplate,
      handleNeedSign,
      setSealsList,
      setPoiList
    };
  }
});
</script>

<style lang="scss" scoped>
.editInfoTemplate {
  //height: calc(100vh - 130px);
  //overflow: scroll;
  display: grid; // 不懂为啥需要加这个,el-form影响的
  .templateBox {
    display: flex;
    .pdfAndRichText {
      flex: 1;
    }
    .paramsLibrary {
      width: 500px;
    }
  }
}
</style>
