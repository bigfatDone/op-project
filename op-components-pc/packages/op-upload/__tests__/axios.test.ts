import { describe, test } from '@jest/globals'
import { OssUpload } from '../src'
import { AuthType } from '../src/Axios'
import axios from 'axios'

const _OSS = new OssUpload({
  baseURL: 'https://apigatewayuat.oppein.com',
  appCode: 'MTDS2',
  subAppCode: 'MTDSPC001',
  token: '2210920ca182ada794349f035b256fccu'
})

describe('oss upload module', () => {
  let signUrl = ''
  let signName = ''
  test('upload sign', async () => {
    const fileName = `${new Date().getTime()}`
    const r = (await _OSS.putBuffer(
      { file: new Buffer(`hello world : ${fileName}`), name: `${fileName}.text` },
      {
        businessType: 'Public',
        sysPlatform: 'MTDS'
      },
      1
    )) as any
    signUrl = r.signatureUrl
    signName = r.name
    const urlStatus = await axios.get(signUrl)
    expect(urlStatus.status).toBe(200)
  })

  const signNameArr = signName.split('/')
  test('get sign url', async () => {
    const url = (await _OSS.getSignatureUrl(signName)) as string
    const resp = await axios.get(url)
    expect(resp.status).toBe(200)
  })
  test('download sign url', async () => {
    const url = await _OSS.downloadPath(signName, signNameArr[signNameArr.length - 1], AuthType.WRITE)
    const resp = await axios.get(url)
    expect(resp.status).toBe(200)
  })
})
