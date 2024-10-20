import { onUnmounted } from 'vue'
type useDOMCreateType = (nodeId: string) => void

const useDOMCreate: useDOMCreateType = (nodeId: string) => {
  const node = document.createElement('div')
  node.id = nodeId
  document.body.appendChild(node)
  onUnmounted(() => {
    document.body.removeChild(node)
  })
}

// function useDOMCreate(nodeId: string) {
//   const node = document.createElement('div')
//   node.id = nodeId
//   document.body.appendChild(node)
//   onUnmounted(() => {
//     document.body.removeChild(node)
//   })
// }

export default useDOMCreate
