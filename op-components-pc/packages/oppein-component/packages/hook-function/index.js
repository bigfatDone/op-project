import { useDictData } from '@/hooks/useDictionary'
import useModal from '@/hooks/useModal'
import { useVForm } from '@/hooks/useVForm'
import useVModel from '@/hooks/useVModel'
import { useWxJsSdk } from '@/hooks/useWx'
import { useAmapJsApi, webApi } from '@/hooks/useAmap'
import { useFeishuOauth, useFeishuSdk } from '@/hooks/useFeishu'
import { useExternalUser, getOuterToken, removeOuterToken, hasOuterToken } from '@/hooks/useExternalUser'

const HookFunction = {
  useDictData,
  useModal,
  useVForm,
  useVModel,
  useAmapJsApi,
  webApi,
  useWxJsSdk,
  useExternalUser,
  getOuterToken,
  removeOuterToken,
  hasOuterToken,
  useFeishuOauth,
  useFeishuSdk
}

export {
  useDictData,
  useModal,
  useVForm,
  useVModel,
  useAmapJsApi,
  webApi,
  useWxJsSdk,
  useExternalUser,
  getOuterToken,
  removeOuterToken,
  hasOuterToken,
  useFeishuOauth,
  useFeishuSdk
}
export default HookFunction
