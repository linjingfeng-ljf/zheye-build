// 创建简单组件有两种方式：
// 方式一：在 .vue 文件中创建，父组件以 dom 标签的形式引用
// 方式一优缺点：创建简单，只要一个文件；父组件引用比较麻烦
// 方式二：在 .ts 文件中创建，创建一个函数，函数里面仍然需要方式一的 .vue 文件
// 方式二优缺点：创建复杂，需要两个文件；父组件引用简单，只要调用函数即可

// 这个文件的创建，参考 main.ts 文件
import { createApp } from 'vue'
import Message from './Message.vue'
// 还是要引用已经创建好的 Message 组件

export type MessageType = 'success' | 'error' | 'default'
type createMessageType = (message: string, type: MessageType, timeout?: number) => void

const createMessage: createMessageType = (message: string, type: MessageType, timeout = 2000) => {
  // 创建一个 vue 实例，第一个参数是 Message 组件，第二个参数是传入 Message 组件的参数（父组件在调用 createMessage 函数时，message 和 type 这两个参数一定要传）
  const messageInstance = createApp(Message, {
    message,
    type
  })

  // 创建一个 html 根节点
  const mounNode = document.createElement('div')
  document.body.appendChild(mounNode)

  // 将 vue 实例挂载到 html 根节点上
  messageInstance.mount(mounNode)

  // 延时一段时间后，该组件销毁
  setTimeout(() => {
    // vue 实例与 html 根节点解除绑定
    messageInstance.unmount()
    // 销毁临时创建的 html 根节点
    document.body.removeChild(mounNode)
  }, timeout)
}

export default createMessage
