<script setup lang="ts">
import PositionPopup from "~/components/mobile/PositionPopup.vue";
import FieldMessage from "~/components/mobile/FieldMessage.vue";
import ShopListPopup from "~/components/mobile/ShopListPopup.vue";
import ApplyFeishuAccount from "~/components/mobile/ApplyFeishuAccount.vue";
import FeishuSeat from "~/components/mobile/FeishuSeat.vue";
import {LoginForm} from "~/composables/type";
import {OAuth} from "#imports";
import * as qs from "qs";

definePageMeta({
  layout: false
})
const form = reactive({
  "name": "",
  "mobile": "",
  "authenticationCode": "",
  "departmentId": "",
  "orgId": "",
  "mobileAreaCode": "",
  "positionType": "",
  "applyFeishuAccount": "",
  "feishuSeat": "",
  "seatType": "",
  "remarks": "",
  "orgNo": "",
  "orgName": "",
})
const { query: _query } = useRoute()
const isLoading = ref(false)
const query = ref(<LoginForm>_query)
const isExistMtds = ref(false)
if(query.value) {
  form.orgNo = query.value.organization
  form.mobile = query.value.identifier
  // 跳转过来带有组织编码，则立马检验
  if(form.orgNo) {
    searchMarket()
  }
}

enum CheckStatus {
  NORMAL = 1,
  NOT_EXIT = 0,
  OBSOLETE = -1,
  DIRECT_SALE= -2
  // 1:正常  0：商场不存在，-1：淘汰或拟淘汰 -2：直营商场
}

/**
 * Validates a nickname using a regular expression.
 * Only allows Chinese characters, English letters, and numbers,
 * with a length between 2 and 10 characters.
 *
 * @param {string} nickname - The nickname to be validated.
 * @returns {boolean} - Returns true if the nickname is valid, false otherwise.
 */

 watch(() => form.applyFeishuAccount, (val) => {
  if(val === '否') {
    form.feishuSeat = ''
  }
 })
function validateNickname(nickname: string) {
  const regExp = /^[\u4e00-\u9fa5a-zA-Z0-9]{2,10}$/;
  return regExp.test(nickname);
}

async function searchMarket() {
  if(form.orgNo && form.orgNo.length >= 7) {
    if(["S003116","S010430","S013412"].includes(form.orgNo)) {
      return showSuccessToast("该商场不允许申请，请联系商场管理员!")
    }
    isLoading.value = true
    const { status, code, data } = await OAuth.checkMarket(form.orgNo)
      .finally(() => { isLoading.value = false })
    // 商场组织编码不存在时
    if(data && data.checkStatus === CheckStatus.NOT_EXIT) {
      return showFailToast("商场组织编码不存在，请联系商场管理员!")
    } else if(data && data.checkStatus === CheckStatus.OBSOLETE) {
      return showFailToast("商场组织编码存在，但商场状态为淘汰或拟淘汰时!")
    } else if(status && data && data.checkStatus === CheckStatus.NORMAL) { // 正常商场
      form.orgId = data.orgId;
      form.orgName = data.orgName;
      form.orgId = data.orgId;
    }
    checkExistByMobile()
  }
}

async function onSubmit() {
  const loading = showLoadingToast("正在申请...")
  const params: any = {
    ...form
  }
  params.applyFeishuAccount =  params.applyFeishuAccount === "是" ? 1 : 0
  const { status, message } = await OAuth.applyAccount(params).finally(()=>loading.close())
  if(status) {
    showSuccessToast("申请提交成功！")
    setTimeout(() => {
      // 跳转到登录页面
      const _query = qs.parse(window.location.search, { ignoreQueryPrefix: true })
      Object.hasOwnProperty.call(_query, "token") && (delete _query.token)
      window.location.href = window.location.origin + '/mobile?' + qs.stringify(_query);
    }, 500)
    return
  }
  return showToast(message || "提交失败，请稍后再试试~")
}

