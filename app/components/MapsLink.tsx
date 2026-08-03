export default function MapsLink({ destinasi }: { destinasi: string }) {
  const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destinasi)}`
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className="maps-link">
      Buka di Maps ↗
    </a>
  )
}
