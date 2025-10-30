import JSZip from 'jszip'

/** 知道文件完整路径和文件名下载文件，文件名可以不传，会取路径的最后一截作为文件名 */
export function opDownloadFile(fileUrl: string, fileName?: string): Promise<{ status: boolean; message: string }> {
  return new Promise((resolve) => {
    // 如果没有提供文件名，从URL中提取
    if (!fileName) {
      fileName = fileUrl.split('/').pop() || 'download'
    }

    // 创建 XMLHttpRequest
    const xhr = new XMLHttpRequest()
    xhr.open('GET', fileUrl, true)
    xhr.responseType = 'blob'

    xhr.onload = function() {
      if (xhr.status === 200) {
        try {
          // 创建 blob URL
          const blob = new Blob([xhr.response])
          const url = window.URL.createObjectURL(blob)

          // 创建一个临时的a标签
          const link = document.createElement('a')
          link.href = url
          link.setAttribute('download', fileName!)

          // 添加到body中
          document.body.appendChild(link)

          // 触发点击事件
          link.click()

          // 清理：从DOM中移除链接并释放 blob URL
          document.body.removeChild(link)
          window.URL.revokeObjectURL(url)

          resolve({ status: true, message: '下载成功' })
        } catch (error) {
          resolve({ status: false, message: `下载过程出错: ${error}` })
        }
      } else {
        resolve({ status: false, message: `下载失败，状态码: ${xhr.status}` })
      }
    }

    xhr.onerror = () => {
      resolve({ status: false, message: '网络错误或文件不存在' })
    }

    xhr.send()
  })
}

/**
 * 知道文件完整路径和文件名，批量下载这批文件并打包为压缩包
 * @param files 文件列表，包含文件的URL和可选的文件名
 * @param zipFileName 压缩包的文件名，默认为"download.zip"
 * @returns 下载结果
 */
export async function opBatchDownloadFiles(
  files: Array<{ url: string; fileName?: string }>,
  zipFileName = 'download.zip'
): Promise<{ status: boolean; message: string }> {
  const zip = new JSZip() // 创建一个新的JSZip实例

  for (const file of files) {
    try {
      const response = await fetch(file.url) // 使用fetch获取文件内容
      if (!response.ok) {
        throw new Error(`下载失败，状态码: ${response.status}`)
      }
      const blob = await response.blob() // 将响应转换为Blob
      const fileName = file.fileName || file.url.split('/').pop() || 'unknown' // 确定文件名
      zip.file(fileName, blob) // 将文件添加到压缩包中
    } catch (error) {
      return { status: false, message: `文件下载失败: ${file.url}, 错误: ${(error as Error).message}` }
    }
  }

  try {
    const zipBlob = await zip.generateAsync({ type: 'blob' }) // 生成压缩包的Blob

    // 创建一个临时的a标签用于下载
    const link = document.createElement('a')
    const url = URL.createObjectURL(zipBlob)
    link.href = url
    link.download = zipFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url) // 释放URL对象

    return { status: true, message: '压缩包下载成功' }
  } catch (error) {
    return { status: false, message: `压缩包生成失败: ${(error as Error).message}` }
  }
}
