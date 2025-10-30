<template>
  <div>
    <van-dialog v-model="showStatus" use-slot :close-on-click-overlay="true" :show-confirm-button="false" :show-cancel-button="false" @closed="handleClose">
      <div class="content">
        <div class="content_title">验证码登录</div>
        <van-form :show-error="false" @submit="onSubmit">
          <div class="content_text">
            <div class="content_text_item">
              <van-field
                v-model="searchParams.phone"
                clearable
                :left-icon="phoneIcon"
                placeholder="请输入手机号"
                :rules="[{ validator: validatorPhone, message: '请输入11位手机号' }]"
              />
            </div>
            <div class="content_text_item">
              <van-field
                v-model="searchParams.code"
                :left-icon="codeIcon"
                clearable
                placeholder="请输入短信验证码"
                :rules="[{ required: true, message: '请输入短信验证码' }]"
              >
                <template #button>
                  <div v-if="isSend" class="content_text_item_send" @click="sendCode(searchParams.phone)">发送验证码</div>
                  <div v-else class="content_text_item_count">{{ count }}s</div>
                </template>
              </van-field>
            </div>
          </div>
          <div class="content_footer">
            <van-button round :loading="btnLoading" color="#f08519" class="content_footer_btn" block native-type="submit">立即登录</van-button>
          </div>
        </van-form>
      </div>
    </van-dialog>
  </div>
</template>
<script>
import Vue from 'vue'
import { defineComponent, ref, onMounted } from 'vue-demi'
import { Dialog, Form, Field, Toast } from 'vant'
import { useExternalUser } from '@/hooks/useExternalUser'
import { useRoute } from 'vue-router'
import phoneIcon from './img/phone.png'
import codeIcon from './img/code.png'
Vue.use(Dialog)
Vue.use(Form)
Vue.use(Field)
export default defineComponent({
  name: 'OuterLogin',
  setup(props, { emit }) {
    const showStatus = ref(true)
    const { login, isSend, count, sendCode } = useExternalUser()
    const searchParams = ref({
      phone: '',
      code: ''
    })
    const btnLoading = ref(false)

    function validatorPhone(val) {
      return /^1[3-9]\d{9}$/.test(val)
    }
    function handleClose() {
      showStatus.value = false
      emit('close')
    }
    async function onSubmit() {
      btnLoading.value = true
      const params = {
        identifier: searchParams.value.phone,
        credential: searchParams.value.code,
        countryCode: '86'
      }
      const token = await login(params)
      btnLoading.value = false
      if (token) {
        Toast('登录成功！')
        emit('submit', {
          status: !!token,
          token: token
        })
        handleClose()
      }
    }
    onMounted(() => {
      const mobile = sessionStorage.getItem('mobile')
      if (mobile) {
        searchParams.value.phone = mobile
      }
    })
    return {
      phoneIcon,
      codeIcon,
      showStatus,
      searchParams,
      validatorPhone,
      isSend,
      count,
      btnLoading,

      sendCode,
      onSubmit,
      handleClose
    }
  }
})
</script>
<style lang="postcss" scoped>
.content {
  &_title {
    font-size: 16px;
    font-weight: 500;
    line-height: 25px;
    padding: 20px 0 15px;
    text-align: center;
    margin: 0 20px;
    border-bottom: 1px solid #ccc;
  }
  &_text {
    margin-top: 18px;
    &_item {
      margin-bottom: 15px;
      padding: 0 18px;
      &_send {
        color: var(--primary-color);
        font-size: 14px;
        width: 80px;
      }
      &_count {
        color: var(--primary-color);
        font-size: 15px;
        width: 80px;
        text-align: center;
      }
    }
  }
  &_footer {
    padding: 0 10px;
    display: flex;
    justify-content: center;
    &_btn {
      margin: 25px 0 35px 0;
      color: white;
      width: 70%;
      text-align: center;
      height: 38px;
    }
  }
}
</style>
<style>
.content .van-icon__image {
  width: 20px;
  height: 20px;
  padding-top: 3px;
  padding-right: 3px;
}
.content .van-cell {
  background-color: #f5f5f5;
  border-radius: 18px;
  padding: 10px 12px;
}
</style>
