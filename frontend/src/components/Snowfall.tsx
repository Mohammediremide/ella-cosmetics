const flakes = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 37) % 100}%`,
  delay: `-${(index * 3) % 18}s`,
  duration: `${10 + (index * 7) % 11}s`,
  size: `${10 + (index * 5) % 10}px`,
  opacity: 0.35 + ((index * 13) % 55) / 100,
}))

export default function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="snowfall-flake"
          style={{
            left: flake.left,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            fontSize: flake.size,
            opacity: flake.opacity,
          }}
        >❄</span>
      ))}
    </div>
  )
}
