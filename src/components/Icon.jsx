export default function Icon({ name, className = '' }) {
  return (
    <svg className={`icn ${className}`} aria-hidden="true">
      <use href={`#i-${name}`} />
    </svg>
  )
}
