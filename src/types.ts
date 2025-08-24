export type ElementType = string | Function;

export interface Props {
  [key: string]: any;
  children?: MinReactElement[];
}

export interface MinReactElement {
  type: ElementType;
  props: Props;
}

export interface TextElement extends MinReactElement {
  type: "TEXT_ELEMENT";
  props: {
    nodeValue: string;
    children: [];
  };
}

export type EffectTag = "PLACEMENT" | "UPDATE" | "DELETION";

export interface Hook {
  state: any;
  queue: ((state: any) => any)[];
}

export interface Fiber {
  type: ElementType;
  props: Props;
  dom: Node | null;
  parent: Fiber | null;
  child: Fiber | null;
  sibling: Fiber | null;
  alternate?: Fiber | null;
  effectTag?: EffectTag;
  hooks?: Hook[];
}

export type SetStateAction<T> = T | ((prevState: T) => T);

export interface MinReactInstance {
  createElement: (
    type: ElementType,
    props: Props | null,
    ...children: (MinReactElement | string)[]
  ) => MinReactElement;
  render: (element: MinReactElement, container: Element) => void;
  useState: <T>(initial: T) => [T, (action: SetStateAction<T>) => void];
}
