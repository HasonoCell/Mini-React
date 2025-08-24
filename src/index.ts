import {
  ElementType,
  Props,
  MinReactElement,
  TextElement,
  Fiber,
  MinReactInstance,
  Hook,
  SetStateAction,
} from "./types";

// 全局变量
let nextUnitOfWork: Fiber | null = null; // 下一个要处理的工作单元
let currentRoot: Fiber | null = null; // 当前屏幕上显示的树
let wipRoot: Fiber | null = null; // 正在构建的新树
let deletions: Fiber[] = []; // 待删除的 Fiber 节点
let wipFiber: Fiber | null = null; // 当前正在处理的函数组件 Fiber
let hookIndex: number = 0; // Hook 索引

function createElement(
  type: ElementType,
  props: Props | null,
  ...children: (MinReactElement | string)[]
): MinReactElement {
  return {
    type,
    props: {
      ...props,
      children: children.map((child) =>
        typeof child === "object" ? child : createTextElement(child)
      ),
    },
  };
}

function createTextElement(text: string): TextElement {
  return {
    type: "TEXT_ELEMENT",
    props: {
      nodeValue: text,
      children: [],
    },
  };
}

function createDom(fiber: Fiber): Node {
  const dom: Node =
    fiber.type === "TEXT_ELEMENT"
      ? document.createTextNode("")
      : document.createElement(fiber.type as string);

  updateDom(dom, {}, fiber.props); // 设置属性和事件

  return dom;
}

// 定义属性过滤器
const isEvent = (key: string): boolean => key.startsWith("on");
const isProperty = (key: string): boolean =>
  key !== "children" && !isEvent(key);
const isNew =
  (prev: Props, next: Props) =>
  (key: string): boolean =>
    prev[key] !== next[key];
const isGone =
  (_prev: Props, next: Props) =>
  (key: string): boolean =>
    !(key in next);

function updateDom(dom: Node, prevProps: Props, nextProps: Props): void {
  const domElement = dom as any;

  // Remove old or changed event listeners
  Object.keys(prevProps)
    .filter(isEvent)
    .filter(
      (key: string) => !(key in nextProps) || isNew(prevProps, nextProps)(key)
    )
    .forEach((name: string) => {
      const eventType = name.toLowerCase().substring(2);
      domElement.removeEventListener(eventType, prevProps[name]);
    });

  // Remove old properties
  Object.keys(prevProps)
    .filter(isProperty)
    .filter(isGone(prevProps, nextProps))
    .forEach((name: string) => {
      domElement[name] = "";
    });

  // Set new or changed properties
  Object.keys(nextProps)
    .filter(isProperty)
    .filter(isNew(prevProps, nextProps))
    .forEach((name: string) => {
      domElement[name] = nextProps[name];
    });

  // Add event listeners
  Object.keys(nextProps)
    .filter(isEvent)
    .filter(isNew(prevProps, nextProps))
    .forEach((name: string) => {
      const eventType = name.toLowerCase().substring(2);
      domElement.addEventListener(eventType, nextProps[name]);
    });
}

function render(element: MinReactElement, container: Element): void {
  wipRoot = {
    type: "ROOT",
    dom: container,
    props: {
      children: [element],
    },
    parent: null,
    child: null,
    sibling: null,
    alternate: currentRoot,
  };
  deletions = [];
  nextUnitOfWork = wipRoot;
}

function commitRoot(): void {
  deletions.forEach(commitWork);
  commitWork(wipRoot?.child || null);
  currentRoot = wipRoot;
  wipRoot = null;
}

function commitWork(fiber: Fiber | null): void {
  if (!fiber) {
    return;
  }

  let parentFiber = fiber.parent;
  while (parentFiber && !parentFiber.dom) {
    parentFiber = parentFiber.parent;
  }
  const parentDom = parentFiber?.dom;

  if (fiber.effectTag === "PLACEMENT" && fiber.dom != null && parentDom) {
    parentDom.appendChild(fiber.dom);
  } else if (fiber.effectTag === "UPDATE" && fiber.dom != null) {
    updateDom(fiber.dom, fiber.alternate?.props || {}, fiber.props);
  } else if (fiber.effectTag === "DELETION" && parentDom) {
    commitDeletion(fiber, parentDom);
  }

  commitWork(fiber.child);
  commitWork(fiber.sibling);
}

