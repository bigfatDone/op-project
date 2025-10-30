const getters = {
  sidebar: (state) => state.app.sidebar,
  permission_routes: (state) => state.userInfo.routes,
  userInfo: (state) => state.userInfo.currentUser,
  dic: (state) => (type) => type ? state.ucDic.dics[type] : state.ucDic.dics,
}
export default getters
