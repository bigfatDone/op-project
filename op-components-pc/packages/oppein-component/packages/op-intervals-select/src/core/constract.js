export const GE = 'ge'
export const LE = 'le'
export const LT = 'lt'
export const GT = 'gt'
export const GTLT = 'gtlt'
export const GTLE = 'gtle'
export const GELT = 'gelt'
export const GELE = 'gele'

export const NUMBER_RXP = /^[\d|.]$/

export const INFINITE = ''

export const OPTIONS = [
  { label: '< x', value: GT },
  { label: '≤ x', value: GE },
  { label: 'x <', value: LT },
  { label: 'x ≤', value: LE },
  { label: '< x <', value: GTLT },
  { label: '< x ≤', value: GTLE },
  { label: '≤ x <', value: GELT },
  { label: '≤ x <', value: GELE }
]

export function shouldHasMin(type) {
  return type && (type.indexOf(GE) > -1 || type.indexOf(GT) > -1)
}

export function shouldHasMax(type) {
  return type && (type.indexOf(LT) > -1 || type.indexOf(LE) > -1)
}
