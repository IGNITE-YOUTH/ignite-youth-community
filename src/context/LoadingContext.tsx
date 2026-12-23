
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'

type LoadingContextType = {
  setDataLoading: (loading: boolean) => void
  setNavigationLoading: (loading: boolean) => void
}

const LoadingContext = createContext<LoadingContextType | null>(null)

export function LoadingProvider({ children }: { children: React.ReactNode }) {
  const [dataLoading, setDataLoading] = useState(false)
  const [navigationLoading, setNavigationLoading] = useState(
  import.meta.env.VITE_ADMIN_APP !== 'true',
)
  const [visible, setVisible] = useState(true)

  const loading = dataLoading || navigationLoading

  const updateDataLoading = useCallback((value: boolean) => {
    setDataLoading(value)
  }, [])

  const updateNavigationLoading = useCallback((value: boolean) => {
    setNavigationLoading(value)
  }, [])

  useEffect(() => {
    if (loading) {
      setVisible(true)
      document.body.style.overflow = 'hidden'
    } else {
      const timer = window.setTimeout(() => {
        setVisible(false)
      }, 700)

      return () => window.clearTimeout(timer)
    }

    return () => {
      document.body.style.overflow = ''
    }
  }, [loading])

  useEffect(() => {
    document.body.style.overflow = loading ? 'hidden' : ''

    return () => {
      document.body.style.overflow = ''
    }
  }, [loading])

  return (
    <LoadingContext.Provider
      value={{
        setDataLoading: updateDataLoading,
        setNavigationLoading: updateNavigationLoading,
      }}
    >
      {children}

      {visible && (
        <div
          className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#F7F8F5] transition-opacity duration-700 ease-in-out ${
            loading
              ? 'opacity-100'
              : 'pointer-events-none opacity-0'
          }`}
        >
          <style>{`
            @keyframes logoReveal {
              0% { opacity: 0; transform: scale(0.65) rotate(-8deg); }
              70% { opacity: 1; transform: scale(1.08) rotate(2deg); }
              100% { opacity: 1; transform: scale(1) rotate(0); }
            }

            @keyframes textReveal {
              from { opacity: 0; transform: translateY(22px); }
              to { opacity: 1; transform: translateY(0); }
            }

            @keyframes loaderBar {
              0% { transform: translateX(-100%); }
              100% { transform: translateX(250%); }
            }

            .logo-reveal {
              animation: logoReveal 1s cubic-bezier(.2,.8,.2,1) both;
            }

            .brand-reveal {
              animation: textReveal .8s ease-out .35s both;
            }

            .tagline-reveal {
              animation: textReveal .8s ease-out .65s both;
            }

            .bar-reveal {
              animation: textReveal .7s ease-out .9s both;
            }

            .loader-bar {
              animation: loaderBar 1.2s ease-in-out infinite;
            }
          `}</style>

          <img
            src="/images/iyc-logo.webp"
            alt="Ignite Youth Community"
            className="logo-reveal h-28 w-28 object-contain"
          />

          <p className="brand-reveal mt-7 text-xs font-bold uppercase tracking-[4px] text-[#008F8C]">
            Ignite Youth Community
          </p>

          <p className="tagline-reveal mt-3 text-sm text-[#596563]">
            Igniting Potential. Inspiring Change.
          </p>

          <div className="bar-reveal mt-10 h-[3px] w-40 overflow-hidden rounded-full bg-[#DCE9E5]">
            <div className="loader-bar h-full w-1/2 rounded-full bg-gradient-to-r from-[#008F8C] to-[#F0A000]" />
          </div>

          <p className="tagline-reveal mt-5 text-[10px] font-semibold uppercase tracking-[3px] text-[#89938F]">
            Loading Experience
          </p>
        </div>
      )}
    </LoadingContext.Provider>
  )
}

export function useGlobalLoading() {
  const context = useContext(LoadingContext)

  if (!context) {
    throw new Error('useGlobalLoading must be used within LoadingProvider')
  }

  return context
}
