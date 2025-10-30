<template>
  <div class="editEleTemplate" v-loading.fullscreen.lock="fullscreenLoading">
    <goBackHeader>
      <div>
        <el-button
          v-if="!isViewEleTemplate && ['DISABLE'].includes(formParams.status)"
          @click="handleEleTemplateStatus"
          >启用</el-button
        >
        <el-button
          v-if="!isViewEleTemplate && ['ACTIVATED'].includes(formParams.status)"
          @click="handleEleTemplateStatus"
          >禁用</el-button
        >
        <el-button
          v-if="!isViewEleTemplate"
          type="primary"
          @click="activeTemplate"
        >
          <el-tooltip
            class="item"
            effect="dark"
            content="发布新版，将升级1个版本,在电子签发布时只可选择这条的最新版本。"
            placement="top-start"
          >
            <i
              style="color: #000;margin-right: 5px;"
              class="el-icon-question"
            ></i>
          </el-tooltip>
          发布新版</el-button
        >
        <el-button
          v-if="
            (!isViewEleTemplate &&
              formParams.status !== 'ACTIVATED' &&
              formParams.status !== 'DISABLE') ||
              isCopy
          "
          type="primary"
          @click="saveTemplate"
          >保存草稿</el-button
        >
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
        <el-form-item label="电子签模板名称" prop="name">
          <el-input
            v-model="formParams.name"
            placeholder="请输入名称"
            maxlength="50"
            :readonly="
              (isViewEleTemplate ||
                ['ACTIVATED', 'DISABLE'].includes(formParams.status)) &&
              !isCopy
            "
            clearable
          ></el-input>
        </el-form-item>
        <el-form-item :label="isGroup ? '可用事业部' : '所属事业部'" prop="belongMarketClassify">
          <classifySelector
            ref="djRelation"
            v-model="formParams.belongMarketClassify"
            :permission="noCreateEleTemplate && !isCopy ? 'r' : 'w'"
            :showAllClassify="noCreateEleTemplate"
            :updateClassify="updateClassify"
            :isList="false"
            :multiple="isGroup"
          />
        </el-form-item>
        <el-form-item label="模板类型" prop="type">
          <el-select
            v-if="!noCreateEleTemplate"
            v-model="formParams.type"
            placeholder="全部"
            clearable
            @change="changeEleTemplate"
          >
            <el-option
              v-for="item in templateTypeList"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            ></el-option>
          </el-select>
          <el-input v-else v-model="templateTypeName" readonly></el-input>
        </el-form-item>
        <el-form-item prop="content">
          <el-button
            v-if="
              !isViewEleTemplate &&
                formParams.status !== 'ACTIVATED' &&
                formParams.status !== 'DISABLE'
            "
            type="primary"
            @click="changeModePopover('PDF')"
            >导入PDF文件</el-button
          >
          <input
            type="file"
            accept="application/pdf"
            name="file"
            v-show="false"
            ref="uploadPdf"
            @change="fileSelected"
          />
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
          <maskPdf
            ref="maskPdf"
            :needSign="true"
            :showResetBtn="!isViewEleTemplate"
          ></maskPdf>
        </template>

        <maskRichText
          ref="makeRichText"
          v-else-if="formParams.tmpContentType === 'RICH_TEXT'"
        >
        </maskRichText>
      </div>
      <templateConfig
        ref="templateConfig"
        class="templateConfig"
        :belongMarketClassify="formParams.belongMarketClassify"
        :tmpType="formParams.type"
        :isGroup="isGroup"
        :currentMarketClassify="formParams.belongMarketClassify"
        :allMarketClassify="allMarketClassifyList"
        @setCoordinateParams="handleSetCoordinateParams"
        @setSealsList="setSealsList"
        @setPoiList="setPoiList"
      ></templateConfig>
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
import goBackHeader from "@/views/infoFeedbackManage/components/goBackHeader";
import classifySelector from "@/views/electronicSignature/components/classifySelector";
import maskPdf from "@/views/infoFeedbackManage/components/makePdf";
import templateConfig from "@/views/infoFeedbackManage/components/paramsLibrary";
import previewPdf from "@/views/infoFeedbackManage/components/previewPdf";
import maskRichText from "@/views/infoFeedbackManage/components/makeRichText";
import projectMixins from "../mixins/index";
import { proxyGetCurrentInstance } from "@/helper/getCurrentInstance";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import electronicSignature from "@/api/electronicSignature";
import { useRouter, useRoute } from "@/hooks/useVueApi";
import { downloadFile } from "@/helper/tool";
import { Message } from "element-ui";

