import {LocationQuery} from "vue-router";

export interface QueryType extends LocationQuery {
    client_redirect_uri: string
    AppCode: string
    SubAppCode: string
    theme: string
    client_id: string
    response_type: string
    scope: string
    state: string
    redirect_uri: string
    err_code: string
}

export enum LoginError {
    MSM_ERROR = "120002",
    UNREGISTERED = "110014",
    NOT_EXIST = "110009",
    DISABLED_STATE = "110019",
    UNACTIVATED = "110034",
}

export enum IdentityType {
    MOBILE = "MOBILE", // 手机号/密码登录
    ACCOUNT = "ACCOUNT", // 账号/密码登录
    SMS = "SMS" // 手机号/验证码登录
}

export interface MarketStatus {
    checkStatus: number | string;
    message: string;
    orgId: string;
    orgNo: string;
    name: string;
    orgName: string;
}

export interface LoginForm extends LocationQuery {
    organization: string
    identifier: string
    credential: string
    account: string
    identityType: IdentityType
}

export interface LoginResponse {
    authorizeIdentityType: string
    authorizeStatus: string
    expiresIn: number
    randomCode: string
    refreshToken: string
    refreshTokenExpiredSeconds: number
    token: string
    tokenExpiredSeconds: string
}

export type Position = {
    positionType: string
    positionTypeName: string
}

export type Shop = {
    "shopId": string;
    "shopPid": string;
    "shopPids": string;
    "shopPidsName": string;
    "shopName": string;
    "simpleName": string;
    "shopNo": string;
    "shopCode": string;
    "shopBrand": string;
    "shopCategory": string;
    "shopType": string;
    "shopTypeName": string;
    "managementModelType": string;
    "managementModelTypeName": string;
    "shopPositonType": string;
    "shopPositonTypeName": string;
    "isCoreStore": string;
    "shopRegion": string;
    "shopRegionName": string;
    "shopPostalAddress": string;
    "shopAddress": string;
    "shopZipcode": string;
    "shopFax": string;
    "shopTel": string;
    "shopLng": string;
    "shopLat": string;
    "shopLocationAddress": string;
    "shopDistance": string;
    "shopPhotos": string;
    "shopClosed": string;
    "shopClosedReason": string;
    "shopDecorateType": string;
    "shopDecorateTypeName": string;
    "shopLastDecorateDt": string;
    "dateOfOpening": string;
    "dateOfClosing": string;
    "shopMarketClassify": string;
    "shopBrandCategoryStr": string;
    "storeManagement": string;
    "shopIsPhysical": string;
    "shopDataType": string;
    "remarks": string;
    "channelCode": string;
    "channelCodeName": string;
    "orgId": string;
    "orgName": string;
    "orgSimpleName": string;
    "orgNo": string;
    "orgMarketAdminIdAndName": string;
    "orgRegion": string;
    "orgRegionName": string;
    "brand": string;
    "category": string;
    "belongDepartmentId": string;
    "belongDepartmentName": string;
    "belongDepartmentIds": string;
    "belongDepartmentNames": string;
    "belongMarketClassify": string;
    "belongMarketClassifyName": string;
    "belongClassify": string;
    "belongClassifyId": string;
    "franchiserCode": string;
    "franchiserShopCode": string;
    "createBy": string;
    "createByName": string;
    "marketManageRightId": string;
    "marketManageRightCode": string;
    "physicalList": any[],
    "brandCategoryList": string;
    "physicalFictitiousList": string;
    "totalArea": string
}
// 0:正常, 1:同组织手机号重复, 2:跨组织手机号重复
export enum RepeatMobileType {
    NORMAL = "0",
    REPEAT_MOBILE = "1",
    REPEAT_GROUP = "2",
}

export interface LoginInfo {
    "mainUserId": string;
    "name": string;
    "mobile": string;
    "mobileAreaCode": string;
    "id": string;
    "account": string;
    "no": string;
    "status": string;
    "isDefault": string;
    "positionId": string;
    "positionName": string;
    "positionType": string;
    "positionTypeName": string;
    "departmentId": string;
    "departmentName": string;
    "orgId": string;
    "orgNo": string;
    "orgName": string;
}

export type CheckRepeatAccount = {
    oldAccountList: string;
    relationOrgNoList: string;
    repeatAccountList: string;
    repeatMobileCode: string;
    repeatMobileType: string;
}


export interface OauthResult {
    token: string;
    jwt: string;
    expiresIn: number;
    tokenExpiredSeconds: number;
}

export interface SelectItem {
    label: string;
    value: string | number;
}
