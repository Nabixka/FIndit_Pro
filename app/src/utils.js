// utils/formatDate.js
export function formatDate(
  input,
  preset = 'date',
  locale = 'en-US',
  timeZone = 'Asia/Jakarta'
) {
  if(!input){
    return '-';
  }

  const date = input instanceof Date ? input : new Date(input);
  if(Number.isNaN(date.getTime())){
    return '-';
  }

  if(preset === 'isoDate'){
    return new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(date);
  }

  const optionsMap = {
    date: { day: '2-digit', month: 'short', year: 'numeric', timeZone },
    longDate: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone },
    datetime: { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone },
  };

  const formatOptions = optionsMap[preset] || optionsMap.date;
  return new Intl.DateTimeFormat(locale, formatOptions).format(date);
}