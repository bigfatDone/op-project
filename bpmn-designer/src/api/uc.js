export default {
  getCurrentUser: '/ucenterapi/uc/internal/common/getCurrentUser',
  getUserMenuListByUserId: '/ucenterapi/uc/internal/common/getUserMenuListByUserId',
  //  GET_UC_DIC = ajax().post('/ucenterapi/internal/dict/getDictListByConToPost')
  getDictListByConToPost: '/ucenterapi/internal/dict/getDictListByConToPost',
  getOrganizationalStructureList: '/ucenterapi/internal/org/getOrganizationalStructureList',
  getUserPageListByConToPost: '/ucenterapi/internal/user/getUserPageListByConToPost',
  getOrgPageListByConToPost: '/ucenterapi/internal/org/getOrgPageListByConToPost',
  getAllUserInfoPageListByCon: '/ucenterapi/uc/internal/user/getAllUserInfoPageListByCon',
  getUserInfoPageListByCon: '/ucenterapi/uc/internal/user/getUserInfoPageListByCon',
  getLineTreeList: '/ucenterapi/internal/line/getLineTreeList',
  getDepartmentPageListByConToPost:
    '/ucenterapi/internal/department/getDepartmentPageListByConToPost',
  getDictMapByConToPost: '/ucenterapi/internal/dict/getDictMapByConToPost',
  getLineTreeListByOrgBelongMarketClassify:
    '/ucenterapi/internal/line/getLineTreeListByOrgBelongMarketClassify',
  getDictHierarchyTreeListByBrandAndCategory:
    '/ucenterapi//internal/dict/getDictHierarchyTreeListByBrandAndCategory',
  getPositionPageListByConToPost: '/ucenterapi/internal/position/getPositionPageListByConToPost', // 岗位列表
  getRolePageListByConToPost: '/ucenterapi/internal/role/getRolePageListByConToPost', // 角色
  getDictPowerPlatformListToUser: '/ucenter/api/ucenter/dictConfigure/getDictPowerPlatformListToUser.json',
};
