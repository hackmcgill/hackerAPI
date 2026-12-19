declare module "bun:test" {
    export const describe: (...args: any[]) => any;
    export const it: (...args: any[]) => any;
    export const expect: (...args: any[]) => any;
}
