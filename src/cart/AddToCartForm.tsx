import { startTransition, useActionState, useId, useState } from 'react'
import type { ProductDetail, ProductOption } from '../catalog/types'
import styles from './AddToCartForm.module.css'
import { addToCart, type CartItem } from './cartApi'
import { setCartCount } from './cartStore'

type Result = 'idle' | 'added' | 'failed'

// With a single option there is nothing to choose, so it comes already picked.
const onlyOption = (options: ProductOption[]) => (options.length === 1 ? options[0].code : null)

export default function AddToCartForm({ product }: { product: ProductDetail }) {
  const reasonId = useId()
  const [storage, setStorage] = useState(() => onlyOption(product.storages))
  const [color, setColor] = useState(() => onlyOption(product.colors))
  const [result, add, pending] = useActionState(async (_previous: Result, item: CartItem): Promise<Result> => {
    try {
      setCartCount(await addToCart(item))
      return 'added'
    } catch {
      return 'failed'
    }
  }, 'idle')

  const item = storage !== null && color !== null ? { id: product.id, storageCode: storage, colorCode: color } : null
  const reason =
    product.price === null
      ? 'Este producto no tiene precio y no se puede comprar.'
      : item === null
        ? 'Elige almacenamiento y color.'
        : null

  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault()
        if (item && product.price !== null && !pending) startTransition(() => add(item))
      }}
    >
      <OptionGroup legend="Almacenamiento" name="storage" options={product.storages} value={storage} onChange={setStorage} />
      <OptionGroup legend="Color" name="color" options={product.colors} value={color} onChange={setColor} />
      {/* aria-disabled instead of disabled keeps the button focusable, so its reason is read out. */}
      <button
        type="submit"
        className={styles.button}
        aria-disabled={reason !== null || pending}
        aria-describedby={reason ? reasonId : undefined}
      >
        {pending ? 'Añadiendo…' : 'Añadir a la cesta'}
      </button>
      {reason && (
        <p id={reasonId} className={styles.reason}>
          {reason}
        </p>
      )}
      <p role="status" className={styles.message}>
        {result === 'added' && !pending ? 'Añadido a la cesta.' : ''}
      </p>
      {result === 'failed' && !pending && (
        <p role="alert" className={styles.error}>
          No se ha podido añadir. Inténtalo de nuevo.
        </p>
      )}
    </form>
  )
}

type OptionGroupProps = {
  legend: string
  name: string
  options: ProductOption[]
  value: number | null
  onChange: (code: number) => void
}

function OptionGroup({ legend, name, options, value, onChange }: OptionGroupProps) {
  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.options}>
        {options.map((option) => (
          <label key={option.code} className={styles.option}>
            <input
              type="radio"
              name={name}
              value={option.code}
              checked={value === option.code}
              onChange={() => onChange(option.code)}
            />
            {option.name}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
