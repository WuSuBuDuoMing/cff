import { useState, useRef, useEffect, useCallback } from 'react'

/**
 * useDebounce - 防抖 Hook
 * @param {any} value - 要防抖的值
 * @param {number} delay - 延迟毫秒数
 * @returns {any} 防抖后的值
 */
export function useDebounce(value, delay = 200) {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])

  return debouncedValue
}