function commitDeletion(fiber: Fiber, domParent: Node): void {
  if (fiber.dom) {
    domParent.removeChild(fiber.dom);
  } else {
    commitDeletion(fiber.child!, domParent);
  }
}

function workLoop(deadline: IdleDeadline): void {
  let shouldYield = false;

  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }

  if (!nextUnitOfWork && wipRoot) {
    commitRoot();
  }

  requestIdleCallback(workLoop);
}

function performUnitOfWork(fiber: Fiber): Fiber | null {
  const isFunctionComponent = fiber.type instanceof Function;

  if (isFunctionComponent) {
    updateFunctionComponent(fiber);
  } else {
    updateHostComponent(fiber);
  }

  if (fiber.child) {
    return fiber.child;
  }

  let nextFiber: Fiber | null = fiber;

  while (nextFiber) {
    if (nextFiber.sibling) {
      return nextFiber.sibling;
    }
    nextFiber = nextFiber.parent;
  }

  return null;
}

function updateFunctionComponent(fiber: Fiber): void {
  wipFiber = fiber;
  hookIndex = 0;
  wipFiber.hooks = [];
  const children = [(fiber.type as Function)(fiber.props)];
  reconcileChildren(fiber, children);
}

function useState<T>(initial: T): [T, (action: SetStateAction<T>) => void] {
  const oldHook: Hook | undefined = wipFiber?.alternate?.hooks?.[hookIndex];
  
  const hook: Hook = {
    state: oldHook ? oldHook.state : initial,
    queue: [],
  };

  const actions = oldHook ? oldHook.queue : [];

  actions.forEach((action) => {
    hook.state = typeof action === "function" ? action(hook.state) : action;
  });

  const setState = (action: SetStateAction<T>) => {
    const actionFunction =
      typeof action === "function"
        ? (action as (prevState: T) => T)
        : () => action;
    hook.queue.push(actionFunction);
    wipRoot = {
      type: "ROOT",
      dom: currentRoot?.dom || null,
      props: currentRoot?.props || { children: [] },
      parent: null,
      child: null,
      sibling: null,
      alternate: currentRoot,
    };
    nextUnitOfWork = wipRoot;
    deletions = [];
  };

  wipFiber?.hooks?.push(hook);
  hookIndex++;
  return [hook.state, setState];
}

function updateHostComponent(fiber: Fiber): void {
  if (!fiber.dom) {
    fiber.dom = createDom(fiber);
  }
  reconcileChildren(fiber, fiber.props.children || []);
}

function reconcileChildren(
  parentWip: Fiber,
  elements: MinReactElement[]
): void {
  let index = 0;
  let oldChildFiber = parentWip.alternate?.child; // 旧树的遍历指针
  let prevSibling: Fiber | null = null; // 新树的构建指针

  // Diff 算法核心
  while (index < elements.length || oldChildFiber != null) {
    const element = elements[index];
    let newFiber: Fiber | null = null;

    const sameType =
      oldChildFiber && element && element.type === oldChildFiber.type;

    // 更新
    if (sameType && oldChildFiber) {
      newFiber = {
        type: oldChildFiber.type,
        props: element.props,
        dom: oldChildFiber.dom,
        parent: parentWip,
        child: null,
        sibling: null,
        alternate: oldChildFiber,
        effectTag: "UPDATE",
      };
    }

    // 新增
    if (element && !sameType) {
      newFiber = {
        type: element.type,
        props: element.props,
        dom: null,
        parent: parentWip,
        child: null,
        sibling: null,
        alternate: null,
        effectTag: "PLACEMENT",
      };
    }

    // 删除
    if (oldChildFiber && !sameType) {
      oldChildFiber.effectTag = "DELETION";
      deletions.push(oldChildFiber);
    }

    if (oldChildFiber) {
      oldChildFiber = oldChildFiber.sibling;
    }

    if (index === 0) {
      parentWip.child = newFiber;
    } else if (element && prevSibling) {
      prevSibling.sibling = newFiber;
    }

    prevSibling = newFiber; // prevSibling 是一个指针，指向当前的 newFiber
    index++;
  }
}

// MinReact 实例
const MinReact: MinReactInstance = {
  createElement,
  render,
  useState,
};

// 启动工作循环
requestIdleCallback(workLoop);

export default MinReact;
export { useState };
