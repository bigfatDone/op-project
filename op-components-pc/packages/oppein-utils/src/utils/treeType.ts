export type TreeType<Key extends string, T> = T & {
  [p in Key]?: TreeType<Key, T>
}
