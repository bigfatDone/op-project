<template>
  <div class="handleDetail" :style="`height: ${pagrHeight}px`">
    <div class="scrillBox" :style="`height: ${pagrHeight - 100}px`">
      <p>信息提示：{{ infoDetail.notice }}</p>
      <p style="display: flex;" v-if="isNeedFeedback">
        <span style="display: inline-block;width: 5em;text-align: right"
          >回执：</span
        >
        <el-input
          type="textarea"
          :rows="3"
          placeholder="请输入内容"
          :disabled="!isMarket || (isMarket && isConfirm)"
          :maxlength="200"
          show-word-limit
          v-model="feedbackMessage"
        >
        </el-input>
      </p>
      <div v-if="infoDetail.infoType === 'NOTIFY'">
        <p>
          附件：支持上传5个，每个限制20M,支持支持jpg/png/jpeg/PDF/Word/Excel
        </p>
        <op-file-upload
          key="uploadfile"
          appCode="ASSP"
          accept="jpg,png,jpeg,pdf,doc,docx,xls,xlsx"
          subAppCode="ASSPPC001"
          sysPlatForm="ASSP"
          businessType="Public"
          :multiple="true"
          v-model="addFile"
          :maxLength="5"
          :maxSize="20"
          size="mini"
          :isDelete="isMarket && !isConfirm"
          :isUpload="isMarket && !isConfirm"
        ></op-file-upload>
      </div>
    </div>
    <p class="handleDetailBtn" v-if="isMarket">
      <el-button
        v-if="getSignBtnAuth()"
        type="primary"
        style="margin-right: 20px"
        @click="toSign()"
        >签署</el-button
      >
      <el-button v-if="!isConfirm" type="primary" @click="handleConfirm"
        >确认</el-button
      >
    </p>
  </div>
</template>

<script>
import { computed, defineComponent, ref, onMounted } from "vue-demi";
import { useRoute, useRouter } from "@/hooks/useVueApi";
import infoFeedbackManage from "@/api/infoFeedbackManage";
import { Message } from "element-ui";

export default defineComponent({
  name: "handleDetail",
  props: {
    infoDetail: {
      type: Object,
      default: () => {}
    },
    pagrHeight: {
      type: Number,
      default: null
    }
  },
  setup(props, { emit }) {
    const router = useRouter();
    const route = useRoute();
    const user = JSON.parse(sessionStorage.getItem("currentUser"));
    const isMarket = computed(() => {
      return user.attributes.departmentType.toLowerCase() !== "oppein";
    });
    const isConfirm = computed(() => {
      return (
        route.query.confirmStatus === true ||
        route.query.confirmStatus === "true"
      );
    });
    const isNeedFeedback = computed(() => {
      return props.infoDetail.needFeedback;
    });
    const feedbackMessage = ref("");
    const addFile = ref([]);

    onMounted(() => {
      feedbackMessage.value = props.infoDetail.feedbackMessage;
      addFile.value = props.infoDetail.attachmentList.map(item => {
        return {
          name: item.attachmentName,
          ossKey: item.ossKey,
          suffix: item.attachmentType
        };
      });
    });
    const getSignBtnAuth = () => {
      let hadAuth = false;
      if (
        props.infoDetail.flowStatus === "SIGNING" &&
        props.infoDetail.signerMobile &&
        props.infoDetail.signerMobile.length === 11
      ) {
        hadAuth = true;
      }
      return hadAuth;
    };
    const handleConfirm = () => {
      const attachmentList = addFile.value.map(item => {
        return {
          name: item.name,
          ossKey: item.ossKey,
          suffix: item.suffix
        };
      });
      infoFeedbackManage
        .confirmInfoDetail({
          id: route.query.id,
          feedbackMessage: feedbackMessage.value,
          attachmentList: attachmentList
        })
        .then(res => {
          if (res.status) {
            Message.success("您已确认回执！");
            router.push({
              name: "infoDetails"
            });
          } else if (res.code === "118008") {
            router.push({
              name: "infoDetails"
            });
          }
        });
    };
    const toSign = () => {
      emit("handleSign");
    };
    return {
      isMarket,
      isConfirm,
      isNeedFeedback,
      feedbackMessage,
      addFile,
      getSignBtnAuth,
      handleConfirm,
      toSign
    };
  }
});
</script>

<style lang="scss" scoped>
.handleDetail {
  position: relative;
  .scrillBox {
    padding-bottom: 100px;
    overflow-x: hidden;
    overflow-y: scroll;
  }
  .handleDetailBtn {
    text-align: center;
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    background-color: #fff;
    text-align: center;
    height: 80px;
    line-height: 80px;
    box-shadow: 20px 20px 60px #ededed, -20px -20px 60px #ededed;
    border-top: 1px solid #ededed;
    border-top-right-radius: 5px;
    border-top-left-radius: 5px;
  }
}
</style>
