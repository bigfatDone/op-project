import { EnvMode } from '@src/types/envMode'

/**
 * 当前运行环境
 */
export const currentEnvMode: { value: EnvMode | undefined } = { value: undefined }
/**
 * 获取当前envMode
 * @param envMode
 */
export function getEnvMode(envMode?: EnvMode) {
  const innerEnvMode = envMode || currentEnvMode.value
  if (!innerEnvMode) throw new Error('请传入envMode或调用initSelfAxios初始化envMode')
  return innerEnvMode
}
