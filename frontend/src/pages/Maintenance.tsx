export default function Maintenance() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-ivory px-4 text-center">
      <section className="w-full max-w-xl rounded-brand border border-taupe/20 bg-surface px-6 py-12 shadow-soft sm:px-10">
        <div
          aria-hidden="true"
          className="mx-auto mb-6 h-14 w-14 rounded-full border-2 border-burgundy/30"
          style={{ boxShadow: 'inset 0 0 0 7px rgb(var(--c-blush))' }}
        />
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.24em] text-burgundy">
          Ella Cosmetics
        </p>
        <h1 className="text-4xl text-ink sm:text-5xl">Website unavailable</h1>
        <p className="mx-auto mt-5 max-w-md text-base leading-7 text-muted">
          We are currently updating the website. It is temporarily unavailable for users.
          Please check back soon.
        </p>
      </section>
    </main>
  )
}
