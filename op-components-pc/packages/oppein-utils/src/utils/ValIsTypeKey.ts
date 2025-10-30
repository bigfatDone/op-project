/**
 * 一个对象中 value 的类型是 type 的 key 的联合
 */
export type ValIsTypeKey<Obj extends Object, Type> = keyof Obj extends infer K ? (K extends keyof Obj ? (Obj[K] extends Type ? K : never) : never) : never
