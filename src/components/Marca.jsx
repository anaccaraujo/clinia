import { Link } from 'react-router-dom'

// Logotipo da ClinIA: cruz de saúde + nome, com "IA" em destaque.
export default function Marca({ clara = false }) {
  return (
    <Link to="/" className={clara ? 'marca marca--clara' : 'marca'}>
      <svg viewBox="0 0 32 32" width="30" height="30" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill={clara ? '#ffffff' : '#0B2A3C'} />
        <path
          d="M16 8v16M8 16h16"
          stroke="#FF6B5E"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </svg>
      <span>
        Clin<b>IA</b>
      </span>
    </Link>
  )
}
