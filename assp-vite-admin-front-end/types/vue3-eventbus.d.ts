declare module 'vue3-eventbus' {
  interface EventBus {
    on(event: string, callback: (...args: any[]) => void): void
    once(event: string, callback: (...args: any[]) => void): void
    off(event: string, callback?: (...args: any[]) => void): void
    emit(event: string, ...args: any[]): void
  }

  const eventBus: EventBus
  export default eventBus
}
