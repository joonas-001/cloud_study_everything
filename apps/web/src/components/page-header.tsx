import Link from "next/link";
import type { ReactNode } from "react";

type ContextItem = {
  label: string;
  value: string;
  tone?: "neutral" | "warning" | "positive";
};

export function PageHeader({
  parent,
  title,
  description,
  context = [],
  actions,
}: Readonly<{
  parent?: { label: string; href: string };
  title: string;
  description?: string;
  context?: readonly ContextItem[];
  actions?: ReactNode;
}>) {
  if (!parent && !description && !actions && !context.length) {
    return <h1 className="visually-hidden">{title}</h1>;
  }
  return (
    <header className="page-header">
      <div className="page-header__copy">
        {parent && (
          <Link className="page-parent" href={parent.href}>
            <span aria-hidden="true">←</span> {parent.label}
          </Link>
        )}
        <h1 className="visually-hidden">{title}</h1>
        {description && <p className="page-header__description">{description}</p>}
        {actions ? <div className="page-header__actions">{actions}</div> : null}
      </div>
      {context.length ? (
        <dl className="page-context" aria-label="页面上下文">
          {context.map((item) => (
            <div className={`page-context__item page-context__item--${item.tone ?? "neutral"}`} key={item.label}>
              <dt>{item.label}</dt>
              <dd>{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </header>
  );
}
