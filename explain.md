render reconcile commit

currentRoot 旧 Fiber 树根节点
wipRoot 新 Fiber 树根节点
nextUnitOfWork 正在处理的单元任务

调用 render，开始渲染 --> 初始化 wipRoot，并将其作为 nextUnitOfWork，开启 workLoop 工作循环 --> workLoop 就是一个 while 循环，循环条件是 nextUnitOfWork 存在并且 requestIdleCallback 存在空闲时间（实现非阻塞渲染的关键）, 调用 performUnitOfWork 执行单元任务 --> 检查当前 Fiber 是否为函数组件，执行对应的逻辑 --> 开始 reconcile children，是 diff 算法的核心所在，通过新旧树指针比较 Fiber 节点，打上对应的 effect tag（后续用于执行对应的 dom 操作）--> 创建完当前 Fiber 的 Fiber 链表后，回到 performUnitOfWork 函数，开始连接并创建下一个 Fiber 节点及其 Fiber 链表，最终 reconcile 结束创建出新的 Fiber 树，单元任务变为空，开始 commit 到屏幕上 --> 先删除所有要删除的 dom 节点（removeChild），然后执行新增或更新（appendChild 或者 更新 props），然后展示出我们的新页面，并将更新 currentRoot 和 wipRoot

useState：通过 wipFiber 这个全局变量，保存当前正在处理的函数组件 Fiber，使得 useState 这个全局函数能够确定当前是哪个函数组件正在调用它，setState 做的事情就是，将你传入 setState 的多个 action（不管是传值还是传更新函数）退入到该函数 Fiber 的 hook.actions 数组中，然后初始化 wipRoot 开启工作循环，当处理到该函数 Fiber 时，会通过该 Fiber 的旧节点指针得到上一次的 hook 中保存的 old state，然后执行 actions 中的每个操作，从而更新 state。

所以说为什么 hook 只能在函数组件顶层调用，是因为全局函数 useState 需要在渲染的一开始就确定哪个函数组件调用了 useState，以及 hook actions 数组中的顺序，才能实现正确的更新
