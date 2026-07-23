/** Aras Innovator 宿主环境全局类型声明（本地无 Aras 对象时保证 TS 编译通过） */
declare global {
  interface Window {
    aras: {
      newIOMInnovator: () => any
      [key: string]: any
    }
    /** Aras 父窗口注入的当前 Item ID */
    itemID?: string
    itemTypeID?: string
  }
}

export {}
