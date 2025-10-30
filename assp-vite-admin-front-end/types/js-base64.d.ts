declare module 'js-base64' {
  export function encode(str: string): string
  export function decode(str: string): string
  export function atob(str: string): string
  export function btoa(str: string): string
  export const Base64: {
    encode(str: string): string
    decode(str: string): string
    atob(str: string): string
    btoa(str: string): string
  }
}
