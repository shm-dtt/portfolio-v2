export default function Divider({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`hatch screen-line-y h-6 ${className}`} />;
}
