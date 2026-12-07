interface Blob {
  className: string
  gradient: string
  size: number
  duration: number
  delay: number
  anim?: 'drift' | 'glow-drift'
}

const presets: Record<'hero' | 'section' | 'dense' | 'vivid', Blob[]> = {
  hero: [
    { className: '-left-32 -top-24', gradient: 'radial-gradient(circle, rgba(157,178,230,0.55), transparent 70%)', size: 560, duration: 16, delay: -2 },
    { className: 'right-[-10%] top-10', gradient: 'radial-gradient(circle, rgba(232,214,150,0.4), transparent 70%)', size: 460, duration: 20, delay: -6 },
    { className: 'left-1/3 bottom-[-20%]', gradient: 'radial-gradient(circle, rgba(198,211,241,0.5), transparent 70%)', size: 620, duration: 24, delay: -10 },
  ],
  section: [
    { className: '-left-20 top-0', gradient: 'radial-gradient(circle, rgba(157,178,230,0.3), transparent 70%)', size: 420, duration: 18, delay: -3 },
    { className: 'right-[-8%] bottom-[-10%]', gradient: 'radial-gradient(circle, rgba(232,214,150,0.22), transparent 70%)', size: 380, duration: 22, delay: -8 },
  ],
  dense: [
    { className: '-left-24 top-1/4', gradient: 'radial-gradient(circle, rgba(157,178,230,0.4), transparent 70%)', size: 480, duration: 15, delay: -1 },
    { className: 'right-0 top-0', gradient: 'radial-gradient(circle, rgba(232,214,150,0.3), transparent 70%)', size: 360, duration: 19, delay: -5 },
    { className: 'left-1/2 bottom-0', gradient: 'radial-gradient(circle, rgba(198,211,241,0.35), transparent 70%)', size: 500, duration: 21, delay: -9 },
  ],
  // Dominant, atmosphere-scale blobs — meant to read as one big soft glow,
  // not a scattering of small circles. Sized/positioned to still be visibly
  // large even after being clipped by a short section.
  vivid: [
    { className: '-right-[10%] -top-[20%]', gradient: 'radial-gradient(circle, rgba(232,206,130,0.5), transparent 68%)', size: 900, duration: 22, delay: -3, anim: 'glow-drift' },
    { className: '-left-[15%] top-[10%]', gradient: 'radial-gradient(circle, rgba(157,178,230,0.55), transparent 68%)', size: 760, duration: 26, delay: -12, anim: 'glow-drift' },
    { className: 'left-[30%] bottom-[-35%]', gradient: 'radial-gradient(circle, rgba(157,178,230,0.5), transparent 70%)', size: 640, duration: 19, delay: -7, anim: 'glow-drift' },
    { className: 'right-[5%] bottom-[-20%]', gradient: 'radial-gradient(circle, rgba(234,197,136,0.45), transparent 70%)', size: 480, duration: 17, delay: -5, anim: 'glow-drift' },
  ],
}

export default function GradientBlobs({ variant = 'section' }: { variant?: keyof typeof presets }) {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10">
      {presets[variant].map((blob, i) => (
        <div
          key={i}
          className={`${blob.anim === 'glow-drift' ? 'animate-glow-drift' : 'animate-drift'} absolute rounded-full blur-3xl ${blob.className}`}
          style={{
            width: blob.size,
            height: blob.size,
            background: blob.gradient,
            animationDuration: `${blob.duration}s`,
            animationDelay: `${blob.delay}s`,
          }}
        />
      ))}
    </div>
  )
}
