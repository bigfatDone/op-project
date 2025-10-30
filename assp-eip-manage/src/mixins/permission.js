import { mapState, mapGetters } from "vuex";
export default {
  computed: {
    ...mapState({
      currentPositionList: state => state.login.currentPositionList
    }),
    ...mapGetters({
      hasPermission: "login/hasPermission"
    }),
    onlyStoreAdmin() {
      const _positionList = this.currentPositionList || [];
      return _positionList.some(item => item.type === "sysmanager");
    }
  }
};
