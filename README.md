一个使用 TypeScript 实现的极简版 React，包含了 React 的核心功能。

## 特性

- ✅ **Fiber 架构** - 可中断的异步渲染
- ✅ **虚拟 DOM** - 高效的 DOM 操作
- ✅ **JSX 支持** - 通过 createElement 函数
- ✅ **函数组件** - 支持函数式组件
- ✅ **useState Hook** - 状态管理
- ✅ **事件处理** - 支持事件绑定
- ✅ **Diff 算法** - 智能更新 DOM
- ✅ **TypeScript** - 完整的类型支持

## 项目结构

```
src/
├── types.ts      # 类型定义
├── index.ts      # 核心实现
└── demo.ts       # 使用示例
```

## 快速开始

1. 安装依赖
```bash
pnpm install
```

2. 编译项目
```bash
pnpm run build
```

3. 开发模式（监听文件变化）
```bash
pnpm run dev
```

4. 打开 `index.html` 查看效果

## 使用示例

```typescript
import MinReact from "./index";

function Counter() {
  const [state, setState] = MinReact.useState(1);
  return MinReact.createElement(
    "h1",
    { onClick: () => setState(c => c + 1) },
    "Count: " + state
  );
}

const container = document.getElementById("root");
MinReact.render(MinReact.createElement(Counter, null), container);
```

## 核心概念

### Fiber 架构
- 每个虚拟 DOM 节点对应一个 Fiber 节点
- 工作可以被中断和恢复
- 利用 `requestIdleCallback` 实现时间切片

### 渲染过程
1. **Render 阶段** - 构建 Fiber 树，标记变化
2. **Commit 阶段** - 一次性将所有变化应用到 DOM

### Diff 算法
- 比较新旧 Fiber 树
- 标记需要 PLACEMENT、UPDATE 或 DELETION 的节点
- 最小化 DOM 操作

### useState Hook
- 每个组件实例维护自己的 Hook 列表
- 状态更新触发重新渲染
- 支持函数式更新