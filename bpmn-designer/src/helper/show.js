import { Loading, MessageBox, Message } from 'element-ui';

export const __Loading = function (text = '加载中...', option = {}) {
  option = {
    text,
    background: 'rgba(0,0,0,0.3)',
    fullscreen: true,
    body: true,
    ...option,
  };
  const _loading = this?.$loading || Loading.service;
  const loading = _loading(option);
  setTimeout(() => loading.close(), 60000);
  return loading;
};

export const __Error = function (text = '') {
  const _Message = this?.$message || Message;
  return _Message.error(text)
};
export const __Warning = function (text = '') {
  const _Message = this?.$message || Message;
  return _Message.warning(text)
};
export const __Success = function (text = '') {
  const _Message = this?.$message || Message;
  return _Message.success(text)
};
export const __Info = function (text = '') {
  const _Message = this.$message || Message;
  return _Message.info(text)
};
export const __Confirm = function (actionText = '', cb, option = {}) {
  const _$confirm = this?.$confirm || MessageBox.confirm;
  return _$confirm(`您正在操作${actionText}, 是否继续?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    ...option,
  }).catch((e) => e);
};

export const __WarningConfirm = async function (actionText = '', cb, option = {}) {
  const _$confirm = this?.$confirm || MessageBox.confirm;
  const confirmAction = await _$confirm(`您正在操作<strong style="color: var(--primary-color)">${actionText}</strong>, 是否继续?`, '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
    dangerouslyUseHTMLString: true,
    ...option,
  }).catch((e) => e);
  if (confirmAction === 'confirm' && typeof cb === 'function') {
    cb();
  }
};

export default {
  install(_Vue) {
    const _vm = new _Vue()
    _Vue.prototype.__Loading =  (text = '加载中...', option = {}) => __Loading.call(_vm, text, option);
    _Vue.prototype.__WarningConfirm = (actionText = '', cb, option = {}) => __WarningConfirm.call(_vm, actionText, cb, option);
    _Vue.prototype.__Error = (text='') => __Error.call(_vm, text);
    _Vue.prototype.__Warning = (text='') => __Warning.call(_vm, text);
    _Vue.prototype.__Success = (text='') => __Success.call(_vm, text);
    _Vue.prototype.__Info = (text='') => __Info.call(_vm, text);
    _Vue.prototype.__Confirm = (actionText='', cb, option={}) => __Confirm.call(_vm, actionText, cb, option);
  },
};
