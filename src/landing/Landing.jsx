import { useState } from 'react'
import { Menu, Moon, Sun, X } from 'lucide-react'
import Story from './Story'
import { APPLY, CHECKS, FAQ, NAV, STATS, TAKE } from './content'

const toggleTheme = () => {
  const html = document.documentElement
  html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'
  localStorage.setItem('theme', html.dataset.theme)
}

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="header-bar">
        <a href="#top" className="logo" aria-label="99LabDev, voltar ao início">
          <img className="on-light" src="/img/99lab-dark.png" alt="" width={711} height={142} />
          <img className="on-dark" src="/img/99lab-light.png" alt="" width={711} height={142} />
        </a>
        <nav id="menu" className="nav" data-open={open}>
          {NAV.map(([label, id]) => <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>{label}</a>)}
        </nav>
        <div className="header-actions">
          <button type="button" className="icon-btn theme-btn" onClick={toggleTheme} aria-label="Trocar tema claro e escuro"><Moon size={18} /><Sun size={18} /></button>
          <a href={APPLY} className="btn btn-primary btn-sm">Aplicar</a>
          <button type="button" className="icon-btn menu-btn" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="menu" aria-label="Menu">{open ? <X size={22} /> : <Menu size={22} />}</button>
        </div>
      </div>
    </header>
  )
}

const Rows = ({ items }) => <ul className="rows">{items.map(([t, d]) => <li key={t}><strong>{t}</strong>{d}</li>)}</ul>

export default function Landing() {
  return (
    <div id="top">
      <Header />
      <main>
        <Story />

        <section id="pra-quem" className="section">
          <div className="container container-wide split">
            <h2 className="section-title">Não é pra todo mundo. Nem quero.</h2>
            <div>
              <Rows items={CHECKS} />
              <p className="rows-note">Se marcou 3 ou mais, aplica.</p>
            </div>
          </div>
        </section>

        <section id="mentor" className="section">
          <div className="container container-wide">
            <div className="mentor">
              <img src="/img/hudson-perfil.jpg" alt="Hudson Brendon" width={1333} height={1666} loading="lazy" />
              <div>
                <h2>Por que eu, e não outro</h2>
                <p className="role">Hudson Brendon, fundador da 99LabDev</p>
                <p>+15 anos escrevendo software de verdade, antes de virar moda falar de IA. Fundei a 99LabDev pra democratizar agentes de IA pra empresas brasileiras: do self-service ao enterprise sob medida.</p>
                <p>Hoje minha operação roda 100% com Claude Code: o Instagram posta sozinho, o funil capta sozinho, a plataforma vende. No @99hud, construo tudo ao vivo, usando exatamente o que ensino.</p>
                <p>Não vou te vender teoria. Vou te sentar do meu lado.</p>
                <dl>{STATS.map(([v, l]) => <div key={v}><dt>{v}</dt><dd>{l}</dd></div>)}</dl>
              </div>
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container container-wide split">
            <h2 className="section-title">O que você leva</h2>
            <Rows items={TAKE} />
          </div>
        </section>

        <section id="perguntas" className="section faq">
          <div className="container container-wide split">
            <h2 className="section-title">Perguntas de quem já quase aplicou</h2>
            <div>
              {FAQ.map(([q, a], i) => <details key={q} name="faq" open={i === 0}><summary>{q}</summary><p>{a}</p></details>)}
            </div>
          </div>
        </section>

        <section className="closing">
          <img src="/story/v1/closing.webp" alt="" width={1280} height={1280} loading="lazy" />
          <div>
            <h2>Bora montar a tua?</h2>
            <a href={APPLY} className="btn btn-primary">Aplicar pra mentoria</a>
            <ul><li>Preenche a aplicação e já marca a reunião de apresentação comigo</li></ul>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container container-wide">
          <img src="/img/99lab-logo-light.png" alt="99LabDev" width={711} height={213} />
          <p>Mentoria individual · Hudson Brendon</p>
          <p>© 2026 99LabDev · Tecnologia e IA</p>
        </div>
      </footer>
    </div>
  )
}
