import { AjaxConfig, request } from '@oppein-component-plus/services'

const ajax = () => new AjaxConfig()

export async function logout() {
  return await request(ajax().get('/oauth/logout').format('json'))
}

export async function getAccountEducationExperienceList(data: any) {
  return await request<any>(ajax().post('/ucenterapi/uc/internal/user/accountEducationExperience/list').format('json'), data)
}
