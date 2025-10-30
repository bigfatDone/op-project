import { ReqGetCurrentUserParams } from '@src/request/ucenterapi/uc/internal/common/getCurrentUser/get'
import { reqGetCurrentUser } from '..'
/**
 * 获取当前用户的品牌
 * @param arg
 * @returns
 */
export const getCurrentUserBrand = async (arg: ReqGetCurrentUserParams) => {
  const user = await reqGetCurrentUser(arg)
  return user.brandCategorys.reduce<{ value: string; label: string }[]>((p, c) => {
    if (!p.some((q) => q.value === c.brandCode)) {
      p.push({
        value: c.brandCode,
        label: c.brandName
      })
    }
    return p
  }, [])
}
