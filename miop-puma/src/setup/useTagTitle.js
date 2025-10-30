import store from '@/store'
import { useRoute, useStore } from './useVueApi'
export function useTagTitle(name, path) {
  const route = useRoute()
  const store = useStore()

  store.commit('tagsView/UPDATE_VISITED_NAME', {
    path: path || route.path,
    title: name,
  })
}
