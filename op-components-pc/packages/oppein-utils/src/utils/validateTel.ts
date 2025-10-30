/**
 * 校验电话
 */
export function validateTel(tel: string) {
  return validateMobilePhone(tel) || validateLandline(tel)
}
/**
 * 校验座机
 * @param tel
 * @returns
 */
export function validateLandline(tel: string) {
  const reg = /(^((0\d{2,3}-)|(\(0\d{2,3}\))){1}\d{7,8}(-\d+)?$)/
  return reg.test(tel)
}
/**
 * 校验手机
 * @param tel
 * @returns
 */
export function validateMobilePhone(tel: string) {
  const reg = /^[1][3-9][0-9]{9}$/
  return reg.test(tel)
}
