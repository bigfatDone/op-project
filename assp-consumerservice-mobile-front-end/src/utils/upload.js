import {__GET} from "../service/request";
import {dateFormat, fullOssUrl} from "./format";
import {ATTACHMENT_TYPE, ATTACHMENT_TYPE_LOWER_CASE} from "./constant";
import {useUserStore} from "../stores/user";
import {UniUploadFile} from "@oppein-lib/op-upload";
export const makeOssToken = function () {
    return __GET('/attachment/attachment/ossSignature').then((res) => {
        if (res.status) {
            return res.data
        }
        return  false
    }).catch(_ => false)
}

function unifiedNumbering() {
    return __GET('/unified-numbering/global/id').then(res => res.data || new Date().valueOf()).catch(_ => new Date().valueOf())
}

export const uploadFilePromise = async function (file, business, header={}) {


    if (!business) {
        throw Error('确实文件所属模块参数：business')
    }
    const ossTokenInfo = await makeOssToken()
    const _unifiedNumbering = await unifiedNumbering()
    if (!ossTokenInfo) return
    const formData = {
        key: `${import.meta.env.VITE_APP_CODE}/${import.meta.env.VITE_SUB_APP_CODE}/${business}/${_unifiedNumbering}.${file.name.split('.')[1]}`,
        ossAccessKeyId: ossTokenInfo.appKey,
        signature: ossTokenInfo.signature,
        policy: ossTokenInfo.policy,
        'x-oss-security-token': ossTokenInfo.securityToken
    }

    return new Promise((resolve, reject) => {
        uni.uploadFile({
            url: ossTokenInfo.host,
            filePath: (file.url || file.path),
            name: 'file',
            formData,
            header,
            success: (res) => {
                if (res.errMsg === "uploadFile:ok") {
                    resolve({
                        ossKey: formData.key,
                        url: ossTokenInfo.host + "/" + formData.key,
                        name: file.name
                    })
                }
                reject(false)
            },
            fail: (e) => {
                reject(false)
            }
        });
    })
}

function getFileSuffix(name) {
    if (!name) return  ''
    const _resultNameArr =name.split('.')
    const _length = _resultNameArr.length
    return _resultNameArr[_length-1]
}

function setPathForFile(type=ATTACHMENT_TYPE_LOWER_CASE.IMAGE, serviceId='') {
    if (!serviceId) return `feedbackForm/${dateFormat(new Date(), 'YYYY_MM_DD')}/${type}`
    return `feedbackForm/${dateFormat(new Date(), 'YYYY_MM_DD')}/${serviceId}/${type}`
}

export function initOssSdk() {
    const userStore = useUserStore()
    return new UniUploadFile({
        baseURL: import.meta.env.VITE_BASE_URL,
        appCode: import.meta.env.VITE_APP_CODE,
        subAppCode: import.meta.env.VITE_SUB_APP_CODE,
        token: userStore.token,
        uploadType: "POST_OBJECT"
    })
}

export async function doUpload(event, fileList, attachmentType, fileType, serviceId='') {
    // 当设置 mutiple 为 true 时, file 为数组格式，否则为对象格式
    let lists = Array.isArray(event) ? [].concat(event.file) : [event]
    let fileListLen = fileList.value.length
    lists.map((item) => {
        fileList.value.push({
            ...item,
            status: 'loading',
            message: '上传中'
        })
    })

    // const _OSS = initOssSdk()
    const promises = []
    for (let i = 0; i < lists.length; i++) {
        promises.push(uploadFilePromise(lists[i], setPathForFile(fileType, serviceId)))
    }
    const _fileList  = await Promise.all(promises)
    _fileList.map((_file, index) => {
        let item = fileList.value[fileListLen]
        if(attachmentType === ATTACHMENT_TYPE.VIDEO) {
            _file.url = fullOssUrl(_file.ossKey+'?x-oss-process=video/snapshot,t_10000,m_fast'),
            _file.source = fullOssUrl(_file.ossKey)
        }
        fileList.value.splice(fileListLen, 1, Object.assign(item, {
            status: 'success',
            message: '',
            attachmentType,
            ..._file
        }))
        fileListLen++
    })
    return fileList.value.map(file => {
        return {
            attachmentType,
            ossKey: file.ossKey,
            attachmentName: file.name,
            businessType: 'CUSTOMER',
            attachmentFormat: getFileSuffix(file.name),
        }
    })
}
