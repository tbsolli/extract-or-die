// Hand-drawn stencil letterforms for the title lockup.
const glyphs={
  E:'M0 0H19V7H8V13H17V19H8V25H19V32H0Z',
  X:'M0 0H8L11 10L15 0H23L16 16L23 32H15L11 22L8 32H0L7 16Z',
  T:'M0 0H22V7H15V32H7V7H0Z',
  R:'M0 0H15L20 5V16L16 19L22 32H13L8 20V32H0ZM8 6V14H12V6Z',
  A:'M6 0H18L24 32H16L15 26H9L8 32H0ZM12 6L10 20H14Z',
  C:'M5 0H16L21 5V12H13V7H8V25H13V20H21V27L16 32H5L0 27V5Z',
  O:'M5 0H16L21 5V27L16 32H5L0 27V5ZM8 7V25H13V7Z',
  D:'M0 0H15L21 6V26L15 32H0ZM8 7V25H13V7Z',
  I:'M0 0H8V32H0Z'
}
export function wordmark(){
  let x=0
  const paths=Array.from('EXTRACT OR DIE',(char,i)=>{
    if(char===' '){x+=8;return ''}
    const path=`<path transform="translate(${x},0)" fill="${i===8||i===9?'#cbe77c':'#fffced'}" d="${glyphs[char]}"/>`
    x+=({I:8,E:19,A:24,X:23}[char]||22)+2
    return path
  })
  return `<h1 aria-label="Extract or Die"><svg viewBox="0 0 ${x} 32" aria-hidden="true" fill-rule="evenodd">${paths.join('')}</svg></h1>`
}

const marks={
  Raid:'M12 1v5m0 12v5M1 12h5m12 0h5M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M11 12h2',
  Stash:'M4 6h16l2 5v9H2v-9zM2 11h20M9 10v4h6v-4M8 6V3h8v3',
  Market:'M3 8h17l-5-5m6 13H4l5 5',
  Hideout:'M2 10l10-7 10 7v10H2zM7 20v-8h10v8M7 16h10',
  Stats:'M3 20V10h4v10zm7 0V4h4v16zm7 0v-7h4v7z'
}
export const tabIcon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="${marks[name]}"/></svg>`
