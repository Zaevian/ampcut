import {
  contactCopy,
  mailHref,
  smsHref,
} from '../src/contact.ts'

const recap = contactCopy('Recap night')
const film = contactCopy('Live concert film')
const mv = contactCopy('Music video / session')
const book = contactCopy('book')

const checks = [
  recap.subject === 'AmpCut — Recap night',
  recap.body.includes('Recap night'),
  film.body.includes('Live concert film'),
  mv.body.includes('Music video / session'),
  book.body === 'I want to book a night.',
  recap.toast === 'Number copied — Recap night',
  film.toast === 'Number copied — Live concert film',
  mv.toast === 'Number copied — Music video / session',
  recap.toast !== film.toast && film.toast !== mv.toast,
  smsHref(recap.body).startsWith('sms:+18505701415'),
  smsHref(recap.body).includes(encodeURIComponent('Recap night')),
  mailHref(recap.subject, recap.body).includes('mailto:zaeviphoto@gmail.com'),
  mailHref(film.subject, film.body).includes('Live%20concert%20film'),
  mailHref(recap.subject, recap.body).includes('AmpCut'),
]

if (checks.some((ok) => !ok)) {
  console.error('contact checks failed', checks)
  process.exit(1)
}
console.log('contact checks ok')
