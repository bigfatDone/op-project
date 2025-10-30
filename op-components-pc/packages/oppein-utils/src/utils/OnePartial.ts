/**
 * 把对象中的一个属性添加？。K 支持传入多个属性名，生成对象的联合类型
 * {a:string,b:string,c:string} => {a?:string,b:string,c:string} | {a:string,b?:string,c:string}
 */
export type OnePartial<T extends Record<string, any>, K extends keyof T> = K extends keyof T ? Omit<T, K> & { K?: T[K] } : never
