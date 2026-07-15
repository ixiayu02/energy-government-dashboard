export function PagePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <section className="page-placeholder" aria-labelledby="placeholder-title">
      <div>
        <span className="page-placeholder__line" />
        <h1 id="placeholder-title">{title}</h1>
        <p>{description}</p>
      </div>
      <div className="page-placeholder__grid" aria-hidden="true">
        {Array.from({ length: 4 }, (_, index) => <span key={index} />)}
      </div>
    </section>
  )
}
