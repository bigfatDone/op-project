import type { AxiosResponse } from 'axios'
import { Ref, ref } from 'vue-demi'
import { checkResponseType, ResponseType } from '..'
/**
 * 判断axios接口响应的code类型
 * @returns 
 */
export function useCheckResponseType(): {
  checkAxiosResponseType: (response: AxiosResponse<{ code: string }>) => ResponseType | undefined;
  businessNoticeResponse: Ref<AxiosResponse[]>;
  businessErrorResponse: Ref<AxiosResponse[]>;
  systemErrorResponse: Ref<AxiosResponse[]>;
} {
  const businessNoticeResponse = ref<AxiosResponse[]>([])
  const businessErrorResponse = ref<AxiosResponse[]>([])
  const systemErrorResponse = ref<AxiosResponse[]>([])
  /**
   * 判断axios接口响应类型
   * @param response 
   * @returns 
   */
  function checkAxiosResponseType(response: AxiosResponse<{ code: string }>) {
    if (response.status !== 200) return
    const {
      data: { code },
      config: { url }
    } = response
    if (!url) return
    const responseType = checkResponseType(url, code)
    switch (responseType) {
      case ResponseType.BUSINESS_NOTICE: {
        businessNoticeResponse.value.push(response)
        break
      }
      case ResponseType.BUSINESS_ERROR: {
        businessErrorResponse.value.push(response)
        break
      }
      case ResponseType.SYSTEM_ERROR: {
        systemErrorResponse.value.push(response)
        break
      }
    }
    return responseType
  }
  return {
    checkAxiosResponseType,
    businessNoticeResponse,
    businessErrorResponse,
    systemErrorResponse
  }
}
