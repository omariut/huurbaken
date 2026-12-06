import { Container } from "./container";
import { SectionHeading } from "./section-heading";

export function PageHero({
  eyebrow,
  title,
  intro,
}: {
  eyebrow?: string;
  title: string;
  intro?: string;
}) {
  return (
    <section className="border-b border-stone-200 bg-white py-14 sm:py-20">
      <Container>
        <SectionHeading as="h1" eyebrow={eyebrow} title={title} intro={intro} />
      </Container>
    </section>
  );
}
