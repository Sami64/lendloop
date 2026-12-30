const HOW_IT_WORKS = [
  {
    title: 'Browse what is free',
    body: 'The public board lists available tools by name and category so neighbors can see what is on the shelf today.',
    span: 'md:col-span-2',
  },
  {
    title: 'List a tool you own',
    body: 'Sign in to add a drill, ladder, or saw with a short description and condition.',
    span: 'md:col-span-1',
  },
  {
    title: 'Request a date window',
    body: 'Ask for the days you need. The lender approves or declines, and overlapping approved loans stay blocked.',
    span: 'md:col-span-1',
  },
  {
    title: 'Return it when the job is done',
    body: 'When the work is finished, the lender marks the loan returned and the tool goes back on the board.',
    span: 'md:col-span-2',
  },
] as const;

export function PublicHowItWorks() {
  return (
    <section data-reveal className="py-24 md:py-32">
      <div className="max-w-3xl">
        <h2 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
          A simple loop for shared tools
        </h2>
        <p className="mt-4 text-base text-[var(--muted)]">
          LendLoop is a neighborhood board. People list tools they already own, neighbors borrow
          them for a few days, and the same tools come back.
        </p>
      </div>
      <ul className="mt-10 grid grid-flow-dense gap-4 md:grid-cols-3">
        {HOW_IT_WORKS.map((item) => (
          <li
            key={item.title}
            className={`rounded-[1.6rem] border border-[var(--line)] bg-[var(--card)] p-6 transition-transform duration-500 ease-out hover:-translate-y-1 ${item.span}`}
          >
            <h3 className="font-display text-xl font-semibold tracking-tight">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{item.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
