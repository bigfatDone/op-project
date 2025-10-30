<template>
  <div class="password-forgot">
    <div class="login-box" v-if="['account', 'mobile'].includes(loginFormType)" >
      <div class="font-medium w-full">密码找回</div>
      <div class="">
        <el-tabs v-model="loginFormType" @tab-click="onTab" stretch>
          <el-steps :space="200" :active="active" finish-status="success" align-center class="px-[20px] mb-3">
            <el-step title="验证账户" />
            <el-step title="修改密码" />
          </el-steps>
          <el-tab-pane label="账户" name="account">
            <template v-if="loginFormType==='account'" >
              <el-form
                  @submit.prevent="onSubmitWithAccount"
                  v-if="active===0"
                  class="w-full"
                  :rules="accountLoginRules"
                  :model="accountLoginForm"
                  ref="accountLoginFormRef"
                  status-icon>
                <el-form-item prop="orgNo">
                  <el-input autocomplete="off"
                            type="text"
                            size="large"
                            v-model="accountLoginForm.orgNo"  placeholder="请输入机构组织">
                    <template #prefix>
                      <el-icon class="el-icon-office-building"><OfficeBuilding /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item prop="account">
                  <el-input autocomplete="off"
                            type="text"
                            size="large"
                            v-model="accountLoginForm.account"  placeholder="请输入账号">
                    <template #prefix>
                      <el-icon class="el-icon-user"><User /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
                <el-form-item prop="authenticationCode">
                  <SmsCodeInput ref="msmInputRef"
                                style="margin-bottom: 0;"
                                @send-message="sendMessage"
                                v-model="accountLoginForm.authenticationCode">
                    <el-input autocomplete="off"
                              type="text"
                              clearable
                              size="large"
                              v-model="accountLoginForm.authenticationCode"
                              placeholder="请输入验证码">
                      <template #prefix>
                        <el-icon class="el-icon-lock"><Lock /></el-icon>
                      </template>
                    </el-input>
                  </SmsCodeInput>
                </el-form-item>
                <el-alert :title="message" type="warning" :closable="false"/>
                <el-button class="w-full mt-3"
                           :disabled="!loadingInstance"
                           native-type="submit"
                           size="large"
                           type="primary">下一步</el-button>
              </el-form>
              <NewPasswordForm v-if="active===1" v-model="active" :formValue="accountLoginForm" :form-type="loginFormType" />
            </template>
          </el-tab-pane>
          <el-tab-pane label="手机号" name="mobile">
            <template v-if="loginFormType==='mobile'">
              <el-form
                  @submit.prevent="onSubmitWithMobile"
                  v-if="active===0"
                  :model="mobileLoginForm"
                  :rules="mobileLoginRules"
                  :validateField="validateFields"
                  ref="mobileLoginFormRef"
                  status-icon
                  class="w-full" >
                <div>
                  <el-form-item prop="userMobile">
                    <el-input autocomplete="off" type="text"
                              size="large"
                              v-model="mobileLoginForm.userMobile"  placeholder="请输入手机号">
                      <template #prefix>
                        <el-icon class="el-icon-lock"><Phone /></el-icon>
                      </template>
                    </el-input>
                  </el-form-item>
                  <el-form-item prop="authenticationCode">
                    <SmsCodeInput ref="mobileInputRef"
                                  style="margin-bottom: 0;"
                                  @send-message="sendMessage">
                      <el-input autocomplete="off"
                                type="text"
                                clearable
                                v-model="mobileLoginForm.authenticationCode"
                                size="large"
                                placeholder="请输入验证码">
                        <template #prefix>
                          <el-icon class="el-icon-lock"><Lock /></el-icon>
                        </template>
                      </el-input>
                    </SmsCodeInput>
                  </el-form-item>
                  <el-alert :title="message" type="warning" :closable="false"/>
                </div>
                <el-button :disabled="!loadingInstance"
                           class="w-full mt-3"
                           native-type="submit"
                           size="large"
                           type="primary">下一步</el-button>
              </el-form>
              <NewPasswordForm v-model="active" v-if="active===1"  :formValue="mobileLoginForm" :form-type="loginFormType"/>
            </template>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ElMessage, ElForm, ElFormItem, ElInput, ElButton, ElSteps, ElStep, ElIcon, ElAlert, ElTabs, ElTabPane, ElLoading } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus'
import { OfficeBuilding, Lock, User, Phone } from '@element-plus/icons-vue'
import {loginQuery, useLoginStore} from "~/stores/login";
import {checkMobile, sendSmsCode} from "#imports";
import NewPasswordForm from "~/components/NewPasswordForm.vue";
import {AccountForm, MobileForm} from "~/composables/fetch";
import {useLoading} from "~/composables/useLoading";
import {useRouter} from "#app";