async function checkExistByMobile() {
  const loading = showLoadingToast("正在检查...")
  const { status, data } = await OAuth.checkExistByMobile({mobile: form.mobile, corpNo: "FEDGK9RL0VE"})
    .finally(() => { loading.close() })
    if(status && data) {
      isExistMtds.value = true
      showConfirmDialog({
        title: '温馨提示',
        showCancelButton: false,
        message: '检测到您的手机号已存在飞书账号，成功申请MTDS账号后将自动绑定该飞书账号。'
      })
        .then(() => true)
        .catch(() => false);
  }
}
</script>

<template>
  <div class="page">
    <van-nav-bar title="申请账号" left-arrow @clickLeft="$router.back" />
    <van-form @submit="onSubmit" class="flex flex-col h-[calc(100%-60px)] mt-[14px]">
      <van-cell-group class="group-card pb-[24px] min-h-[148px]">
        <div class="group-title">
          <div class="group-title__icon">
            <van-icon name="shop-o" color="#FFF" size="14" />
          </div>
          商场信息</div>
        <van-field
          v-model="form.orgNo"
          label="商场组织编码"
          placeholder="请填写商场组织编码"
          center
          clearable
          @clear="form.orgName=''"
          :rules="[{ required: true, message: '请填写商场组织编码' }]"
        >
          <template #button>
            <van-button size="small" type="primary" @click="searchMarket" :loading="isLoading">搜索</van-button>
          </template>
        </van-field>
        <van-field
          v-model="form.orgName"
          label="商场名称"
          placeholder="填写组织编码后自动填写"
          center
          readonly
          :rules="[{ required: true, message: '请确认商场组织编码是否正确！' }]"
        />
      </van-cell-group>
      <Transition name="slide-up">
        <div class="h-full flex flex-col" v-if="form.orgName.length > 0">
          <van-cell-group class="group-card">
            <div class="group-title">
              <div class="group-title__icon">
                <van-icon name="manager-o" color="#FFF" size="14" />
              </div>
              账号信息</div>
            <van-field
              v-model="form.name"
              label="姓名"
              placeholder="请填写文字"
              center
              clearable
              :rules="[
                { required: true, message: '请填写文字' },
                { validator: validateNickname, message: '仅允许汉字、英文、数字，长度: 2-10位' }
                ]"
            />
            <van-field
              v-model="form.mobile"
              label="手机号"
              placeholder="请填写手机号"
              center
              type="number"
              readonly
              :rules="[{ required: true, message: '请填写手机号' }]"
            />
            <field-message
              v-model="form.authenticationCode"
              :mobile="form.mobile"
              label="短信验证码" />
            <shop-list-popup v-model="form.departmentId" :org-no="form.orgNo" />
            <position-popup v-model="form.positionType"/>
            <apply-feishu-account v-model="form.applyFeishuAccount" v-if="!isExistMtds" />
            <feishu-seat v-model="form.feishuSeat" v-if="form.applyFeishuAccount === '是'"/>
          </van-cell-group>
          <div class="flex-1 flex flex-col justify-end van-safe-area-bottom">
            <div class="bg-white px-[24px] py-[12px]">
              <div class="m-1 mb-2 text-[12px] font-light text-[#FF870F]">提示：请确认商场组织编码无误，避免创建的客户归属其他商场。</div>
              <van-button block type="primary" native-type="submit">
                申请账号
              </van-button>
            </div>
          </div>
        </div>
      </Transition>
    </van-form>
  </div>
</template>

<style lang="scss" scoped>
.page {
  @apply w-full h-screen bg-[#F1F3F5];
  .group-card {
    @apply rounded-[8px] overflow-hidden bg-white mt-2 mb-5 mx-[24px] py-2;
  }
  .group-title {
    @apply text-[17px] font-bold pl-[12px] h-[40px] leading-[40px] flex justify-start items-center mb-1;
    &__icon {
      @apply h-[24px] w-[24px] bg-[var(--van-primary-color)] rounded-[50%] flex items-center justify-center mr-2;
    }
  }
}
</style>
