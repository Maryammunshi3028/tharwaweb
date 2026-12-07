import Reveal from '../components/Reveal'
import dohaSkyline from '../assets/doha-skyline-ai.jpg'

export default function DohaBand() {
  return (
    <section className="relative isolate h-[46vh] min-h-[340px] overflow-hidden border-t border-brand-900/8">
      <img
        src={dohaSkyline}
        alt="Stylized Doha skyline at night, city lights along the corniche"
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/30" />
      <div className="absolute inset-0 bg-gradient-to-b from-navy-950/60 via-transparent to-transparent" />

      <div className="relative flex h-full items-end">
        <div className="mx-auto w-full max-w-7xl px-6 pb-10 lg:px-10">
          <Reveal>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold-300">
              Headquartered in Doha
            </p>
            <h2 className="mt-3 max-w-lg text-3xl font-semibold leading-tight lg:text-4xl">
              Built where Qatar's ambition is loudest.
            </h2>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
