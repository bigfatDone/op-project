import demData from './mock/dem-data.js'
import roleData from './mock/role-data.js'
import userData from './mock/orguser-data.js'
import orgData from './mock/org-data.js'
import jobData from './mock/job-data.js'
import postData from './mock/post-data.js'

export default {
  getDem(param) {
    return demData.getData(param)
  },
  getRole(param) {
    return roleData.getData(param)
  },
  getUsers(param) {
    return userData.getData(param)
  },
  getOrgs(param) {
    return orgData.getData(param)
  },
  getJob(param) {
    return jobData.getData(param)
  },
  getPosts(param) {
    return postData.getData(param)
  },
}
