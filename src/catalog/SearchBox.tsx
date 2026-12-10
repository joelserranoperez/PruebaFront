import { useId } from 'react'
import styles from './SearchBox.module.css'

type SearchBoxProps = {
  value: string
  onChange: (value: string) => void
}

export default function SearchBox({ value, onChange }: SearchBoxProps) {
  const id = useId()

  return (
    <div className={styles.box}>
      <label htmlFor={id} className={styles.label}>
        Buscar por marca o modelo
      </label>
      <input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        className={styles.input}
      />
    </div>
  )
}
