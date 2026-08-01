export default function SeatLegend() {
  const items = [
    { color: 'bg-accent/10 border-accent', label: 'Available' },
    { color: 'bg-primary border-primary', label: 'Selected' },
    { color: 'bg-slate-100 border-slate-300', label: 'Booked / Reserved' },
    { color: 'bg-amber-50 border-amber-300', label: '70% Limit' },
  ];

  return (
    <div className="flex flex-wrap gap-4 justify-center">
      {items.map(({ color, label }) => (
        <div key={label} className="flex items-center gap-2">
          <div className={`w-5 h-5 rounded-md border-2 ${color}`} />
          <span className="text-xs text-muted">{label}</span>
        </div>
      ))}
    </div>
  );
}
