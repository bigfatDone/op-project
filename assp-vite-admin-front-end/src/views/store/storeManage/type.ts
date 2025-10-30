export interface CategoryItem {
  children: CategoryItem[]
  id: string
  pid: string
  pids: null | string[]
  name: string
  code: string
  type: null | string
  createBy: null | string
  createDate: null | Date
  updateBy: null | string
  updateDate: null | Date
  remarks: null | string
  delFlag: null | string
  brandId: null | string
  brandPid: null | string
  brandCode: null | string
  brandName: null | string
  categoryId: null | string
  categoryPid: null | string
  categoryCode: null | string
  categoryName: null | string
  brandCategoryCode: null | string
  brandCategoryName: null | string
  departmentId: null | string
  zyCode: null | string
  k3Code: null | string
  belongMarketClassify: null | string
  belongClassify: null | string
  belongDepartmentName: null | string
  belongDepartmentId: null | string
}
