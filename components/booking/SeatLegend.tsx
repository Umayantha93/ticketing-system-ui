export default function SeatLegend() {
  const items = [
    { color: 'bg-accent/10 border-accent', label: 'Available' },
    { color: 'bg-sky-400 border-sky-500', label: 'Selected (Male)' },
    { color: 'bg-pink-400 border-pink-500', label: 'Selected (Female)' },
    { color: 'bg-sky-100 border-sky-300', label: 'Booked Male' },
    { color: 'bg-pink-100 border-pink-300', label: 'Booked Female' },
  ];

  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {items.map(({ color, label }) => (
        <div key={label} className="flex items-center gap-2">
          <div className={`w-5 h-5 rounded-md border-2 ${color}`} />
          <span className="text-xs text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}
