export interface ActiveItemType {
  title: string
  statusText: string
  statusClass: string
  classifyName: string
  finalFlowDef: string
  endDt: string
  startDt: string
  oriData: string
  classifyCode: string
  isCdfxs?: boolean
  id?: string
}

export const activityTypes: {
  [x: string]: string
} = {
  SUBSIDIES: '营销补贴',
  COMMON: '整装稽核/申报',
  COLLECTION: '促销物料',
  ASSP_COLLECTION: '促销物料',
}

export const collectionUrl: {
  [x: string]: string
} = {
  'OP-YG0': '/salessubsidy1688465738003/salessubsidy1593494705312.html#/',
  'OP-CG0': '/salessubsidy1574936301521/salessubsidy1593494705312.html#/',
  'OP-DJG1': '/salessubsidy1688103599929/salessubsidy1593494705312.html#/',
  'OB-OBL1': '/salessubsidy1594099803084/salessubsidy1595386041170.html#/',
}