const config = useRuntimeConfig()
useHead({
  title: `找回密码 - ${config.public.appName}`,
})
const accountLoginFormRef = ref<FormInstance>()
const mobileLoginFormRef = ref<FormInstance>()
const msmInputRef = ref()
const mobileInputRef = ref()
const loadingInstance = ref()
const accountLoginForm = ref<AccountForm>({
  orgNo: '',
  account: '',
  authenticationCode: '',
  type: '',
})
const mobileLoginForm = ref<MobileForm>({
  userMobile: '',
  authenticationCode: '',
  type: '',
})
const accountLoginRules = reactive<FormRules>({
  orgNo: [
    { required: true, message: '请输入组织编号', trigger: 'blur' },
  ],
  account: [
    { required: true, message: '请输入账号', trigger: 'blur' },
  ],
})
const authenticationCode = [
  { required: true, message: '请输输入验证码', trigger: 'blur' },
  { min: 6, max: 6, message: '请输入正确的验证码', trigger: 'blur' },
]

const mobileLoginRules = reactive<FormRules>({
  userMobile: [
    { required: true, message: '请输输入手机号', trigger: 'blur' },
    { validator: checkMobileValidator, trigger: 'blur' },
  ],
  authenticationCode: []
})

const validateFields = ref()

function checkMobileValidator(rule: any, value: any, callback: any) {
  if (!checkMobile(value)) {
    callback(new Error('请输入正确的手机号！'))
  }
  callback()
}
const active = ref(0)
const loginFormType = ref<string>('')
const message = ref<string>()
const loginStore = useLoginStore()

onMounted(() => {
  // 新建tab 需要再次缓存应用编码
  const { query } = useRoute()
  loginStore.setLoginQuery(query as loginQuery)
  loginFormType.value = loginStore.formMode
  message.value = loginFormType.value === 'account' ? '只提供当前账号的密码找回' : '只提供录入手机号的密码找回'
})
const onTab = (item: { paneName: string | undefined; }) => {
  loginFormType.value = item.paneName || '' // 切换类型
  loadingInstance.value = null // 重置一下不按钮状态
  active.value = 0
  message.value = loginFormType.value === 'account' ? '只提供当前账号的密码找回' : '只提供录入手机号的密码找回'
}
const onSubmitWithMobile = async () => {
  await (mobileLoginRules.authenticationCode = authenticationCode)
  const valid = await getValidateState(mobileLoginFormRef.value)
  if (valid) {
    active.value = 1
  }
}
const onSubmitWithAccount = async () => {
  if (accountLoginFormRef && accountLoginFormRef.value) {
    await accountLoginFormRef.value.validate(async (valid) => {
      if (valid) {
        if (!accountLoginForm.value.authenticationCode) return ElMessage.error('请输入验证码！');
        active.value = 1
      }
    })
  }
}

function getValidateState(refs: any) {
  return new Promise((resolve, reject) => {
    refs.validate(async (valid: any) => {
      if (valid) {
        resolve(true)
      } else {
        reject(false)
      }
    })
  })
}
// 发送短信
const sendMessage = async () => {
  let param, valid;
  valid = loginFormType.value==='account'? await getValidateState(accountLoginFormRef.value) : await getValidateState(mobileLoginFormRef.value)
  if (valid) {
    loadingInstance.value = useLoading()
    // 账号方式发送验证码
    if (loginFormType.value==='account') {
      param = {...accountLoginForm.value}
      param.type = `account@orgNo`
    } else {
    // 指定手机号码发送验证码
      param = {...mobileLoginForm.value}
      param.type = loginFormType.value as string
      param.hasOwnProperty('authenticationCode') && delete param.authenticationCode
    }

    const resp = await sendSmsCode(param).finally(() => (loadingInstance?.value.close()))
    if(!resp.status) {
      message.value = resp.message as string;
      return
    } else {
      message.value = resp.data as string;
    }
    if (loginFormType.value==='account') {
      msmInputRef.value.setTime()
    } else {
      await (mobileLoginRules.authenticationCode = [])
      mobileInputRef.value.setTime()
    }
  }
}

</script>


<style lang="scss" scoped>
:deep(.el-step__title) {
  font-size:10px;
}
:deep(.el-step__arrow) {
  font-size:10px !important;
}

:deep(.el-tabs__nav-wrap::after) {
  background-color: transparent;
}
.password-forgot{
  @apply w-full h-full lg:w-10/12 md:w-9/12;
}
</style>
