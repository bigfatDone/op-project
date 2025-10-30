<template>
  <el-form
    :model="loginForm"
    :rules="formRules"
    ref="newFormRef"
    @submit.prevent="onSubmit"
    class="form w-full"
    status-icon
  >
    <div>
      <el-form-item prop="newPassword">
        <el-input
          autocomplete="off"
          :type="passwordType"
          size="large"
          v-model="loginForm.newPassword"
          placeholder="请输入密码"
        >
          <template #prefix>
            <el-icon><Lock /></el-icon>
          </template>
          <template #suffix>
            <el-icon
              class="cursor-pointer"
              v-if="passwordType === 'password'"
              @click="switchType('text', 'passwordType')"
              ><Hide
            /></el-icon>
            <el-icon class="cursor-pointer" @click="switchType('password', 'passwordType')" v-else><View /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item prop="newPassword2">
        <el-input
          autocomplete="off"
          :type="newPasswordType"
          clearable
          size="large"
          v-model="loginForm.newPassword2"
          placeholder="请再次输入密码"
        >
          <template #prefix>
            <el-icon class="el-icon-office-building"><Lock /></el-icon>
          </template>
          <template #suffix>
            <el-icon
              class="cursor-pointer"
              v-if="newPasswordType === 'password'"
              @click="switchType('text', 'newPasswordType')"
              ><Hide
            /></el-icon>
            <el-icon class="cursor-pointer" @click="switchType('password', 'newPasswordType')" v-else><View /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-alert
        title="说明：密码修改成功后，当前账号的登录密码将修改为新密码，请知悉"
        type="warning"
        :closable="false"
      />
    </div>
    <div class="flex w-full justify-end">
      <el-button style="margin-top: 15px" size="large" type="primary" @click="back" plain>上一步</el-button>
      <el-button native-type="submit" style="margin-top: 15px" size="large" type="primary">提交</el-button>
    </div>
  </el-form>
</template>

<script lang="ts" setup>
import { ElMessage, ElInput, ElButton, ElForm, ElFormItem, ElIcon, ElAlert, ElMessageBox } from 'element-plus'
import { Lock, Hide, View } from '@element-plus/icons-vue'
import {
  onMounted,
  reactive,
  ref,
  setForgetAccountMobilePassword,
  setForgetAccountPassword,
  useLoading,
} from '#imports'
import { FormInstance } from 'element-plus'
const props = defineProps({
  formValue: {
    type: Object,
    default: {},
  },
  modelValue: {
    type: Number,
    default: 0,
  },
  formType: {
    type: String,
    default: '',
  },
})
const accountForm = computed(() => props.formValue)
const activeValue = computed(() => props.modelValue)
const loginForm = reactive({
  newPassword: '',
  newPassword2: '',
})
const newFormRef = ref<FormInstance>()
const loadingInstance = ref()

const reg = /^(?![a-zA-Z]+$)(?![a-z\d+]+$)(?![A-Z\d+]+$)(?!\d+$)(?![^\da-zA-Z\s]+$).{6,30}$/
const validateNewPassword = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请输入密码！'))
  } else if (!reg.test(value)) {
    callback(new Error('新密码至少需要包含大小写字母、数字、特珠字符中的两种，并且不少于6个字符'))
  } else {
    callback()
  }
}
const validateNewPassword2 = (rule: any, value: any, callback: any) => {
  if (value === '') {
    callback(new Error('请输入密码！'))
  } else if (value !== loginForm.newPassword) {
    callback(new Error('两次密码不一致'))
  } else if (!reg.test(value)) {
    callback(new Error('新密码至少需要包含大小写字母、数字、特珠字符中的两种，并且不少于6个字符'))
  } else {
    callback()
  }
}
const formRules = reactive({
  newPassword: [{ validator: validateNewPassword, trigger: 'blur' }],
  newPassword2: [{ validator: validateNewPassword2, trigger: 'blur' }],
})
const passwordType = ref('password')
const newPasswordType = ref('password')

const switchType = (type: string, field: string) => {
  if (field === 'passwordType') {
    passwordType.value = type
  } else if (field === 'newPasswordType') {
    newPasswordType.value = type
  }
}

const emits = defineEmits(['update:modelValue'])
const back = () => {
  emits('update:modelValue', 0)
}

const onSubmit = async () => {
  if (!newFormRef.value) return
  await newFormRef.value.validate(async (valid) => {
    if (valid) {
      let resp
      loadingInstance.value = useLoading()
      if (props.formType === 'account') {
        resp = await setForgetAccountPassword({
          newPassword: loginForm.newPassword,
          type: 'forget',
          authenticationCode: accountForm.value.authenticationCode,
          orgNo: accountForm.value.orgNo,
          account: accountForm.value.account,
        })
      } else {
        resp = await setForgetAccountMobilePassword({
          newPassword: loginForm.newPassword,
          type: 'forget',
          authenticationCode: accountForm.value.authenticationCode,
          userMobile: accountForm.value.userMobile,
        })
      }
      loadingInstance?.value?.close()
      if (!resp.status) {
        ElMessage.error(resp.message || '修改失败！')
        if(resp.code === '201311') {
          back()
        }
        return
      }
      backToLogin()
    }
  })
}

const time = ref(30)
const { appContext } = getCurrentInstance()!
function backToLogin() {
  let timeValue = time.value
  const timer = setInterval(() => {
    time.value = timeValue--
    if (time.value === 0) {
      clearInterval(timer)
      window.close()
    }
  }, 1000)
  const color = 'var(--el-color-primary)'
  ElMessageBox.alert(
    () =>
      h('div', [
        '密码修改成功，即将在',
        h('strong', { style: { padding: '0 5px', fontSize: '28px', color } }, time.value),
        '秒后关闭，或',
        h('strong', { style: { padding: '0 5px', fontSize: '20px', color } }, '确认'),
        '关闭页面，在登录页面重新登录?',
      ]),
    '温馨提示',
    {
      confirmButtonText: '点击关闭，去登陆',
      cancelButtonText: '取消',
      type: 'warning',
      showClose: false,
      dangerouslyUseHTMLString: true,
      showCancelButton: false,
      closeOnPressEscape: false,
      distinguishCancelAndClose: false,
    },
    appContext
  )
    .then(() => {
      window.close()
    })
    .catch(() => {})
}
</script>

<style lang="scss" scoped>
.form {
  :deep(.el-form-item) {
    margin-bottom: 36px;
  }
}
</style>
