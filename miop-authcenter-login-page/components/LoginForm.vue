'
<template>
  <div class="login-container">
    <div v-if="showBox" class="login-box custom-login-position" ref="loginBoxRef" :style="loginFormPosition">
      <div class="w-full h-10 absolute top-0 left-0 cursor-move" ref="handle"></div>
      <div class="system-title system-title-container"></div>
      <QrcodeTrigger v-if="showQrcodeTriggle"></QrcodeTrigger>
      <transition name="fade" mode="out-in">
        <template v-if="showForm">
          <div>
            <el-tabs v-model="activeTab" class="login-tabs" @tab-click="onTabs" stretch>
              <el-tab-pane label="手机验证码登录" name="sms" lazy>
                <el-form
                  ref="smsLoginFormRef"
                  @submit.prevent="onSubmit(smsLoginFormRef)"
                  :model="currentForm"
                  :rules="formRules"
                >
                  <div>
                    <el-form-item prop="identifier">
                      <el-input
                        autocomplete="off"
                        type="text"
                        id="sms_identifier"
                        size="large"
                        v-model="currentForm.identifier"
                        placeholder="请输入手机号"
                      >
                        <template #prefix>
                          <el-icon class="el-icon-lock"><Phone /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                    <el-form-item prop="credential">
                      <SmsCodeInput v-model="currentForm.credential" :mobile="currentForm.identifier" />
                    </el-form-item>
                  </div>
                  <login-button />
                </el-form>
              </el-tab-pane>
              <el-tab-pane label="账号登录" name="account" lazy>
                <el-form
                  ref="accountLoginFormRef"
                  @submit.prevent="onSubmit(accountLoginFormRef)"
                  :model="currentForm"
                  :rules="formRules"
                >
                  <div>
                    <el-form-item prop="organization">
                      <el-input
                        autocomplete="off"
                        id="organization"
                        type="text"
                        size="large"
                        v-model="currentForm.organization"
                        placeholder="请输入机构组织"
                      >
                        <template #prefix>
                          <el-icon class="el-icon-office-building"><OfficeBuilding /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                    <el-form-item prop="account">
                      <el-input
                        autocomplete="off"
                        id="account"
                        type="text"
                        size="large"
                        v-model="currentForm.account"
                        placeholder="请输入账号"
                      >
                        <template #prefix>
                          <el-icon class="el-icon-user"><User /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                    <el-form-item prop="credential">
                      <el-input
                        autocomplete="new-password"
                        id="account_credential"
                        type="password"
                        size="large"
                        style="margin-bottom: 0"
                        v-model="currentForm.credential"
                        placeholder="请输入密码"
                        show-password
                      >
                        <template #prefix>
                          <el-icon class="el-icon-lock"><Lock /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </div>
                  <login-button />
                </el-form>
              </el-tab-pane>
              <el-tab-pane label="手机密码登录" name="mobile" lazy>
                <el-form
                  ref="mobileLoginFormRef"
                  @submit.prevent="onSubmit(mobileLoginFormRef)"
                  :model="currentForm"
                  :rules="formRules"
                >
                  <div>
                    <el-form-item prop="identifier">
                      <el-input type="text" size="large" v-model="currentForm.identifier" placeholder="请输入手机号" id="mobile_identifier">
                        <template #prefix>
                          <el-icon class="el-icon-lock"><Phone /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                    <el-form-item prop="credential">
                      <el-input
                        id="mobile_credential"
                        type="password"
                        size="large"
                        v-model="currentForm.credential"
                        placeholder="请输入密码"
                        autocomplete="new-password"
                        show-password
                      >
                        <template #prefix>
                          <el-icon class="el-icon-lock"><Lock /></el-icon>
                        </template>
                      </el-input>
                    </el-form-item>
                  </div>
                  <login-button />
                </el-form>
              </el-tab-pane>
            </el-tabs>
            <div class="w-80 mb-2 flex items-center text-gray-600">
              <el-popover
                placement="top-start"
                title="温馨提示"
                :width="300"
                trigger="hover"
                content="勾选会记住当前登录模式和登录账号，清空浏览器缓存会重置默认状态。"
              >
                <template #reference>
                  <div>
                    <el-checkbox @change="onIsRemember" label="记住我" :checked="isRemember" />
                    <el-icon size="16px" style="margin-left: 5px"><Warning /></el-icon>
                  </div>
                </template>
              </el-popover>
            </div>
            <LoginLinks :is-show="['mobile', 'account'].includes(activeTab)" :curren-type="activeTab" />
          </div>
        </template>
        <template v-else>
          <LoginQrCode></LoginQrCode>
        </template>
      </transition>
    </div>

    <div class="login-box" v-else>
      <LoginSkeleton />
    </div>
    <Loading v-model="showLoading" />
  </div>
</template>

<script lang="ts" setup>
import LoginButton from './LoginButton.vue'
import Loading from './Loading.vue'
import LoginLinks from './LoginLinks.vue'
import LoginQrCode from './Login/Qrcode.vue'
import QrcodeTrigger from './Login/QrcodeTrigger.vue'
import {
  ElForm,
  ElFormItem,
  ElInput,
  ElCheckbox,
  ElTabs,
  ElTabPane,
  ElIcon,
  ElPopover,
  FormInstance,
} from 'element-plus'
import { OfficeBuilding, Lock, User, Phone, Warning } from '@element-plus/icons-vue'
import SmsCodeInput from '~/components/SmsCodeInput.vue'
import { useLoginBoxMove, useLoginMode, useLoginAction } from '~~/composables/login/useLogin'

// TODO: 这里暂时新增三个ref，后续要继续优化
const accountLoginFormRef = ref<FormInstance>()
const mobileLoginFormRef = ref<FormInstance>()
const smsLoginFormRef = ref<FormInstance>()

const { currentForm, formRules, showLoading, onSubmit } = useLoginAction()
const { activeTab, showBox, showForm, isRemember, showQrcodeTriggle,onTabs, onIsRemember } = useLoginMode(currentForm)
const { loginBoxRef, handle, loginFormPosition } = useLoginBoxMove()

watch(activeTab, () => {
  accountLoginFormRef.value?.clearValidate()
  mobileLoginFormRef.value?.clearValidate()
  smsLoginFormRef.value?.clearValidate()
})
</script>

<style lang="scss" scoped>
:deep(.el-skeleton__item) {
  height: 38px;
  margin-bottom: 5px;
}
:deep(.el-tabs__nav-wrap::after) {
  background-color: transparent;
}
.login-container {
  @apply relative w-full;
}
.login-tabs {
  .custom-tabs-label {
    span {
      font-size: 12px;
      padding: 10px;
    }
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
