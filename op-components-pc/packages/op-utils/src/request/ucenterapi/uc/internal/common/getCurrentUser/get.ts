import { selfAxios } from '@src/axios/selfAxios'
import { OpResponseType } from '@src/types/responseType'

export interface BrandCategorys {
  brandCode: string
  brandName: string
  categoryCode: string
  categoryName: string
}
export interface Roles {
  roleCode: string
  roleId: string
  roleName: string
  systemCode: string
}
export interface UserCO {
  departments: {
    departmentId: string
    departmentName: string
    departmentNo: string
    departmentParentId: string
    departmentType: 'oppein' | 'shop'
    orgType: string
  }[]
  globalId: string
  marketNo: string
  marketName: string
  marketId: string
  roles: Roles[]
  brandCategorys: BrandCategorys[]
  /** id	string	非必须 账号ID	*/
  id: string
  /** account	string	非必须 账号	*/
  account: string
  /** status	integer	非必须 账号状态(-1未启用, 默认:0为未激活, 1为正常, 2为禁用, 5为失效)	*/
  status: number
  /** no	string	非必须 工号	*/
  no: string
  /** mainUserId	string	非必须 主用户ID	*/
  mainUserId: string
  /** mainUserStatus	integer	非必须 主用户状态	*/
  mainUserStatus: number
  /** mainUserName	string	非必须 主用户姓名	*/
  mainUserName: string
  /** name	string	非必须 姓名	*/
  name: string
  /** mobile	string	非必须 手机	*/
  mobile: string
  /** picture	string 非必须 头像	 */
  picture: string
  /** weixin	string 非必须 微信	 */
  weixin: string
  /** weixinQrcode	string 非必须 微信二维码	 */
  weixinQrcode: string
  /** email	string 非必须 邮箱	 */
  email: string
  /** qq	string 非必须 QQ	 */
  qq: string
  /** positionId	string 非必须 主岗位ID	 */
  positionId: string
  /** positionName	string 非必须 主岗位名称	 */
  positionName: string
  /** positionType	string 非必须 主岗位类型	 */
  positionType: string
  /** positionTypeName	string 非必须 主岗位类型名称	 */
  positionTypeName: string
  /** departmentId	string 非必须 主部门ID	 */
  departmentId: string
  /** departmentName	string 非必须 主部门名称	 */
  departmentName: string
  /** shopId	string 非必须 门店ID	 */
  shopId: string
  /** shopNo	string 非必须 门店编码	 */
  shopNo: string
  /** shopName	string 非必须 门店名称	 */
  shopName: string
  /** orgId	string 非必须 商场ID	 */
  orgId: string
  /** orgNo	string 非必须 商场编码	 */
  orgNo: string
  /** orgName	string 非必须 商场名称 */
  orgName: string
}
/**
 * 获取当前登陆人
 * @param params
 * @returns
 */
export async function reqGetCurrentUser() {
  // params: { platformType: 'any' } 只用来缓存数据，根据token获取当前用户信息
  const {
    data: { data }
  } = await selfAxios.get<OpResponseType<UserCO>>('/ucenterapi/uc/internal/common/getCurrentUser', { params: { platformType: 'any' }, _cache: true })
  return data
}