export default defineComponent({
  name: "editEleTemplate",
  mixins: [projectMixins],
  components: {
    goBackHeader,
    classifySelector,
    maskPdf,
    templateConfig,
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
      belongMarketClassifyName: "",
      type: "",
      tmpContentType: "",
      content: "",
      params: "[]",
      seals: "[]",
      status: ""
    });
    const isGroup = computed(() => {
      return route.name.toLowerCase().includes("group");
    });
    const isCopy = computed(() => {
      return route.name === "copyGroupEleTemplate";
    });
    const isViewEleTemplate = computed(() => {
      return route.name === "viewEleTemplate" || route.name === "viewGroupEleTemplate";
    });
    const noCreateEleTemplate = computed(() => {
      return route.name !== "createEleTemplate" && route.name !== "createGroupEleTemplate";
    });
    const isPdfTemplate = computed(() => {
      return formParams.value.tmpContentType === "PDF";
    });
    const isRichTextTemplate = computed(() => {
      return formParams.value.tmpContentType === "RICH_TEXT";
    });
    const templateTypeName = computed(() => {
      return vm.proxy.getListName(
        vm.proxy.templateTypeList,
        formParams.value.type,
        "value",
        "label"
      );
    });
    const searchForm = ref(null);
    const searchFormRules = {
      name: [
        { required: true, message: "请输入电子签模板名称", trigger: "change" }
      ],
      belongMarketClassify: [
        { required: true, message: "请选择所属事业部", trigger: "change" }
      ],
      type: [{ required: true, message: "请选择模板类型", trigger: "change" }],
      content: [{ required: true, message: "请添加PDF文件", trigger: "change" }]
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
    const allMarketClassifyList = ref([]);
    const templateConfig = ref(null);

    const updateClassify = marketClassify => {
      allMarketClassifyList.value = marketClassify;
    };
    /* 模板相关 */
    const getEleTemplate = (id) => {
      fullscreenLoading.value = true;
      let ajaxFn = "getByIdEleTemalate";
      if (isGroup.value) {
        ajaxFn = "getByIdGroupEleTemalate";
      }
      electronicSignature[ajaxFn]({ id: id })
        .then(res => {
          if (res.status) {
            for (let key in formParams.value) {
              if (key === "seals") {
                formParams.value[key] = changeSealsCoordinate(
                  JSON.parse(res.data[key]),
                  "reduce"
                );
              } else {
                formParams.value[key] = res.data[key];
              }
            }
            if (isCopy.value) {
              formParams.value.id = "";
            }
            formParams.value.tmpContentType = "PDF";
            // toGetParamsLibrary(formParams.value.type);
            nextTick(() => {
              if (isPdfTemplate.value) {
                maskPdf.value.init(
                  JSON.parse(formParams.value.params),
                  `${window.context.oss}/${formParams.value.content}`,
                  formParams.value.seals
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
          formParams.value.content = res.name;
          nextTick(() => {
            maskPdf.value.init(
              [],
              `${window.context.oss}/${formParams.value.content}`,
              []
            );
          });
        });
    };
    const getSaveParams = type => {
      return new Promise((resolve, reject) => {
        const classifyIds = formParams.value.belongMarketClassify.split(',').filter(id => id.trim());
        const classifyNames = classifyIds.map(id => {
          const classifyObj = allMarketClassifyList.value.find(
            x => x.orgBelongMarketClassify === id.trim()
          );
          return classifyObj ? classifyObj.orgBelongMarketClassifyName : '';
        }).filter(name => name);
        
        formParams.value.belongMarketClassifyName = classifyNames.join(',');
        
        if (isPdfTemplate.value) {
          if (type === "active") {
            if (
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
            if (!maskPdf.value.allSealsList.length) {
              Message("您需配置签章。");
              reject(false);
              return;
            }
          }
          // let hadGroupSign = false;
          // maskPdf.value.allSealsList.forEach(item => {
          //   if (["集团个人章", "集团公司章"].includes(item.sealUserType)) {
          //     hadGroupSign = true;
          //   }
          // });
          // if (
          //   !hadGroupSign &&
          //   type === "active" &&
          //   formParams.value.type !== "PROMISE"
          // ) {
          //   Message("您必须配置一个集团个人或集团公司章。");
          //   reject(false);
          //   return;
          // }
          formParams.value.params = JSON.stringify(maskPdf.value.allPoiList);
          const allSealsList = changeSealsCoordinate(
            maskPdf.value.allSealsList,
            "add"
          );
          formParams.value.seals = JSON.stringify(allSealsList);
        } else if (isRichTextTemplate.value) {
          formParams.value.content = makeRichText.value.html;
        }
        resolve(true);
      });
    };
    const changeSealsCoordinate = (data, type, saveType) => {
      // if (type === "add") {
      //   if (data.length) {
      //     data.forEach(item => {
      //       item.left += item.width;
      //     });
      //   }
      // } else if (type === "reduce") {
      //   if (data.length) {
      //     data.forEach(item => {
      //       item.left -= item.width;
      //     });
      //   }
      // }
      return data;
    };
    const saveTemplate = () => {
      $refs.searchForm.validate(async valid => {
        if (valid) {
          await getSaveParams();
          let result = null;
          if (formParams.value.id) {
            let ajaxFn = "modifyEleTemalate";
            if (isGroup.value) {
              ajaxFn = "modifyGroupEleTemalate";
            }
            result = await electronicSignature[ajaxFn](
              formParams.value
            );
          } else {
            let ajaxFn = "createEleTemalate";
            if (isGroup.value) {
              ajaxFn = "createGroupEleTemalate";
            }
            result = await electronicSignature[ajaxFn](formParams.value);
          }
          if (result.status) {
            if (formParams.value.id) {
              Message.success("已成功保存草稿");
            } else {
              Message.success("已成功保存草稿");
              formParams.value.id = result.data;
            }
            formParams.value.seals = changeSealsCoordinate(
              JSON.parse(formParams.value.seals),
              "reduce"
            );
            maskPdf.value.init(
              JSON.parse(formParams.value.params),
              `${window.context.oss}/${formParams.value.content}`,
              formParams.value.seals
            );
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

    const downloadPdf = () => {
      if (!formParams.value.content) {
        Message("请先制作模板！");
        return;
      }
      fullscreenLoading.value = true;
      electronicSignature
        .previewEleTemalateItem({
          content: formParams.value.content,
          params: JSON.stringify(maskPdf.value.allPoiList),
          seals: JSON.stringify(maskPdf.value.allSealsList)
        })
        .then(res => {
          fullscreenLoading.value = false;
          const blob = new Blob([res], { type: "application/pdf" });
          downloadFile(blob, formParams.value.name || "电子签模板模板");
        });
    };
    const previewTemplate = () => {
      if (!formParams.value.content) {
        Message("请先制作模板！");
        return;
      }
      fullscreenLoading.value = true;
      electronicSignature
        .previewEleTemalateItem({
          content: formParams.value.content,
          params: JSON.stringify(maskPdf.value.allPoiList),
          seals: JSON.stringify(maskPdf.value.allSealsList)
        })
        .then(res => {
          fullscreenLoading.value = false;
          const blob = new Blob([res], { type: "application/pdf" });
          const url = URL.createObjectURL(blob);
          window.open(url);
        });
    };
    const activeTemplate = () => {
      $refs.searchForm.validate(async valid => {
        if (valid) {
          await getSaveParams("active");
          fullscreenLoading.value = true;
          let ajaxParams = getAjaxParams();
          let ajaxFn = "publishEleTemalate";
          if (isGroup.value) {
            ajaxFn = "publishGroupEleTemalate";
          }
          electronicSignature[ajaxFn](ajaxParams).then(res => {
            fullscreenLoading.value = false;
            if (res.status) {
              Message.success("模板已启用新版！");
              router.back();
            }
          });
        }
      });
    };
    const getAjaxParams = () => {
      let ajaxParams = Object.assign({}, formParams.value);
      delete ajaxParams.tmpContentType;
      delete ajaxParams.status;
      return ajaxParams;
    };
    const handleEleTemplateStatus = () => {
      let statusMsg = "是否需要禁用该条模板，禁用后不可使用！";
      if (formParams.value.status === "DISABLE") {
        statusMsg = "是否需要启动该条模板，启用后可进行使用！";
      }
      vm.proxy
        .$confirm(`${statusMsg}`, "提示", {
          confirmButtonText: "确定",
          cancelButtonText: "取消",
          type: "warning"
        })
        .then(() => {
          let isDisable = formParams.value.status === "DISABLE";
          let ajaxFn = "changeStatusEleTemalate";
          if (isGroup.value) {
            ajaxFn = "changeStatusGroupEleTemalate";
          }
          electronicSignature
            [ajaxFn]({
              id: formParams.value.id,
              status: isDisable ? "ACTIVATED" : "DISABLE"
            })
            .then(res => {
              if (res.status) {
                Message.success(
                  `您已成功${isDisable ? "启用" : "禁用"}该模板！`
                );
                if (isDisable) {
                  formParams.value.status = "ACTIVATED";
                } else {
                  formParams.value.status = "DISABLE";
                }
              }
            });
        });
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
    const changeEleTemplate = data => {
      if (maskPdf.value) maskPdf.value.resetParamsPoiList();
      // toGetParamsLibrary(data);
    };
    const toGetParamsLibrary = data => {
      templateConfig.value.getParamsLibrary(data);
    };
    if (route.query.id) {
      if (!isCopy.value) {
        formParams.value.id = route.query.id;
      }
      getEleTemplate(route.query.id);
    }
    return {
      maskPdf,
      makeRichText,

      fullscreenLoading,
      isViewEleTemplate,
      noCreateEleTemplate,
      templateTypeName,
      formParams,
      searchForm,
      searchFormRules,
      uploadPdf,
      previewPdf,
      templateConfig,
      allMarketClassifyList,
      updateClassify,
      getEleTemplate,
      downloadPdf,
      changeModePopover,
      fileSelected,
      saveTemplate,
      handleSetCoordinateParams,
      previewTemplate,
      activeTemplate,
      handleEleTemplateStatus,
      setSealsList,
      setPoiList,
      changeEleTemplate,
      isGroup,
      isCopy
    };
  }
});
</script>

<style lang="scss" scoped>
.editEleTemplate {
  //height: calc(100vh - 130px);
  //overflow: scroll;
  display: grid; // 不懂为啥需要加这个,el-form影响的
  .templateBox {
    display: flex;
    .pdfAndRichText {
      flex: 1;
    }
    .templateConfig {
      width: 500px;
    }
  }
}
</style>
