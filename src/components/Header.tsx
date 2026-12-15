
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  ArrowRight,
  Menu,
  X,
  Globe2,
  ChevronDown,
  Search,
  Check,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

const navigation = [
  { label: 'home', path: '/' },
  { label: 'about', path: '/about' },
  { label: 'projects', path: '/projects' },
  { label: 'wings', path: '/wings' },
  { label: 'events', path: '/events' },
    { label: 'gallery', path: '/gallery' },
  { label: 'contact', path: '/contact' },
]

const languages = [
  { code: 'en', name: 'English' },
  { code: 'as', name: 'অসমীয়া' },
  { code: 'bn', name: 'বাংলা' },
  { code: 'brx', name: 'बर’' },
  { code: 'doi', name: 'डोगरी' },
  { code: 'gu', name: 'ગુજરાતી' },
  { code: 'hi', name: 'हिन्दी' },
  { code: 'kn', name: 'ಕನ್ನಡ' },
  { code: 'ks', name: 'کٲشُر' },
  { code: 'kok', name: 'कोंकणी' },
  { code: 'mai', name: 'मैथिली' },
  { code: 'ml', name: 'മലയാളം' },
  { code: 'mni', name: 'ꯃꯤꯇꯩꯂꯣꯟ' },
  { code: 'mr', name: 'मराठी' },
  { code: 'ne', name: 'नेपाली' },
  { code: 'or', name: 'ଓଡ଼ିଆ' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ' },
  { code: 'sa', name: 'संस्कृतम्' },
  { code: 'sat', name: 'ᱥᱟᱱᱛᱟᱲᱤ' },
  { code: 'sd', name: 'سنڌي' },
  { code: 'ta', name: 'தமிழ்' },
  { code: 'te', name: 'తెలుగు' },
  { code: 'ur', name: 'اردو' },
]

function LanguageSelector({ mobile = false }: { mobile?: boolean }) {
  const { t, i18n } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [search, setSearch] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  const currentLanguage =
    i18n.resolvedLanguage || i18n.language || 'en'

  const selectedLanguage =
    languages.find((language) => language.code === currentLanguage) ||
    languages[0]

  const filteredLanguages = languages.filter((language) =>
    `${language.name} ${language.code}`
      .toLowerCase()
      .includes(search.toLowerCase().trim()),
  )

  useEffect(() => {
    if (!isOpen) return

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
        setSearch('')
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
        setSearch('')
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [isOpen])

  useEffect(() => {
    if (isOpen) {
      searchRef.current?.focus()
    }
  }, [isOpen])

  const selectLanguage = (code: string) => {
    void i18n.changeLanguage(code)
    setIsOpen(false)
    setSearch('')
  }

  return (
    <div
      ref={dropdownRef}
      className={`relative ${mobile ? 'w-full' : 'shrink-0'}`}
    >
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={t('languageLabel')}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        className={`group flex items-center justify-between gap-3 border border-[#173B3A]/10 bg-white text-[#173B3A] transition-all duration-200 hover:border-[#008F8C]/40 hover:bg-[#008F8C]/[0.04] ${
          mobile
            ? 'w-full rounded-xl px-4 py-3'
            : 'rounded-full px-3.5 py-2.5'
        } ${isOpen ? 'border-[#008F8C]/50 shadow-sm' : ''}`}
      >
        <span className="flex items-center gap-2.5">
          <Globe2
            size={17}
            className="shrink-0 text-[#008F8C]"
          />

          <span className="text-sm font-semibold">
            {selectedLanguage.name}
          </span>
        </span>

        <ChevronDown
          size={15}
          className={`text-[#596563] transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={t('chooseLanguage')}
          className={`z-[200] overflow-hidden rounded-2xl border border-[#173B3A]/10 bg-white shadow-[0_16px_50px_rgba(23,59,58,0.16)] ${
            mobile
              ? 'relative mt-2 w-full'
              : 'absolute right-0 top-full mt-3 w-[280px]'
          }`}
        >
          <div className="border-b border-[#173B3A]/[0.08] p-3">
            <p className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[1.5px] text-[#82908D]">
              	{t('chooseLanguage')}
            </p>

            <div className="flex items-center gap-2 rounded-xl border border-[#173B3A]/10 bg-[#F7F8F5] px-3 py-2.5 focus-within:border-[#008F8C]/50">
              <Search size={15} className="shrink-0 text-[#82908D]" />

              <input
                ref={searchRef}
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t('searchLanguages')}
                aria-label="Search languages"
                className="w-full bg-transparent text-sm text-[#173B3A] outline-none placeholder:text-[#9AA5A2]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="text-[#82908D] transition hover:text-[#008F8C]"
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[280px] overflow-y-auto p-2">
            {filteredLanguages.length > 0 ? (
              filteredLanguages.map((language) => {
                const isSelected =
                  language.code === currentLanguage

                return (
                  <button
                    key={language.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => selectLanguage(language.code)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[#008F8C]/[0.09] text-[#008F8C]'
                        : 'text-[#596563] hover:bg-[#F2F6F4] hover:text-[#173B3A]'
                    }`}
                  >
                    <span className="text-sm font-medium">
                      {language.name}
                    </span>

                    {isSelected && (
                      <Check
                        size={16}
                        className="shrink-0 text-[#008F8C]"
                      />
                    )}
                  </button>
                )
              })
            ) : (
              <p className="px-3 py-7 text-center text-sm text-[#82908D]">
                {t('noLanguagesFound')}
              </p>
            )}
          </div>

          <div className="border-t border-[#173B3A]/[0.08] bg-[#F7F8F5] px-4 py-2.5">
            <p className="text-center text-[10px] font-medium tracking-wide text-[#82908D]">
              22 INDIAN LANGUAGES + ENGLISH
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

