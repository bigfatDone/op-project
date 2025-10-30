import { Loading, MessageBox, Message } from 'element-ui';

export const __Loading = (text = '加载中...', option = {}) => {
  option = Object.assign(
    {
      text,
      background: 'rgba(0,0,0,0.3)',
      fullscreen: true
    },
    option
  );
  const loading = Loading.service(option);
  setTimeout(() => loading.close(), 60000);
  return loading;
};

export const __Error = (text = '') => {
  return Message.error(text);
};
export const __Warning = (text = '') => {
  return Message.warning(text);
};
export const __Success = (text = '') => {
  return Message.success(text);
};
export const __Info = (text = '') => {
  return Message.info(text);
};

export const __WarningConfirm = async (actionText = '', cb) => {
  const confirmAction = await MessageBox.confirm(`您正在操作${actionText}, 是否继续?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).catch(e => e);
  if (confirmAction === 'confirm' && typeof cb === 'function') {
    cb();
  }
};

export default {
  install(_Vue) {
    _Vue.prototype.__Loading = __Loading;
    _Vue.prototype.__WarningConfirm = __WarningConfirm;
    _Vue.prototype.__Error = __Error;
    _Vue.prototype.__Warning = __Warning;
    _Vue.prototype.__Success = __Success;
    _Vue.prototype.__Info = __Info;
  }
};
