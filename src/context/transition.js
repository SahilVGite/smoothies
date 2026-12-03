import { createContext, useContext } from 'react'

export const TransitionContext = createContext(() => {})
/** Navigate with the liquid page transition: const go = useGo(); go('/menu') */
export const useGo = () => useContext(TransitionContext)
