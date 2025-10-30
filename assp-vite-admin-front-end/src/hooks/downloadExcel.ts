import { ElMessage } from 'element-plus'

export function readBlobByReader(blob: Blob, fileName: string) {
  const fileReader = new FileReader()

  fileReader.addEventListener('load', (event: ProgressEvent<FileReader>) => {
    const result = (event.target as FileReader).result as string // 得到字符串
    try {
      const jsonData = JSON.parse(result)
      if (jsonData.status && jsonData.code && jsonData.message) {
        // 这里假设您需要处理错误信息，但原代码注释掉了，您可以根据需要取消注释
        ElMessage.error(jsonData.message)
        console.error(jsonData.message)
        return
      }
    } catch (error) {
      // 如果解析失败，则执行下载操作
      console.error('解析文件异常:', error)
      downloadBlob(blob, fileName)
      return
    }

    // 如果不是JSON格式的数据，则直接执行下载操作
    downloadBlob(blob, fileName)
  })

  fileReader['onerror'] = (event: ProgressEvent<FileReader>) => {
    const error = (event.target as FileReader).error
    console.error('文件读取异常:', error)
    ElMessage.error('文件读取异常')
  }

  fileReader.readAsText(blob, `utf-8`)
}

export function downloadBlob(blob: Blob, fileName: string) {
  if ('download' in document.createElement('a')) {
    // 非IE下载
    const elink = document.createElement('a')
    elink.download = fileName
    elink.style.display = 'none'
    elink.href = URL.createObjectURL(blob)
    document.body.appendChild(elink)
    elink.click()
    document.body.removeChild(elink)
    URL.revokeObjectURL(elink.href) // 释放URL 对象
  } else {
    // IE10+下载
    // navigator && navigator.msSaveBlob && navigator.msSaveBlob(blob, fileName)
  }
}

export async function downloadFile(url: string, filename: string) {
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`)
    }

    const blob = await response.blob() // 获取响应的 Blob 对象
    const link = document.createElement('a') // 创建一个链接元素
    link.href = window.URL.createObjectURL(blob) // 创建一个指向 blob 的 URL
    link.download = filename // 设置下载的文件名
    document.body.appendChild(link) // 将链接添加到文档中
    link.click() // 模拟点击链接以下载文件
    document.body.removeChild(link) // 移除链接元素
  } catch (error) {
    console.error('下载文件时出错:', error)
  }
}
