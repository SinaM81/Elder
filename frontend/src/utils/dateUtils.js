import jalaali from 'jalaali-js'

const normalizeDigits = value =>
  String(value)
    .replace(/[۰-۹]/g, digit => '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))
    .replace(/[٠-٩]/g, digit => '٠١٢٣٤٥٦٧٨٩'.indexOf(digit))

const toPersianDigits = value =>
  String(value).replace(/\d/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)])

export function toJalali(dateValue, timeValue = '') {
  if (!dateValue) return 'تاریخ نامشخص'

  const normalizedDate = normalizeDigits(dateValue).trim()
  const normalizedTime = normalizeDigits(timeValue).trim()

  const match = normalizedDate.match(
    /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/,
  )

  if (!match) {
    console.warn('Invalid date received:', dateValue)
    return 'تاریخ نامعتبر'
  }

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  let jalaliDate

  // تاریخ از قبل شمسی است
  if (
    year >= 1200 &&
    year <= 1600 &&
    jalaali.isValidJalaaliDate(year, month, day)
  ) {
    jalaliDate = {
      jy: year,
      jm: month,
      jd: day,
    }
  } else {
    // تاریخ میلادی Django
    try {
      jalaliDate = jalaali.toJalaali(year, month, day)
    } catch (error) {
      console.warn('Jalaali conversion failed:', dateValue, error)
      return 'تاریخ نامعتبر'
    }
  }

  const formattedDate = [
    jalaliDate.jy,
    String(jalaliDate.jm).padStart(2, '0'),
    String(jalaliDate.jd).padStart(2, '0'),
  ].join('/')

  // ساعت Django ممکن است میکروثانیه داشته باشد.
  const timeMatch = normalizedTime.match(/^(\d{1,2}):(\d{1,2})/)

  if (!timeMatch) {
    return toPersianDigits(formattedDate)
  }

  const formattedTime =
    `${timeMatch[1].padStart(2, '0')}:${timeMatch[2].padStart(2, '0')}`

  return toPersianDigits(`${formattedDate} — ${formattedTime}`)
}