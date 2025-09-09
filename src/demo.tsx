import MinReact from "./index";

function Title() {
  return <h1>Hello World!</h1>;
}

function Counter() {
  const [state, setState] = MinReact.useState(1);
  const handleClick = () => {
    setState((c: number) => c + 1);
  };

  return (
    <div>
      <Title />
      <p onClick={handleClick}>Count: {state}</p>
    </div>
  );
}

const element = <Counter />;

// 渲染到页面
const container = document.getElementById("root");
MinReact.render(element, container!);
