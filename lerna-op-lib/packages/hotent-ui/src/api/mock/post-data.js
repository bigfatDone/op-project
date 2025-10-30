const _post = {
  rows: [
    {
      updateTime: '2019-11-20 16:47:22',
      isDelete: '0',
      version: 1,
      id: '2533056',
      orgId: '876613',
      relDefId: '31760',
      name: 'bb',
      code: 'bb',
      orgName: '测试部门',
      jobName: '董事长',
      isCharge: 0,
      pathName: '/测试部门',
      groupId: '2533056',
      identityType: 'group',
      groupType: 'position',
      groupCode: 'bb',
      orderNo: 0,
    },
    {
      updateTime: '2019-11-20 16:47:22',
      isDelete: '0',
      version: 1,
      id: '2533035',
      orgId: '876613',
      relDefId: '31760',
      name: 'ss',
      code: 'ss',
      orgName: '测试部门',
      jobName: '董事长',
      isCharge: 1,
      pathName: '/测试部门',
      groupId: '2533035',
      identityType: 'group',
      groupType: 'position',
      groupCode: 'ss',
      orderNo: 0,
    },
  ],
  total: 2,
  page: 1,
  pageSize: 10,
}
import mockUtil from '../api/mock-util.js'
export default {
  name: 'jobData',
  getData(param) {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(mockUtil.query(_post.rows, param))
      }, 500)
    })
  },
}
