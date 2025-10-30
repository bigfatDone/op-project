import { reactive, ref } from '@vue/composition-api'
interface UsePaginationParams {
  pageSize: number
  searchFun: () => void
}
export const usePagination = (params: UsePaginationParams) => {
  const { pageSize, searchFun } = params
  const paginationData = reactive({ currentPage: 1, pageSize })
  const total = ref(0)
  const currentChange = async (e: number) => {
    paginationData.currentPage = e
    await searchFun()
  }
  const pageSizeChange = async (e: number) => {
    paginationData.currentPage = 1
    paginationData.pageSize = e
    await searchFun()
  }
  const searchFirstPage = async () => {
    paginationData.currentPage = 1
    await searchFun()
  }
  return {
    searchFirstPage,
    pageSizeChange,
    currentChange,
    paginationData,
    total
  }
}
