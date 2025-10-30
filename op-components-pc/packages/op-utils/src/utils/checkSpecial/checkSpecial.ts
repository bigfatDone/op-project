import {
  postNewGetSpecialPageByCon,
  PostNewGetSpecialPageByConParams,
  PostNewGetSpecialPageByConResponse
} from '@src/request/designapi/design/special/newGetSpecialPageByCon/post'
export type PostNewGetSpecialPageByConResponseRecord = NonNullable<NonNullable<PostNewGetSpecialPageByConResponse['data']>['records']>[0]
/**
 * 校验是否满足设计软件白名单
 * @param specialParams
 * @param checkParams
 * @returns
 */
export async function checkSpecial(specialParams: PostNewGetSpecialPageByConParams, checkParams: PostNewGetSpecialPageByConResponseRecord) {
  const specialList = await postNewGetSpecialPageByCon(specialParams)
  return specialList?.records?.some((item) =>
    Object.keys(checkParams).every((key) => {
      const itemKey = key as keyof PostNewGetSpecialPageByConResponseRecord
      return item[itemKey] === checkParams[itemKey]
    })
  )
}
