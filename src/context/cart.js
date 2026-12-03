import { createContext, useContext } from 'react'

export const CartContext = createContext(null)
export const useCart = () => useContext(CartContext)

export const BootContext = createContext(false)
/** True once the loading screen has handed over to the site. */
export const useBooted = () => useContext(BootContext)
