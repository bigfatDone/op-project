import { EnvMode } from '..'
/**
 * 在企微中商场和集团人员使用不同的所属企业，一个应用需要根据部署的所属企业选择应用信息
 * shop：商场使用的
 * group：集团人员使用的
 */
export type UserGroup = 'shop' | 'group'
interface WxworkAppInfo {
  appid: string
  name: string
  agentid: string
  // secret: string
  // bindingType: string
}
/**
 * 企业微信不同环境的应用信息
 * appid对应的是企业，在企业微信的左下角切换
 * shop 商场端不同环境使用不同的企业
 * group 集团端不同环境使用相同的企业
 */
export const WxworkAppInfo: Record<EnvMode, Record<UserGroup, WxworkAppInfo>> = {
  uat: {
    shop: {
      appid: 'ww202683c96e2f019f',
      name: '欧派营销支持',
      agentid: '1000013'
      // secret: 'SVxF641E_gpG8PM2cFI4ZM7O91coy3iqvX9-v09uwVo',
      // bindingType: 'OPUCPC001_WX_CP_CONTACT_APP'
    },
    group: {
      appid: 'ww912d7ef6839bbb70',
      name: '欧派家居集团',
      agentid: '1000111'
      // secret: '4GQzCat6u8uSnWsdn6Tq0hXIP1N32oJfGb-kqdn775A',
      // bindingType: 'OPOAPC001_WX_CP_GENERAL_APP'
    }
  },
  ver: {
    shop: {
      appid: 'wwdd50505b5e3225e9',
      name: '欧派家居官方服务号',
      agentid: '1000005'
      // secret: 'vWNJfFGjtGS8bxEUny_zXqTCHu60we93vVs-vuO8QFY',
      // bindingType: 'OPUCPC001_WX_CP_CONTACT_APP'
    },
    group: {
      appid: 'ww912d7ef6839bbb70',
      name: '欧派家居集团',
      agentid: '1000113'
      // secret: '_f_rmDKLtvq5PfK2e8xIMQcxXHSPrnU97GERYrSiMSw',
      // bindingType: 'OPOAPC001_WX_CP_GENERAL_APP'
    }
  },
  pro: {
    shop: {
      appid: 'ww6687707b4705253c',
      name: '欧派家居集团官方',
      agentid: '1000002'
      // secret: 'ZrQDsMmaFlABSPVc3aO6LXt0t9AO1jQiHEZSaj1DCoI',
      // bindingType: 'OPUCPC001_WX_CP_CONTACT_APP'
    },
    group: {
      appid: 'ww912d7ef6839bbb70',
      name: '欧派家居集团',
      agentid: '1000115'
      // secret: 'EACzm0O2kFi8e_ezDndRfMvCy666G4ZTVJzw_5iJOl4',
      // bindingType: 'OPOAPC001_WX_CP_GENERAL_APP'
    }
  }
}
/**
 * 通过用户所属组织和运行环境获取企业id
 * @param arg
 * @returns
 */
export const getWxworkAppId = (arg: { userGroup: UserGroup; envMode: EnvMode }) => {
  const { userGroup, envMode } = arg
  return WxworkAppInfo[envMode][userGroup].appid
}
