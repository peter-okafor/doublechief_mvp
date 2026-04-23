interface IonIconProps {
  icon: string;
  className?: string;
  size?: number;
}

export function IonIcon({ icon, className = '', size = 20 }: IonIconProps) {
  const svgContent = icon
    .replace('data:image/svg+xml;utf8,', '')
    .replace('<svg ', `<svg width="${size}" height="${size}" `);

  return (
    <span
      className={`inline-flex ${className}`}
      dangerouslySetInnerHTML={{ __html: svgContent }}
      aria-hidden="true"
    />
  );
}
