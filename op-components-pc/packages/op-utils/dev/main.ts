import { initSelfAxios, reqGetCurrentUser } from '@src/index'
import { reqGetDetailByIds } from '@src/request/bsplatform/commodity/getDetailByIds/post'

initSelfAxios({
  envMode: 'uat',
  axiosDefaults: {
    headers: {
      common: {
        'Oauth2-AccessToken': 'e1cbefff5890bdd4aba4c1c822dccc2du',
        AppCode: 'CAXA',
        SubAppCode: 'CAXAPC001'
      }
    }
  }
})
;(async function init() {
  reqGetCurrentUser({ platformType: 'MTDS' })
  reqGetCurrentUser({ platformType: 'MTDS' })
  await reqGetCurrentUser({ platformType: 'MTDS' })
  reqGetDetailByIds(['1888453677539270656'])
})()
