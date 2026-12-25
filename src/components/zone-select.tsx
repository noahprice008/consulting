import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

/** Loaded on demand by the time picker, so the page itself opens faster. */
export default function ZoneSelect({ value, zones, onChange }: { value: string; zones: readonly (readonly [zone: string, city: string])[]; onChange: (zone: string) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Time zone" className="h-11 w-auto gap-2 border-0 px-0 font-semibold text-primary shadow-none"><SelectValue /></SelectTrigger>
      <SelectContent className="max-h-72">
        {zones.map(([zone, city]) => <SelectItem key={zone} value={zone}>{city}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
