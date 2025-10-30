// TODO: 这里处理登录的逻辑
import { useLoginStore, LoginMode, CurrentLoginForm } from '~~/stores/login';
import { useDraggable, useSystemType } from '#imports';
import type { FormRules, FormInstance, CheckboxValueType } from 'element-plus';
import { ElMessageBox, ElNotification } from 'element-plus';
import { checkMobileValidator } from '~/utils/form-validator';
import { usePick , useTimeoutFn } from '#imports';
import { fetchAuthorize } from '~/composables/fetch';

export function useLoginMode(currentForm: CurrentLoginForm) {
  const { defaultOrganization } = useSystemType();
  const { appContext } = getCurrentInstance()!;
  const loginStore = useLoginStore();

  const activeTab = ref<LoginMode>('sms');
  const onTabs = (item: { paneName: LoginMode }) => {
    handleModeChange(item.paneName);
  };
  function handleModeChange(mode: LoginMode) {
    activeTab.value = mode;
    loginStore.setMode(mode);
    currentForm.credential = ''
    if (loginStore.isRemember) {
      Object.assign(currentForm, loginStore.cacheForm);
      if (defaultOrganization.value) {
        currentForm.organization = defaultOrganization.value;
      }
    }
  }

  const onIsRemember = (val: CheckboxValueType) => {
    loginStore.setIsRemember(val as boolean);
    if (loginStore.isRemember) {
      loginStore.cacheLoginForm(currentForm);
    } else {
      // TODO: 这里后续考虑是否添加清空缓存逻辑
    }
  };

  const showQrcodeTriggle = computed(()=> {
    return loginStore.clientConfig?.loginMode?.includes('qrcode')
  })
  const showForm = computed(() => {
    return !loginStore.qrcodeMode || !showQrcodeTriggle.value;
  });

  const showBox = ref(false);

  function checkQuery() {
    const queryStr = ['response_type', 'scope', 'AppCode', 'SubAppCode', 'redirect_uri', 'client_redirect_uri'];
    const notInQueries = queryStr.filter((_q) => loginStore.loginQuery && !loginStore.loginQuery[_q]);
    if (notInQueries.length) {
      return ElMessageBox.alert(
        () =>
          h('div', [
            `登录缺少参数：`,
            h('strong', { style: { padding: '0 10px' } }, notInQueries.join('、')),
            '这将导致无法登录，业务请联系系统管理员!',
          ]),
        '温馨提示',
        {
          draggable: true,
          type: 'error',
          confirmButtonText: '关闭页面',
        },
        appContext
      ).then(() => {
        window.close();
      });
    }
    if (!loginStore.loginQuery?.response_type) {
      queryStr.push('response_type');
    }
  }

  onMounted(() => {
    checkQuery();
    handleModeChange(loginStore.formMode);
    // 当LoginMode的第一项是qrcode且没有点击记住我时，默认使用二维码
    if(loginStore.clientConfig && loginStore?.clientConfig?.loginMode?.[0] === 'qrcode' && !loginStore.isRemember) {
      loginStore.changeQrcodeMode(true)
    }
    setTimeout(() => {
      showBox.value = true;
    }, 50);
  });

  return {
    activeTab,
    showForm,
    showBox,
    showQrcodeTriggle,
    isRemember: loginStore.isRemember,

    onTabs,
    onIsRemember,
  };
}

export function useLoginAction() {
  const showLoading = ref(false);
  const loginStore = useLoginStore();
  const currentForm = reactive<CurrentLoginForm>({
    account: '',
    organization: '',
    identifier: '',
    credential: '',
  });

  const rules: FormRules = {
    account: [{ required: true, message: '请输输账号！', trigger: 'blur' }],
    organization: [{ required: true, message: '请输入组织编号', trigger: 'blur' }],
    credential: [
      {
        required: true,
        trigger: 'blur',
        validator(rule, value, callback) {
          if (!value) {
            callback(new Error(loginStore.formMode === 'sms' ? '请输入验证码' : '请输入密码'));
          }
          callback()
        },
      },
    ],
    identifier: [
      { required: true, message: '请输入手机号码！', trigger: 'blur' },
      { validator: checkMobileValidator, trigger: 'blur' },
    ],
  };
  const formRules = computed(() => {
    if (loginStore.formMode === 'sms' || loginStore.formMode === 'mobile') {
      return usePick(rules, ['identifier', 'credential']);
    }
    if (loginStore.formMode === 'account') {
      return usePick(rules, ['account', 'organization', 'credential']);
    }
    return {};
  });

  const isRedirectFromSystem = () => {
    if(!loginStore.loginQuery) {
      const { query } = useRoute()

      if(query && query.client_redirect_uri) {
        ElNotification({
          title: '温馨提示',
          message: '请勿直接访问登录地址，3秒后跳转到业务系统重新登陆',
          type: 'warning',
        });
        useTimeoutFn(() => {
            window.location.href = query.client_redirect_uri as string
        }, 3000)
      } else {
        ElNotification({
          title: '温馨提示',
          message: '请勿直接访问登录地址，请重新打开业务系统',
          type: 'warning',
        });
      }
      return false
    }
    return true
  }

  const onSubmit = (ref: any) => {
    loginStore.cacheLoginForm(currentForm);
    if (ref) {
      ref.validate(async (valid: boolean) => {
        if (valid) {
          let params = { ...loginStore.loginQuery, ...currentForm };
          if (loginStore.formMode === 'account') {
            params.identifier = params.account + '@' + params.organization;
          }
          params.identity_type = loginStore.formMode;
          if(!isRedirectFromSystem()) return

          // 请求登录
          showLoading.value = true;
          const res = await fetchAuthorize(`/oauth/authorize`, params)
            .catch((e) => e)
            .finally(() => {
              setTimeout(() => {
                showLoading.value = false;
              }, 180);
            });
          if (res && res.contextpath) {
            window.location.href = res.contextpath;
          } else {
            // 这里需要根据不同的错误码做不同的提示
            const { errorCode } = loginStore.clientConfig || {}
            let errorMessage = res?.data?.message || '未知错误！'
            // 配置错误编码包含的项，优先显示配置，否则默认
            if (errorCode && errorCode[res?.data?.code]) {
              errorMessage = errorCode[res?.data?.code];
              return await ElMessageBox.alert(
                  errorMessage,
                  {
                    title: '(T＿T) 出错啦～',
                    type: 'error',
                    confirmButtonText: '关闭',
                  },
              );
            }
            return ElNotification({
              title: '温馨提示',
              message: errorMessage,
              type: 'error',
            });

          }
        }
      });
    }
  };

  return {
    currentForm,
    formRules,
    showLoading,
    onSubmit,
  };
}

export function useLoginBoxMove() {
  const loginBoxRef = ref(null);
  const handle = ref(null);
  const { style: loginFormPosition } = useDraggable(loginBoxRef, {
    handle,
    // FIXME: 这里比较怪，如果给了正常的值或者不给值，他会
    initialValue: {
      x: '',
      y: '',
    },
  });

  return {
    loginBoxRef,
    handle,

    loginFormPosition,
  };
}
