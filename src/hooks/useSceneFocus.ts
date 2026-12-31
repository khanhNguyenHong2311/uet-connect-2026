import { useEffect } from 'react'

export function useSceneFocus(selector: string, step?: number) {
  useEffect(() => {
    document.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true })
  }, [selector, step])
}
