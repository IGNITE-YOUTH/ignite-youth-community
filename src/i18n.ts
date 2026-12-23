import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import en from './locales/en/translation'
import as from './locales/as/translation'
import bn from './locales/bn/translation'
import brx from './locales/brx/translation'
import doi from './locales/doi/translation'
import gu from './locales/gu/translation'
import hi from './locales/hi/translation'
import kn from './locales/kn/translation'
import ks from './locales/ks/translation'
import kok from './locales/kok/translation'
import mai from './locales/mai/translation'
import ml from './locales/ml/translation'
import mni from './locales/mni/translation'
import mr from './locales/mr/translation'
import ne from './locales/ne/translation'
import or from './locales/or/translation'
import pa from './locales/pa/translation'
import sa from './locales/sa/translation'
import sat from './locales/sat/translation'
import sd from './locales/sd/translation'
import ta from './locales/ta/translation'
import te from './locales/te/translation'
import ur from './locales/ur/translation'

const resources = {
  en: { translation: en },
  as: { translation: as },
  bn: { translation: bn },
  brx: { translation: brx },
  doi: { translation: doi },
  gu: { translation: gu },
  hi: { translation: hi },
  kn: { translation: kn },
  ks: { translation: ks },
  kok: { translation: kok },
  mai: { translation: mai },
  ml: { translation: ml },
  mni: { translation: mni },
  mr: { translation: mr },
  ne: { translation: ne },
  or: { translation: or },
  pa: { translation: pa },
  sa: { translation: sa },
  sat: { translation: sat },
  sd: { translation: sd },
  ta: { translation: ta },
  te: { translation: te },
  ur: { translation: ur },
}

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    supportedLngs: Object.keys(resources),
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  })

export default i18n
