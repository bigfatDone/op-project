<template>
  <view class="page">
    <form
      label-width="160"
      label-position="left"
    >
      <view class="form-box">
        <wd-cell
          title="补充内容"
          required
        />
        <wd-textarea
          v-model="form.appendContent"
          maxlength="300"
          show-word-limit
          placeholder="请详细描述问题，有助于更好更快地解决您的问题···"
          clearable
        />
      </view>
      <view
        class="form-box"
        style="margin-bottom: 80px;"
      >
        <wd-cell title="照片/视频补充上传" />
        <view style="font-size: 12px;color:#666666;margin-bottom: 10px;">
          最多9个，每个100M以内
        </view>
        <wd-cell title="照片上传" />
        <wds-upload v-model="fileList1"
                    :limit="9"
                    multiple
                    :business-id="form.orderId"
                    :accept="ATTACHMENT_TYPE_LOWER_CASE.IMAGE" />
        <wd-cell title="视频上传" />
        <wds-upload v-model="videoList"
                    :limit="9"
                    multiple
                    :business-id="form.orderId"
                    :accept="ATTACHMENT_TYPE_LOWER_CASE.VIDEO" />
      </view>
    </form>
    <safe-bottom />
    <safe-bottom-button
      text="提交"
      @click="submit"
    />
    <wd-toast />
  </view>
</template>

<script setup>
import {onMounted, reactive, ref} from "vue";
import SafeBottomButton from "../../components/SafeBottomButton.vue";
import {__POST} from "../../service/request";
import {compatibleBack, isMiniprogram} from "../../utils/uni";
import {doUpload} from "../../utils/upload";
import {onLoad} from "@dcloudio/uni-app";
import {useWeiXinJs} from "../../stores/weixinjs";
import safeBottom from "../../components/safe-bottom/safe-bottom.vue";
import {useToast} from "wot-design-uni";
import WdsUpload from "../../components/wds-upload/wds-upload.vue";
import {ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE} from "../../utils/constant";

const toast = useToast()
const fileList1 = ref([])
const videoList = ref([])
const form = reactive({
    appendContent: '',
    orderId: '',
    attachmentsList: []
})
const $weixinjs = useWeiXinJs()

onMounted(async () => {
  await $weixinjs.init()
})

onLoad((option) => {
    form.orderId = option.id
})

async function uploadImage(file, formData, props, success, error) {
  let attachmentsList = await doUpload(file, fileList1, ATTACHMENT_TYPE.IMAGE, ATTACHMENT_TYPE_LOWER_CASE.IMAGE, form.id)
  form.attachmentsList = form.attachmentsList.filter(_ => _.attachmentType !== ATTACHMENT_TYPE.IMAGE).concat(attachmentsList)
  return attachmentsList
}
async function uploadVideo(file, formData, props, success, error) {
  let attachmentsList = []
  attachmentsList = await doUpload(file, videoList, ATTACHMENT_TYPE.VIDEO, ATTACHMENT_TYPE_LOWER_CASE.VIDEO, form.id)
  console.log(attachmentsList)
  form.attachmentsList = form.attachmentsList.filter(_ => _.attachmentType !== ATTACHMENT_TYPE.VIDEO).concat(attachmentsList)
}
async function afterRead(event) {
  console.log(event)
  let attachmentsList = []
  if (isMiniprogram()) {
    attachmentsList = event.file
    fileList1.value.push(...attachmentsList);
  } else {
    debugger
    if (event && event.file && (event.file.length + fileList1.value.length)>9) {
      uni.showToast({
        icon: "none",
        title: "选择照片超过限制数量，已为您保留前9张图片！",
        duration: 1500,
        complete: () => {}
      })
      event.file = event.file.slice(0, 9-fileList1.value.length);
    }
    attachmentsList = await doUpload(event, fileList1, 'IMAGE', 'image', form.id)
  }
  form.attachmentsList = form.attachmentsList.filter(_ => _.attachmentType !== 'IMAGE').concat(attachmentsList)
}
function deletePic(event, type) {
    const index = form.attachmentsList.findIndex(_ => _.ossKey === event.file.ossKey)
    if (index !== 1) {
        form.attachmentsList.splice(index, 1)
        if (type==='image') {
            fileList1.value.splice(event.index, 1)
        } else {
            videoList.value.splice(event.index, 1)
        }
    }
}
async function afterReadVideo(event) {
    const list = await doUpload(event, videoList, 'VIDEO', 'video', form.id)
    form.attachmentsList = form.attachmentsList.filter(_ => _.attachmentType !== 'VIDEO').concat(list)
}
async function submit() {
    if (!form.appendContent) return toast.show("请输入补充内容!")
    toast.loading("正在为您提交反馈...")

    form.attachmentsList = [...fileList1.value, ...videoList.value];

    debugger

    const { status, message } = await __POST('/consumerservice/order/appendContent/add', form)
        .finally(() => uni.hideLoading())
    if (status) {
        return uni.showToast({
            title: '我们已收到您的补充内容，请耐心等候处理~',
            icon: "none",
            duration: 1500,
            complete: () => compatibleBack()
        })
    }
    uni.showToast({ title: message || '未知错误！', icon: 'error'})
}
</script>

<style lang="scss" scoped>
.page{
  background-color: #f5f5f5;
  padding: 12px 12px 0;
  min-height: 100vh;
  overflow: auto;
  box-sizing: border-box;
  .form-box{
    background-color: #FFFFFF;
    padding:0 15px 15px;
    border-radius: 6px;
    margin-bottom: 12px;
  }
  ::v-deep .uni-textarea-placeholder ,
  ::v-deep .uni-textarea-textarea {
    color: #333333 !important;
    font-weight: bold;
  }
}
:deep(.wd-textarea) {
  border: solid 1px #cccccc;
  border-radius: 6px;
  overflow: hidden;
  margin: 10px 0;
}
:deep(.wd-cell) {
  padding-left: 0;
}
</style>
