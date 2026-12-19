import { describe, it, expect } from 'vitest'
import { getWebmailInfo } from './email-helpers'

describe('getWebmailInfo', () => {
  // mailtoUrl always equals mailto:${input}
  it('mailtoUrl always equals mailto:input', () => {
    const result = getWebmailInfo('user@gmail.com')
    expect(result.mailtoUrl).toBe('mailto:user@gmail.com')
  })

  it('mailtoUrl uses raw input including case', () => {
    const result = getWebmailInfo('USER@GMAIL.COM')
    expect(result.mailtoUrl).toBe('mailto:USER@GMAIL.COM')
  })

  // Gmail
  describe('Gmail', () => {
    it('recognizes gmail.com', () => {
      const r = getWebmailInfo('user@gmail.com')
      expect(r.providerName).toBe('Gmail')
      expect(r.webmailUrl).toBe('https://mail.google.com')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes Gmail case-insensitively (USER@GMAIL.COM)', () => {
      const r = getWebmailInfo('USER@GMAIL.COM')
      expect(r.providerName).toBe('Gmail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes googlemail.com', () => {
      const r = getWebmailInfo('user@googlemail.com')
      expect(r.providerName).toBe('Gmail')
      expect(r.webmailUrl).toBe('https://mail.google.com')
      expect(r.isKnownProvider).toBe(true)
    })
  })

  // Outlook
  describe('Outlook', () => {
    it('recognizes outlook.com', () => {
      const r = getWebmailInfo('user@outlook.com')
      expect(r.providerName).toBe('Outlook')
      expect(r.webmailUrl).toBe('https://outlook.live.com')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes hotmail.com', () => {
      const r = getWebmailInfo('user@hotmail.com')
      expect(r.providerName).toBe('Outlook')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes live.com', () => {
      const r = getWebmailInfo('user@live.com')
      expect(r.providerName).toBe('Outlook')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes msn.com', () => {
      const r = getWebmailInfo('user@msn.com')
      expect(r.providerName).toBe('Outlook')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes passport.com', () => {
      const r = getWebmailInfo('user@passport.com')
      expect(r.providerName).toBe('Outlook')
      expect(r.isKnownProvider).toBe(true)
    })
  })

  // Yahoo
  describe('Yahoo Mail', () => {
    it('recognizes yahoo.com', () => {
      const r = getWebmailInfo('user@yahoo.com')
      expect(r.providerName).toBe('Yahoo Mail')
      expect(r.webmailUrl).toBe('https://mail.yahoo.com')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes ymail.com', () => {
      const r = getWebmailInfo('user@ymail.com')
      expect(r.providerName).toBe('Yahoo Mail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes myyahoo.com', () => {
      const r = getWebmailInfo('user@myyahoo.com')
      expect(r.providerName).toBe('Yahoo Mail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes yahoo.co.uk', () => {
      const r = getWebmailInfo('user@yahoo.co.uk')
      expect(r.providerName).toBe('Yahoo Mail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes yahoo.in', () => {
      const r = getWebmailInfo('user@yahoo.in')
      expect(r.providerName).toBe('Yahoo Mail')
      expect(r.isKnownProvider).toBe(true)
    })
  })

  // iCloud
  describe('iCloud Mail', () => {
    it('recognizes icloud.com', () => {
      const r = getWebmailInfo('user@icloud.com')
      expect(r.providerName).toBe('iCloud Mail')
      expect(r.webmailUrl).toBe('https://www.icloud.com/mail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes me.com', () => {
      const r = getWebmailInfo('user@me.com')
      expect(r.providerName).toBe('iCloud Mail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes mac.com', () => {
      const r = getWebmailInfo('user@mac.com')
      expect(r.providerName).toBe('iCloud Mail')
      expect(r.isKnownProvider).toBe(true)
    })
  })

  // Proton
  describe('ProtonMail', () => {
    it('recognizes proton.me', () => {
      const r = getWebmailInfo('user@proton.me')
      expect(r.providerName).toBe('ProtonMail')
      expect(r.webmailUrl).toBe('https://mail.proton.me')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes protonmail.com', () => {
      const r = getWebmailInfo('user@protonmail.com')
      expect(r.providerName).toBe('ProtonMail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes pm.me', () => {
      const r = getWebmailInfo('user@pm.me')
      expect(r.providerName).toBe('ProtonMail')
      expect(r.isKnownProvider).toBe(true)
    })
  })

  // Zoho
  describe('Zoho Mail', () => {
    it('recognizes zohomail.com', () => {
      const r = getWebmailInfo('user@zohomail.com')
      expect(r.providerName).toBe('Zoho Mail')
      expect(r.webmailUrl).toBe('https://mail.zoho.com')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes zoho.com', () => {
      const r = getWebmailInfo('user@zoho.com')
      expect(r.providerName).toBe('Zoho Mail')
      expect(r.isKnownProvider).toBe(true)
    })

    it('recognizes zoho.in', () => {
      const r = getWebmailInfo('user@zoho.in')
      expect(r.providerName).toBe('Zoho Mail')
      expect(r.isKnownProvider).toBe(true)
    })
  })

  // Unknown domain
  describe('Unknown / corporate domain', () => {
    it('falls back for company.io', () => {
      const r = getWebmailInfo('user@company.io')
      expect(r.isKnownProvider).toBe(false)
      expect(r.webmailUrl).toBe('https://mail.company.io')
      expect(r.mailtoUrl).toBe('mailto:user@company.io')
    })

    it('falls back for example.com', () => {
      const r = getWebmailInfo('user@example.com')
      expect(r.isKnownProvider).toBe(false)
      expect(r.webmailUrl).toBe('https://mail.example.com')
    })
  })

  // Edge cases: no @ sign
  describe('Edge cases', () => {
    it('no @ sign → providerName Email App, isKnownProvider false', () => {
      const r = getWebmailInfo('notanemail')
      expect(r.providerName).toBe('Email App')
      expect(r.isKnownProvider).toBe(false)
      expect(r.mailtoUrl).toBe('mailto:notanemail')
    })

    it('empty string → providerName Email App', () => {
      const r = getWebmailInfo('')
      expect(r.providerName).toBe('Email App')
      expect(r.isKnownProvider).toBe(false)
      expect(r.mailtoUrl).toBe('mailto:')
    })

    it('only @ with nothing after → providerName Email App', () => {
      const r = getWebmailInfo('user@')
      expect(r.providerName).toBe('Email App')
      expect(r.isKnownProvider).toBe(false)
    })

    it('whitespace in domain gets trimmed → recognizes gmail', () => {
      // domain after split is ' gmail.com ' — trim() makes it gmail.com
      const r = getWebmailInfo('user@ gmail.com ')
      expect(r.providerName).toBe('Gmail')
      expect(r.isKnownProvider).toBe(true)
    })
  })
})
