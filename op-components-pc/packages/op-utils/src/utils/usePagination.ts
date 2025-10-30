import { reactive, ref } from 'vue-demi'
interface UsePaginationParams {
  pageSize: number
  searchFun: (paginationData: { currentPage: number; pageSize: number }) => void
}
/**
 * el-pagination 常用参数
 * @param params
 * @returns
 */
export const usePagination = (params: UsePaginationParams) => {
  const { pageSize, searchFun } = params
  const paginationData = reactive({ currentPage: 1, pageSize })
  const total = ref(0)
  const currentChange = async (e: number) => {
    paginationData.currentPage = e
    await searchFun(paginationData)
  }
  const pageSizeChange = async (e: number) => {
    paginationData.currentPage = 1
    paginationData.pageSize = e
    await searchFun(paginationData)
  }
  const searchFirstPage = async () => {
    paginationData.currentPage = 1
    await searchFun(paginationData)
  }
  return {
    searchFirstPage,
    pageSizeChange,
    currentChange,
    paginationData,
    total
  }
}
