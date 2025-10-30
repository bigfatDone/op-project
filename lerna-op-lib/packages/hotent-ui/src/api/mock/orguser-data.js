const _users = [
  { id: '1', account: 'liyanggui1', fullname: '黎扬贵1', email: 'aa@qq.com' },
  { id: '2', account: 'liyanggui2', fullname: '黎扬贵2', email: 'aa@qq.com' },
  { id: '3', account: 'liyanggui3', fullname: '黎扬贵3', email: 'aa@qq.com' },
  { id: '4', account: 'liyanggui4', fullname: '黎扬贵4', email: 'aa@qq.com' },
  { id: '5', account: 'liyanggui5', fullname: '黎扬贵5', email: 'aa@qq.com' },
  { id: '6', account: 'liyanggui6', fullname: '黎扬贵6', email: 'aatt@qq.com' },
  { id: '7', account: 'liyanggui7', fullname: '黎扬贵7', email: 'ee@qq.com' },
  { id: '8', account: 'liyanggui8', fullname: '黎扬贵8', email: 'ww@qq.com' },
  { id: '9', account: 'liyanggui9', fullname: '黎扬贵9', email: 'ff@qq.com' },
  {
    id: '10',
    account: 'liyanggui10',
    fullname: '黎扬贵10',
    email: 'ee@qq.com',
  },
  {
    id: '11',
    account: 'liyanggui11',
    fullname: '黎扬贵11',
    email: 'dd@qq.com',
  },
  {
    id: '12',
    account: 'liyanggui12',
    fullname: '黎扬贵12',
    email: 'cc@qq.com',
  },
  {
    id: '13',
    account: 'liyanggui13',
    fullname: '黎扬贵13',
    email: 'cc@qq.com',
  },
  {
    id: '14',
    account: 'liyanggui14',
    fullname: '黎扬贵14',
    email: 'Bb@qq.com',
  },
  {
    id: '15',
    account: 'liyanggui15',
    fullname: '黎扬贵15',
    email: 'bb@qq.com',
  },
]
import mockUtil from '../api/mock-util.js'
export default {
  name: 'userData',
  getData(param) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockUtil.query(_users, param))
      }, 500)
    })
  },
}
