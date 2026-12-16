/** Resolve a supplied IANA identifier, falling back to UTC without breaking the timer. */
export function makeClockFormatter({zone='UTC',hour24=false,seconds=true,locale='en-US'}={}) {
  const options={
    hour:'numeric',minute:'2-digit',hourCycle:hour24?'h23':'h12',
    ...(seconds?{second:'2-digit'}:{}),
  };
  let language=locale;
  try {new Intl.DateTimeFormat(language);} catch {language='en-US';}
  try {return new Intl.DateTimeFormat(language,{...options,timeZone:zone||'UTC'});}
  catch {return new Intl.DateTimeFormat(language,{...options,timeZone:'UTC'});}
}
