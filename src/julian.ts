/**
 * Julian Date conversions — the time axis of celestial mechanics.
 *
 * Just as fretkit needs a frequency standard (A4 = 440 Hz) to connect
 * abstract pitch classes to physical vibrations, astrokit needs a time
 * standard to connect orbital elements to actual sky positions.
 *
 * Julian Date is a continuous day count from 4713 BCE January 1, 12:00 UT.
 * J2000.0 epoch = JD 2451545.0 = 2000 January 1, 12:00 TT.
 *
 * Julian centuries (T) from J2000.0 are the standard time unit for
 * astronomical calculations, just as "semitones from C" is the
 * standard pitch unit in fretkit.
 */

/** J2000.0 epoch in Julian Day Number. */
export const J2000 = 2451545.0;

/** Days per Julian century. */
export const DAYS_PER_CENTURY = 36525.0;

/** Days per Julian year. */
export const DAYS_PER_YEAR = 365.25;

/**
 * Gregorian calendar date to Julian Day Number.
 *
 * Algorithm from Meeus, "Astronomical Algorithms" (1991), Chapter 7.
 * Valid for all Gregorian dates (after 1582-10-15).
 */
export function gregorianToJD(
  year: number,
  month: number,
  day: number,
  hour = 0,
  minute = 0,
  second = 0
): number {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const A = Math.floor(y / 100);
  const B = 2 - A + Math.floor(A / 4);
  const dayFraction = (hour + minute / 60 + second / 3600) / 24;

  return (
    Math.floor(365.25 * (y + 4716)) +
    Math.floor(30.6001 * (m + 1)) +
    day + dayFraction + B - 1524.5
  );
}

/**
 * Julian Day Number to Gregorian calendar date.
 *
 * Inverse of gregorianToJD. Returns [year, month, day, hour, minute, second].
 */
export function jdToGregorian(jd: number): [number, number, number, number, number, number] {
  const z = Math.floor(jd + 0.5);
  const f = jd + 0.5 - z;

  let A: number;
  if (z < 2299161) {
    A = z;
  } else {
    const alpha = Math.floor((z - 1867216.25) / 36524.25);
    A = z + 1 + alpha - Math.floor(alpha / 4);
  }

  const B = A + 1524;
  const C = Math.floor((B - 122.1) / 365.25);
  const D = Math.floor(365.25 * C);
  const E = Math.floor((B - D) / 30.6001);

  const day = B - D - Math.floor(30.6001 * E);
  const month = E < 14 ? E - 1 : E - 13;
  const year = month > 2 ? C - 4716 : C - 4715;

  const totalHours = f * 24;
  const hour = Math.floor(totalHours);
  const totalMinutes = (totalHours - hour) * 60;
  const minute = Math.floor(totalMinutes);
  const second = Math.round((totalMinutes - minute) * 60 * 100) / 100;

  return [year, month, day, hour, minute, second];
}

/** Julian centuries from J2000.0. */
export function julianCenturies(jd: number): number {
  return (jd - J2000) / DAYS_PER_CENTURY;
}

/** Days from J2000.0. */
export function daysFromJ2000(jd: number): number {
  return jd - J2000;
}

/** JavaScript Date to Julian Day Number. */
export function dateToJD(date: Date): number {
  return gregorianToJD(
    date.getUTCFullYear(),
    date.getUTCMonth() + 1,
    date.getUTCDate(),
    date.getUTCHours(),
    date.getUTCMinutes(),
    date.getUTCSeconds()
  );
}

/** Julian Day Number to JavaScript Date. */
export function jdToDate(jd: number): Date {
  const [year, month, day, hour, minute, second] = jdToGregorian(jd);
  return new Date(Date.UTC(year, month - 1, day, hour, minute, Math.round(second)));
}

/**
 * Greenwich Mean Sidereal Time (GMST) in degrees.
 *
 * This converts solar time to sidereal time — needed for house calculations.
 * The Earth rotates ~366.25 times per year relative to the stars but only
 * ~365.25 times relative to the Sun. The difference is 1 extra sidereal day.
 *
 * Like how fretkit's frequency formula connects abstract semitones to physical Hz,
 * GMST connects clock time to the star field's orientation.
 */
export function gmst(jd: number): number {
  const T = julianCenturies(jd);
  // IAU 1982 formula (degrees)
  const theta = 280.46061837 +
    360.98564736629 * (jd - J2000) +
    0.000387933 * T * T -
    T * T * T / 38710000;
  return ((theta % 360) + 360) % 360;
}

/**
 * Local Sidereal Time in degrees.
 * GMST + observer's east longitude.
 */
export function localSiderealTime(jd: number, longitudeEast: number): number {
  return ((gmst(jd) + longitudeEast) % 360 + 360) % 360;
}
