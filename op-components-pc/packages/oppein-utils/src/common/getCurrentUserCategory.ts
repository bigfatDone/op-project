import { reqGetCurrentUser, ReqGetCurrentUserParams } from '@src/request/ucenterapi/uc/internal/common/getCurrentUser/get'
type GetCurrentUserCategoryArg = ReqGetCurrentUserParams & {
  brandCode?: string
}
/**
 * 获取当前用户的品类，可根据品牌过滤
 * @param arg
 * @returns
 */
export const getCurrentUserCategory = async (arg: GetCurrentUserCategoryArg) => {
  const user = await reqGetCurrentUser(arg)
  const brandCode = arg.brandCode
  return user.brandCategorys.reduce<{ value: string; label: string }[]>((p, c) => {
    if (brandCode) {
      if (c.brandCode === brandCode && !p.some((q) => q.value === c.categoryCode)) {
        p.push({
          value: c.categoryCode,
          label: c.categoryName
        })
      }
    } else {
      if (!p.some((q) => q.value === c.categoryCode)) {
        p.push({
          value: c.categoryCode,
          label: c.categoryName
        })
      }
    }
    return p
  }, [])
}
