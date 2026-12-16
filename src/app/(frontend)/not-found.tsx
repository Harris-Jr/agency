import { ButtonLink, Heading, Section } from '@/components/ui'
import { getSettings } from '@/lib/data'

export default async function NotFound() {
  const s = await getSettings()
  return (
    <Section theme="dark" className="page-header not-found">
      <Heading
        as="h1"
        size="xl"
        title={s.notFoundTitle}
        accent={s.notFoundAccent}
        intro={s.notFoundText}
      />
      <div className="actions" data-reveal>
        <ButtonLink href="/" variant="light">
          {s.notFoundButton}
        </ButtonLink>
      </div>
    </Section>
  )
}
