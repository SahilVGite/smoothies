import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CartContext } from './cart'

const STORE = 'smoothies-cart'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export default function CartProvider({ children }) {
  const [items, setItems] = useState(load)
  const [open, setOpen] = useState(false)
  const [toast, setToast] = useState(null)
  const timer = useRef()

  useEffect(() => {
    try {
      localStorage.setItem(STORE, JSON.stringify(items))
    } catch {
      /* private mode: the cart simply does not persist */
    }
  }, [items])

  const notify = useCallback((message) => {
    clearTimeout(timer.current)
    setToast({ message, at: Date.now() })
    timer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const add = useCallback(
    (item) => {
      setItems((list) => {
        const found = list.find((i) => i.key === item.key)
        if (found) return list.map((i) => (i.key === item.key ? { ...i, qty: i.qty + item.qty } : i))
        return [...list, item]
      })
      notify(`${item.name} added to your order`)
    },
    [notify],
  )

  const setQty = useCallback((key, qty) => {
    setItems((list) => (qty < 1 ? list.filter((i) => i.key !== key) : list.map((i) => (i.key === key ? { ...i, qty } : i))))
  }, [])

  const clear = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({
      items,
      add,
      setQty,
      clear,
      open,
      setOpen,
      toast,
      count: items.reduce((n, i) => n + i.qty, 0),
      total: items.reduce((n, i) => n + i.qty * i.unit, 0),
    }),
    [items, add, setQty, clear, open, toast],
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
