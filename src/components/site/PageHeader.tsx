export function PageHeader({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="bg-honey">
      <div className="mx-auto max-w-6xl px-4 py-14">
        <h1 className="text-4xl sm:text-6xl">{title}</h1>
        {lead && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-propolis/85">{lead}</p>}
      </div>
    </header>
  );
}
