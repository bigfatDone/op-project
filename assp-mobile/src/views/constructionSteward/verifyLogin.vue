<template>
  <div>
    <van-dialog
      use-slot
      v-model="showStatus"
      :closeOnClickOverlay="true"
      :showConfirmButton="false"
      :show-cancel-button="false"
    >
      <div class="content">
        <div class="content_title">验证码登录</div>
        <van-form @submit="onSubmit" :show-error="false">
          <div class="content_text">
            <div class="content_text_item">
              <van-field
                v-model="searchParams.phone"
                clearable
                :left-icon="phoneIcon"
                placeholder="请输入手机号"
                :rules="[
                  { validator: validatorPhone, message: '请输入11位手机号' }
                ]"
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
                  <div
                    v-if="isSend"
                    class="content_text_item_send"
                    @click="sendCode()"
                  >
                    发送验证码
                  </div>
                  <div v-else class="content_text_item_count">{{count}}s</div>
                </template>
              </van-field>
            </div>
          </div>
          <div class="content_footer">
            <van-button
              round
              :loading="btnLoading"
              color="#f08519"
              class="content_footer_btn"
              block
              native-type="submit"
              >立即登录</van-button
            >
          </div>
        </van-form>
      </div>
    </van-dialog>
  </div>
</template>
<script>
import Vue from "vue";
import { defineComponent, ref, watch } from "vue-demi";
import { Dialog, Form, Field, Icon, Notify, Toast } from "vant";
import ucApi from "@/api/uc";
import { useStore } from "@/hooks/useVueApi";
import { useExternalUser } from "@/composables/useExternalUser";
let phone = require("./img/phone.png");
let code = require("./img/code.png");
Vue.use(Dialog);
Vue.use(Form);
Vue.use(Field);
Vue.use(Icon);
Vue.use(Notify);
export default defineComponent({
  name: "verifyLogin",
  props: {
    showStatus: {
      type: Boolean,
      default: false
    }
  },
  setup(props, { emit }) {
    const store = useStore();
    const { login } = useExternalUser();
    const searchParams = ref({
      phone: "",
      code: ""
    });
    const phoneIcon = ref(phone);
    const codeIcon = ref(code);
    const isSend = ref(true);
    const count = ref(0);
    const intervalId = ref(null);
    const btnLoading = ref(false);
    watch(
      () => {
        return props.showStatus;
      },
      val => {
        if (val) {
          console.log("show");
          searchParams.value.phone = sessionStorage.getItem("mobile");
        } else {
          emit("update:showStatus", false);
        }
      },
      { immediate: true }
    );

    function validatorPhone(val) {
      return /^1[3-9]\d{9}$/.test(val);
    }
    function sendCode() {
      if (!validatorPhone(searchParams.value.phone)) {
        Notify({ type: "danger", message: "请输入11位手机号" });
        return;
      }
      isSend.value = false;
      count.value = 60;
      ucApi.getVerifyCode({ mobile: searchParams.value.phone });
      intervalId.value = setInterval(() => {
        count.value = count.value - 1;
        if (count.value == 0) {
          clearInterval(intervalId.value);
          isSend.value = true;
        }
      }, 1000);
    }
    async function onSubmit() {
      btnLoading.value = true;
      const params = {
        identifier: searchParams.value.phone,
        credential: searchParams.value.code,
        countryCode: "86"
      };
      const status = await login(params);
      if (status) {
        Toast("登录成功！");
        emit("submit");
        props.showStatus = false;
      }
      btnLoading.value = false;
    }
    return {
      searchParams,
      validatorPhone,
      phoneIcon,
      codeIcon,
      isSend,
      count,
      btnLoading,

      sendCode,
      onSubmit
    };
  }
});
</script>
<style lang="scss" scoped>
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
