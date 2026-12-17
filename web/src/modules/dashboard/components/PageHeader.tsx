// src/modules/dashboard/components/PageHeader.tsx
import Link from "next/link";

export type Crumb = { label: string; href: string };

export function PageHeader({
  title,
  description,
  crumbs = [],
}: {
  title: string;
  description?: string;
  crumbs?: Crumb[];
}) {
  return (
    <header className="mb-6">
      {crumbs.length > 0 && (
        <nav aria-label="Breadcrumb">
          <ol className="mb-2 flex flex-wrap items-center gap-1.5 text-sm text-muted">
            {crumbs.map((crumb, i) => (
              <li key={crumb.href} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden>/</span>}
                <Link
                  href={crumb.href}
                  className="rounded outline-none hover:text-ink focus-visible:ring-2 focus-visible:ring-teal"
                >
                  {crumb.label}
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      )}
      <h1 className="text-balance text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">{title}</h1>
      {description && (
        <p className="mt-2 max-w-prose text-sm leading-6 text-muted">{description}</p>
      )}
    </header>
  );
}
