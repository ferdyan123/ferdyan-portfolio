// Bintang latar: posisi dihitung tetap supaya server dan browser sama
const rand = (i, salt) => {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453
  return Number((v - Math.floor(v)).toFixed(4))
}

export default function StarField({ count = 90 }) {
  return (
    <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
      {Array.from({ length: count }, (_, i) => {
        const size = rand(i, 3) > 0.93 ? 3 : rand(i, 3) > 0.65 ? 2 : 1
        return (
          <span
            key={i}
            className="twinkle absolute rounded-full bg-white"
            style={{
              left: `${rand(i, 1) * 100}%`,
              top: `${rand(i, 2) * 100}%`,
              width: size,
              height: size,
              animationDelay: `-${rand(i, 4) * 5}s`,
            }}
          />
        )
      })}
    </div>
  )
}
