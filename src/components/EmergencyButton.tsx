export default function EmergencyButton({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="btn">
      {label}
    </a>
  );
}