function Header() {
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { t, i18n } = useTranslation()

  const isActive = (path: string) => location.pathname === path
  const currentLanguage = i18n.resolvedLanguage || i18n.language

  return (
    <header className="fixed inset-x-0 top-0 z-[100] border-b border-[#173B3A]/10 bg-[#F7F8F5]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3.5">
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-3"
          onClick={() => setMobileMenuOpen(false)}
        >
          <img
            src="/images/iyc-logo.webp"
            alt="IYC Logo"
            className="h-12 w-12 object-contain transition duration-300 group-hover:scale-105"
          />

          <div>
            <p className="whitespace-nowrap font-semibold tracking-tight text-[#173B3A]">
              Ignite Youth Community
            </p>
            <p className="mt-0.5 whitespace-nowrap text-[9px] font-bold tracking-[2px] text-[#008F8C]">
              LEARN • LEAD • INNOVATE • SERVE
            </p>
          </div>
        </Link>

        <nav className="ml-8 hidden items-center gap-3 text-xs font-semibold lg:flex xl:ml-12 xl:gap-4 xl:text-[13px]">
          {navigation.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`relative whitespace-nowrap transition ${
                isActive(item.path)
                  ? 'text-[#008F8C]'
                  : 'text-[#596563] hover:text-[#008F8C]'
              }`}
            >
              {t(item.label)}

              {isActive(item.path) && (
                <span className="absolute -bottom-2 left-0 h-[2px] w-full rounded-full bg-[#008F8C]" />
              )}
            </Link>
          ))}

          <LanguageSelector />

          <Link
            to="/membership"
            className="group inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-[#008F8C] px-5 py-3 text-white shadow-md shadow-[#008F8C]/15 transition duration-300 hover:-translate-y-0.5 hover:bg-[#173B3A]"
          >
            {t('join')}
            <ArrowRight
              size={15}
              className="transition group-hover:translate-x-1"
            />
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#173B3A]/10 text-[#173B3A] transition hover:border-[#008F8C]/40 hover:text-[#008F8C] md:hidden"
          aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileMenuOpen && (
        <nav key={currentLanguage} className="border-t border-[#173B3A]/10 bg-[#F7F8F5] px-6 py-5 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-4">
            {navigation.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm font-semibold ${
                  isActive(item.path)
                    ? 'text-[#008F8C]'
                    : 'text-[#596563]'
                }`}
              >
                {t(item.label)}
              </Link>
            ))}

            <div className="py-2">
              <LanguageSelector mobile />
            </div>

            <Link
              to="/membership"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex w-fit items-center gap-2 rounded-full bg-[#008F8C] px-6 py-3 text-sm font-semibold text-white"
            >
              {t('join')}
              <ArrowRight size={15} />
            </Link>
          </div>
        </nav>
      )}
    </header>
  )
}

export default Header


