/**
 * @deprecated It will be deleted in next version
 * @description 判断是否配置业务请求地址
 * @param type = create 、 update
 * */
export const hasBizUrlConfig = function (type = '') {
  if (!this) return false
  const regex = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/
  const CHECK_CREATE_Ok =
    this && this.formDataCreateUrl && this.formDataCreateUrl !== 'null' && this.formDataCreateUrl !== 'undefined'
  const CHECK_UPDATE_Ok =
    this && this.formDataUpdateUrl && this.formDataUpdateUrl !== 'null' && this.formDataUpdateUrl !== 'undefined'
  if (CHECK_CREATE_Ok && !regex.test(this.formDataCreateUrl)) {
    throw new TypeError('配置的【formDataCreateUrl】不合法，请联系管理员！')
  }
  if (type === 'create') {
    return CHECK_CREATE_Ok
  }
  if (CHECK_UPDATE_Ok && !regex.test(this.formDataUpdateUrl)) {
    throw new TypeError('配置的【formDataUpdateUrl】不合法，请联系管理员！')
  }
  if (type === 'update') {
    return CHECK_UPDATE_Ok
  }
  return CHECK_UPDATE_Ok && CHECK_CREATE_Ok
}
