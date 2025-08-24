import MinReact from "./index";

// 函数组件示例
function Counter() {
  const [state, setState] = MinReact.useState(1);

  return MinReact.createElement(
    "h1",
    { onClick: () => setState((c) => c + 1) },
    "Count: " + state
  );
}

// 创建元素
const element = MinReact.createElement(Counter, null);

// 渲染到页面
const container = document.getElementById("root");
MinReact.render(element, container!);
