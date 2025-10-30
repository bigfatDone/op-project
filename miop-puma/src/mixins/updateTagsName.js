export default {
  mounted() {
    this.$store.commit('tagsView/UPDATE_VISITED_NAME', {
      path: this.$route.path,
      title: this.$route.query.name,
    })
  },
}
