"use client";

import { Children, Fragment, isValidElement, useId, useState, type ReactNode } from "react";
import { PillBar } from "./pill-bar";

type Choice = {
  label: ReactNode;
  children: ReactNode;
  open?: boolean;
  className?: string;
  onCollapse?: () => void;
};

export function SectionChoice(props: Choice) {
  return <Panels choices={[{ ...props, id: "single" }]} />;
}

function collect(children: ReactNode, prefix = ""): (Choice & { id: string })[] {
  return Children.toArray(children).flatMap(child => {
    if (!isValidElement<Choice>(child)) return [];
    const id = prefix + child.key;
    if (child.type === Fragment) return collect(child.props.children, id + "-");
    return [{ ...child.props, id }];
  });
}

export function SectionGroup({ children, persistent = false, resetKey }: { children: ReactNode; persistent?: boolean; resetKey?: unknown }) {
  const choices = collect(children);
  return choices.length ? <Panels choices={choices} persistent={persistent} resetKey={resetKey} /> : null;
}

function Panels({ choices, persistent = false, resetKey }: { resetKey?: unknown; choices: (Choice & { id: string })[]; persistent?: boolean }) {
  const prefix = useId();
  const initial = choices.find(item => item.open)?.id ?? (persistent ? choices[0].id : null);
  const [selection, setSelection] = useState({ initial, resetKey, active: initial });
  const selected = choices.find(item => item.id === selection.active);
  if (selection.resetKey !== resetKey || selection.initial !== initial || (selection.active && !selected)) {
    setSelection({ initial, resetKey, active: initial });
  }
  const items = choices.map(({ id, label }, index) => ({
    id, title: label, controls: prefix + "-" + index,
  }));
  return <div className="section-group">
    <PillBar label="查看详情" items={items} collapsible={!persistent} selected={selected?.id ?? null}
      onSelect={id => {
        if (persistent && selected?.id === id) return;
        selected?.onCollapse?.();
        setSelection({ initial, resetKey, active: selected?.id === id ? null : id });
      }} />
    {choices.map((item, index) => (
      <div className={item.className} key={item.id} id={items[index].controls}
        hidden={item !== selected}>
        {item.children}
      </div>
    ))}
  </div>;
}
