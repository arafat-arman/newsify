// Loading placeholders. Each one mirrors the layout of the page it stands in for, so content doesn't jump when it arrives.

function Bone({ className = "" }: { className?: string }) {
  return <div className={`rounded bg-stone-200 ${className}`} />;
}

function Skeleton({ label = "Loading…", className = "", children }: { label?: string; className?: string; children: React.ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      <div aria-hidden className={`animate-pulse motion-reduce:animate-none ${className}`}>{children}</div>
    </div>
  );
}

const times = (n: number) => Array.from({ length: n }, (_, i) => i);

/* ---------- public site ---------- */

function RowBones() {
  return (
    <div className="flex gap-3">
      <div className="flex-1 space-y-2 pt-1">
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-2/3" />
        <Bone className="h-3 w-24" />
      </div>
      <Bone className="h-16 w-24 shrink-0" />
    </div>
  );
}

export function CategorySkeleton() {
  return (
    <Skeleton>
      <div className="mb-4 border-b-2 border-stone-200 pb-2">
        <Bone className="h-8 w-44" />
      </div>
      <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {times(8).map((i) => (
          <div key={i}>
            <Bone className="aspect-video w-full" />
            <Bone className="mt-3 h-5 w-full" />
            <Bone className="mt-2 h-5 w-3/4" />
            <Bone className="mt-3 h-3.5 w-full" />
            <Bone className="mt-2 h-3 w-20" />
          </div>
        ))}
      </div>
    </Skeleton>
  );
}

export function ArticleSkeleton() {
  return (
    <Skeleton className="grid gap-10 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <Bone className="h-4 w-24" />
        <Bone className="mt-4 h-9 w-full md:h-11" />
        <Bone className="mt-3 h-9 w-2/3 md:h-11" />
        <Bone className="mt-6 h-5 w-full" />
        <Bone className="mt-2 h-5 w-4/5" />
        <div className="mt-5 space-y-2 border-y border-stone-200 py-3">
          <Bone className="h-4 w-40" />
          <Bone className="h-4 w-56" />
        </div>
        <Bone className="mt-6 aspect-video w-full" />
        <div className="mt-8 space-y-4">
          {["w-full", "w-11/12", "w-full", "w-4/5", "w-full", "w-2/3"].map((w, i) => (
            <Bone key={i} className={`h-4 ${w}`} />
          ))}
        </div>
      </div>
      <div className="lg:col-span-4">
        <div className="mb-4 border-b-2 border-stone-200 pb-2">
          <Bone className="h-6 w-40" />
        </div>
        <div className="space-y-5">{times(4).map((i) => <RowBones key={i} />)}</div>
      </div>
    </Skeleton>
  );
}

export function SearchSkeleton() {
  return (
    <Skeleton label="Searching…">
      <div className="mb-8 flex max-w-xl gap-2">
        <Bone className="h-9.5 flex-1" />
        <Bone className="h-9.5 w-20" />
      </div>
      <div className="mb-4 border-b-2 border-stone-200 pb-2">
        <Bone className="h-6 w-56" />
      </div>
      <div className="max-w-3xl space-y-6">{times(6).map((i) => <RowBones key={i} />)}</div>
    </Skeleton>
  );
}

/* ---------- admin ---------- */

export function PostsTableSkeleton() {
  return (
    <Skeleton className="space-y-6">
      <div className="flex items-center justify-between">
        <Bone className="h-8 w-32" />
        <Bone className="h-9 w-28" />
      </div>
      <div className="flex flex-wrap gap-2">
        <Bone className="h-9.5 w-full max-w-xs" />
        <Bone className="h-9.5 w-32" />
        <Bone className="h-9.5 w-36" />
        <Bone className="h-9.5 w-16" />
      </div>
      <div className="overflow-hidden rounded border border-stone-200 bg-white">
        <div className="h-8 bg-stone-100" />
        <div className="divide-y divide-stone-200">
          {times(8).map((i) => (
            <div key={i} className="flex items-center gap-8 px-4 py-3">
              <div className="flex-1 space-y-2">
                <Bone className="h-4 w-3/4" />
                <Bone className="h-3 w-16" />
              </div>
              <Bone className="hidden h-4 w-20 sm:block" />
              <Bone className="hidden h-4 w-16 sm:block" />
              <Bone className="hidden h-4 w-32 md:block" />
            </div>
          ))}
        </div>
      </div>
    </Skeleton>
  );
}

// Categories and users share the same shape: heading, hint, list of rows with controls, "add" box.
export function AdminListSkeleton({ rows }: { rows: number }) {
  return (
    <Skeleton className="max-w-4xl space-y-8">
      <Bone className="h-8 w-36" />
      <Bone className="h-4 w-72 max-w-full" />
      <div className="divide-y divide-stone-200 rounded border border-stone-200 bg-white">
        {times(rows).map((i) => (
          <div key={i} className="flex flex-wrap items-center gap-3 p-3">
            <Bone className="h-9.5 w-40" />
            <Bone className="h-9.5 w-40" />
            <Bone className="h-8 w-16" />
            <Bone className="ml-auto h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="space-y-3 rounded border border-stone-200 bg-white p-4">
        <Bone className="h-5 w-28" />
        <div className="flex flex-wrap gap-2">
          <Bone className="h-9.5 w-48" />
          <Bone className="h-9.5 w-48" />
          <Bone className="h-9.5 w-16" />
        </div>
      </div>
    </Skeleton>
  );
}

function EditorBones() {
  return (
    <div className="rounded border border-stone-300 bg-white">
      <div className="flex flex-wrap gap-1 border-b border-stone-200 bg-stone-50 p-1.5">
        {times(10).map((i) => <Bone key={i} className="h-7 w-10" />)}
      </div>
      <div className="min-h-88 space-y-4 p-4">
        <Bone className="h-4 w-full" />
        <Bone className="h-4 w-11/12" />
        <Bone className="h-4 w-3/5" />
      </div>
    </div>
  );
}

// Shown while the rich-text editor starts up in the browser.
export function EditorSkeleton() {
  return <Skeleton label="Loading editor…"><EditorBones /></Skeleton>;
}

export function PostFormSkeleton() {
  return (
    <Skeleton>
      <Bone className="mb-6 h-8 w-32" />
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="space-y-4">
          <div className="border-b border-stone-300 pb-2">
            <Bone className="h-9 w-3/4" />
          </div>
          <Bone className="h-14.5 w-full" />
          <EditorBones />
        </div>
        <div className="space-y-5">
          <div className="space-y-3 rounded border border-stone-200 bg-white p-4">
            {times(3).map((i) => <Bone key={i} className="h-5 w-36" />)}
            <Bone className="h-9 w-full" />
          </div>
          <div className="space-y-3 rounded border border-stone-200 bg-white p-4">
            {times(3).map((i) => (
              <div key={i} className="space-y-1">
                <Bone className="h-5 w-20" />
                <Bone className="h-9.5 w-full" />
              </div>
            ))}
          </div>
          <div className="space-y-2 rounded border border-stone-200 bg-white p-4">
            <Bone className="h-5 w-24" />
            <Bone className="aspect-video w-full" />
            <Bone className="h-9.5 w-full" />
          </div>
        </div>
      </div>
    </Skeleton>
  );
}
