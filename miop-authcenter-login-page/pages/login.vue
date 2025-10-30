<template>
  <div class="login-form">
    <LoginForm style="height: calc(100vh - 190px)" />
    <FloatList></FloatList>
  </div>
</template>

<script setup>
import FloatList from '../components/Float/FloatList.vue';
import { useRuntimeConfig } from 'nuxt/app';
import { ElMessageBox } from 'element-plus';
import LoginForm from '../components/LoginForm';
import { LoadScript } from '~/utils/load-script';
import { h } from 'vue';
import { useLoginStore } from '~~/stores/login';


const err_code = ref(null);
const times = ref(6);
const errorMessage = {
  110013: '账号在别处登录， 你被迫下线了！',
  110003: '该用户没有访问权限！',
  110043: '认证中心认证成功，业务系统认证异常！',
};
// err_code=110013
const errorCode = ['110013', '110003', '110043'];
const loginStore = useLoginStore();

function timeOutClose() {
  if (times.value > 1) {
    times.value--;
    setTimeout(timeOutClose, 1000);
  } else {
    ElMessageBox.close();
  }
}


onMounted(async () => {
  const config = useRuntimeConfig();
  const route = useRoute();

  const AppCode = (loginStore.loginQuery?.AppCode || '').toUpperCase();
  // 这里是客服相关的逻辑
  if (['MTDS', 'OPUC'].includes(AppCode)) {
    await LoadScript(config.public.CUSTOMER_SERVICE_PATH);
    await initKeFuSdk(AppCode);
  }
  // 错误提示
  err_code.value = route.query.err_code || loginStore.loginQuery?.err_code;
  if (err_code.value && errorCode.includes(err_code.value)) {
    await showError();
  }
});

async function showError() {
  const color = 'var(--el-color-primary)';

  ElMessageBox.alert(
    () =>
      h('div', [
        h(
          'strong',
          { style: { padding: '0 5px', fontSize: '18px', fontSize:'16px' } },
          (err_code.value && errorMessage[err_code.value]) || '未知异常！'
        ),

        h('div', [
        h('strong', { style: { padding: '0 5px', fontSize: '32px', color } }, times.value),
          h('span', { style: { paddingLeft: '0', fontSize: '16px', color } }, '秒'),
          h('span', { style: { padding: '0 5px', fontSize: '18px', fontSize: '16px' } }, '后关闭弹窗口'),
        ]),
      ]),
    '温馨提示',
    {
      confirmButtonText: '点击关闭',
      type: 'error',
      showClose: false,
      dangerouslyUseHTMLString: true,
      showCancelButton: false,
      closeOnPressEscape: false,
    }
  );
  timeOutClose()
}
async function initKeFuSdk(AppCode) {
  if (AppCode) {
    window?.CUSTOMER_SERVICE_JSSDK?.init();
    window?.CUSTOMER_SERVICE_JSSDK?.loadKeFu({
      right: '0px',
      radius: '12px',
      data: {
        appCode: AppCode,
      },
    });
  }
  let bottom;
  window.onresize = function () {
    if (document.documentElement.clientWidth > 1024) {
      bottom = '280px';
    } else {
      bottom = '80px';
    }
  };
}
</script>
<style lang="scss" scoped>
.login-form {
  @apply w-full h-full lg:w-10/12 md:w-9/12;
}
:deep(.el-dialog__header) {
  border-top-right-radius: 14px;
  border-top-left-radius: 14px;
  @apply text-2xl text-white;
  height: 40px;
  line-height: 40px;
  padding: 0;
  margin: 0;
  background-color: var(--el-color-primary);
}
</style>
