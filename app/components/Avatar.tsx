const PALETTE = ['#00aa13', '#d21f3c', '#3d7ef5', '#ff9a2e', '#8b5cf6', '#0d9488']

function colorForName(name: string): string {
  let hash = 0
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0
  return PALETTE[hash % PALETTE.length]
}

function initialsFor(name: string): string {
  const parts = name.trim().split(/\s+/)
  const first = parts[0]?.[0] ?? ''
  const second = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + second).toUpperCase()
}

export default function Avatar({ name }: { name: string }) {
  return (
    <span className="avatar" style={{ background: colorForName(name) }}>
      {initialsFor(name)}
    </span>
  )
}
