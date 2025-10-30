import { postDecrypt } from '../request/unifiedcheck/designsecurity/decrypt/post'
import { debounce } from 'lodash-es'

// 用于存储待处理的密文和对应的 resolve 函数
const pendingQueue: {
  encrypt: string
  resolve: (value: string) => void
}[] = []

// 批量处理函数
const batchProcess = debounce(async () => {
  if (pendingQueue.length === 0) return

  // 复制当前队列并清空
  const currentQueue = [...pendingQueue]
  pendingQueue.length = 0

  // 获取所有待处理的密文
  const encrypts = currentQueue.map((item) => item.encrypt)

  try {
    // 批量请求解密
    const results = await postDecrypt(encrypts)

    // 将结果分发给对应的 Promise
    currentQueue.forEach((item, index) => {
      item.resolve(results?.[index] || '')
    })
  } catch (error) {
    // 发生错误时，给所有等待的请求返回空字符串
    currentQueue.forEach((item) => item.resolve(''))
  }
}, 200)

/**
 * 通过密文获取电话号码明文的方法
 * 会收集 600ms 内的所有请求一起发送
 * @param telEncrypt 电话号码密文
 * @returns Promise<string> 返回电话号码明文
 */
export const getPhoneNumber = (telEncrypt: string): Promise<string> => {
  if (!telEncrypt) return Promise.resolve('')

  return new Promise((resolve) => {
    // 将新的请求添加到队列
    pendingQueue.push({
      encrypt: telEncrypt,
      resolve
    })

    // 触发批量处理
    batchProcess()
  })
}
