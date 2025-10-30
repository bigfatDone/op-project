import {checkMobile} from "~/composables/fetch";

export function checkMobileValidator(rule: any, value: any, callback: any) {
    if (!checkMobile(value)) {
        callback(new Error('请输入正确的手机号！'))
    }
    callback()
}
