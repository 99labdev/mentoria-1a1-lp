import { useEffect, useRef, useState } from 'react'
import intlTelInput from 'intl-tel-input'
import 'intl-tel-input/styles'
import { STEPS } from './steps'
import { validateName, validateInstagram, normalizeInstagram, validateEmail, validateMotivo } from './validation'
import { buildWhatsAppLink } from './whatsapp'

// Número de destino em E.164 sem "+" — mesmo número do aplicar/index.html original.
const WPP_NUM = '5584996247004'

const KEYS = ['a', 'b', 'c', 'd', 'e']

export default function Quiz() {
  const [current, setCurrent] = useState(0)
  const [leaving, setLeaving] = useState(null)
  const [answers, setAnswers] = useState({})
  const [errors, setErrors] = useState({})
  const [wppLink, setWppLink] = useState('#')

  const fieldRefs = useRef({})
  const answersRef = useRef({})
  const itiRef = useRef(null)

  const step = STEPS[current]
  const lastQuestionIdx = STEPS.length - 2 // índice da pergunta 10 (urgencia)

  // Captura UTM da query string uma única vez.
  useEffect(() => {
    const qs = new URLSearchParams(window.location.search)
    const utm = {}
    ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'plano'].forEach((k) => {
      const v = qs.get(k)
      if (v) utm[k] = v
    })
    if (Object.keys(utm).length) {
      answersRef.current = { ...answersRef.current, ...utm }
      setAnswers(answersRef.current)
    }
  }, [])

  // intl-tel-input no campo de WhatsApp — inicializa uma vez (input fica sempre montado).
  useEffect(() => {
    const el = fieldRefs.current.whatsapp
    if (!el) return
    const iti = intlTelInput(el, {
      initialCountry: 'br',
      separateDialCode: true,
      strictMode: true,
      countryOrder: ['br', 'pt', 'us', 'ar'],
      loadUtils: () => import('intl-tel-input/utils'),
    })
    itiRef.current = iti
    return () => {
      iti.destroy()
      itiRef.current = null
    }
  }, [])

  // transição: some a tela anterior depois de um tempo.
  useEffect(() => {
    if (leaving === null) return
    const t = setTimeout(() => setLeaving(null), 450)
    return () => clearTimeout(t)
  }, [leaving])

  // autofocus no input do passo atual, só em viewport > 600px.
  useEffect(() => {
    if (!step.field) return
    if (window.innerWidth <= 600) return
    const el = fieldRefs.current[step.field]
    if (!el) return
    const t = setTimeout(() => el.focus(), 50)
    return () => clearTimeout(t)
  }, [current, step.field])

  function goTo(i) {
    if (i < 0 || i >= STEPS.length) return
    setLeaving(current)
    setCurrent(i)
  }

  function back() {
    if (current > 1) goTo(current - 1)
  }

  function setError(stepId, show) {
    setErrors((e) => ({ ...e, [stepId]: show }))
  }

  function validateWhatsApp() {
    const el = fieldRefs.current.whatsapp
    const digits = (el?.value || '').replace(/\D/g, '')
    const iti = itiRef.current
    const valid = iti && typeof iti.isValidNumber === 'function' ? iti.isValidNumber() : null
    const ok = valid === true || (valid === null && digits.length >= 8)
    if (ok) {
      let full = ''
      try {
        if (iti) full = iti.getNumber()
      } catch {
        full = ''
      }
      if (!full) {
        const dc = (iti && iti.getSelectedCountry && iti.getSelectedCountry()?.dialCode) || '55'
        full = dc + digits
      }
      answersRef.current = { ...answersRef.current, whatsapp: full.replace(/\D/g, '') }
      setAnswers(answersRef.current)
    }
    return ok
  }

  function validateAndCapture(s) {
    const el = fieldRefs.current[s.field]
    const raw = el ? el.value : ''
    let ok = false
    if (s.field === 'whatsapp') {
      ok = validateWhatsApp()
    } else if (s.field === 'name') {
      ok = validateName(raw)
      if (ok) {
        answersRef.current = { ...answersRef.current, name: raw.trim() }
        setAnswers(answersRef.current)
      }
    } else if (s.field === 'instagram') {
      ok = validateInstagram(raw)
      if (ok) {
        answersRef.current = { ...answersRef.current, instagram: normalizeInstagram(raw) }
        setAnswers(answersRef.current)
      }
    } else if (s.field === 'email') {
      ok = validateEmail(raw)
      if (ok) {
        answersRef.current = { ...answersRef.current, email: raw.trim() }
        setAnswers(answersRef.current)
      }
    } else if (s.field === 'motivo') {
      ok = validateMotivo(raw)
      if (ok) {
        answersRef.current = { ...answersRef.current, motivo: raw.trim() }
        setAnswers(answersRef.current)
      }
    }
    setError(s.id, !ok)
    return ok
  }

  function submit(answersSnapshot) {
    setWppLink(buildWhatsAppLink(WPP_NUM, answersSnapshot))
    goTo(STEPS.length - 1)
  }

  function attemptAdvance() {
    if (step.type === 'intro') {
      goTo(1)
      return
    }
    if (step.type === 'final') return
    if (step.type === 'options') {
      if (!answersRef.current[step.field]) return
      if (current === lastQuestionIdx) submit(answersRef.current)
      else goTo(current + 1)
      return
    }
    if (!validateAndCapture(step)) return
    if (current === lastQuestionIdx) submit(answersRef.current)
    else goTo(current + 1)
  }

  function handleOptionClick(s, opt) {
    answersRef.current = { ...answersRef.current, [s.field]: opt.value, [s.field + '_label']: opt.label }
    setAnswers(answersRef.current)
    setTimeout(attemptAdvance, 320)
  }

  // teclado: Enter avança, Shift+Enter quebra linha no textarea, A-E escolhem opção.
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Enter') {
        if (step.type === 'final') return
        if (step.type === 'textarea' && e.shiftKey) return
        e.preventDefault()
        attemptAdvance()
        return
      }
      if (step.type === 'options') {
        const idx = KEYS.indexOf(e.key.toLowerCase())
        if (idx >= 0 && step.options[idx]) {
          handleOptionClick(step, step.options[idx])
        }
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current])

  const qIndex = Math.max(0, Math.min(current, STEPS.length - 2))
  const progressPct = (qIndex / (STEPS.length - 2)) * 100
  const navShow = step.type !== 'intro' && step.type !== 'final'

  return (
    <div className="aplicar">
      <div className="progress-track">
        <div className="progress" style={{ width: progressPct + '%' }} />
      </div>

      {STEPS.map((s, idx) => (
        <div
          key={s.id}
          className={`screen${idx === current ? ' active' : ''}${idx === leaving ? ' leaving' : ''}`}
        >
          <div className="inner">{renderScreen(s, idx)}</div>
        </div>
      ))}

      <div className={`nav${navShow ? ' show' : ''}`}>
        <button type="button" onClick={back} disabled={current <= 1}>
          ↑
        </button>
        <button type="button" onClick={attemptAdvance}>
          ↓
        </button>
      </div>
    </div>
  )

  function renderScreen(s, idx) {
    if (s.type === 'intro') {
      return (
        <>
          <div className="brand">
            MENTORIA 1-A-1 · <span className="c">99LabDev</span>
          </div>
          <h1>
            Quero te conhecer <span className="hot">antes</span> de te aceitar.
          </h1>
          <p className="sub">
            Essa mentoria é individual e as vagas são pouquíssimas. Eu leio pessoalmente cada
            aplicação e só chamo quem faz sentido. Leva 2 minutos.
          </p>
          <div className="actions">
            <button type="button" className="btn light" onClick={() => goTo(1)}>
              Começar aplicação
            </button>
            <span className="enter-hint">
              pressione <b>Enter ↵</b>
            </span>
          </div>
        </>
      )
    }

    if (s.type === 'final') {
      return (
        <>
          <div className="final-check">✓</div>
          <h1>
            Aplicação <span className="hot">recebida.</span>
          </h1>
          <p className="sub">
            Agora manda mensagem no meu WhatsApp pra eu confirmar sua aplicação e te chamar pra
            call.
          </p>
          <a className="wpp" href={wppLink} target="_blank" rel="noreferrer">
            Confirmar no WhatsApp →
          </a>
          <div className="hint" style={{ marginTop: '20px' }}>
            Só assim eu consigo te responder rápido — o WhatsApp bloqueia mensagens iniciadas do
            meu lado pra evitar spam.
          </div>
        </>
      )
    }

    if (s.type === 'options') {
      return (
        <>
          <div className="step-label">{s.label}</div>
          <h1>{s.title}</h1>
          {s.hint && (
            <div className="hint" style={{ margin: '-4px 0 16px' }}>
              {s.hint}
            </div>
          )}
          <div className="options" data-field={s.field}>
            {s.options.map((opt, i) => (
              <div
                key={opt.value}
                className={`opt${answers[s.field] === opt.value ? ' selected' : ''}`}
                onClick={() => handleOptionClick(s, opt)}
              >
                <span className="key">{KEYS[i].toUpperCase()}</span>
                {opt.label}
              </div>
            ))}
          </div>
        </>
      )
    }

    // text / tel / email / textarea
    return (
      <>
        <div className="step-label">{s.label}</div>
        <h1>{s.title}</h1>
        <div className="input-wrap">
          {s.type === 'textarea' ? (
            <textarea
              id={`f-${s.field}`}
              ref={(el) => (fieldRefs.current[s.field] = el)}
              placeholder={s.placeholder}
            />
          ) : (
            <input
              id={`f-${s.field}`}
              ref={(el) => (fieldRefs.current[s.field] = el)}
              type={s.type}
              placeholder={s.placeholder}
              autoComplete={s.autoComplete}
            />
          )}
        </div>
        {s.hint && <div className="hint">{s.hint}</div>}
        {errors[s.id] && <div className="error-msg">{s.error}</div>}
        <div className="actions">
          <button type="button" className="btn" onClick={attemptAdvance}>
            Continuar
          </button>
          <span className="enter-hint">
            <b>Enter ↵</b>
            {s.type === 'textarea' ? ' · Shift+Enter quebra linha' : ''}
          </span>
        </div>
      </>
    )
  }
}
