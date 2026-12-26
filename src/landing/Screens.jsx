import { Bot, Calendar, Check, Clapperboard, FileText, Folder, Images, Mic, MonitorUp, Phone, Search, Sheet, Globe, MessageCircle, Video } from 'lucide-react'

// Telas do notebook, em pontos (960x600). Nada aqui usa relógio: o Story escreve --p (0 a 1)
// em cada tela conforme a rolagem, e o CSS monta as peças a partir dele.
//   back  = atrás do filme, dentro do vidro
//   front = na frente do filme: as peças voam de fora do aparelho até a tela

/** Peça que voa até o lugar quando p passa de `a` (e sai quando passa de `b`). from = x, y, giro. */
function Fly({ a, b = 9, from = [-300, 140, -12], className = '', children }) {
  return <div className={`fly ${className}`} style={{ '--a': a, '--b': b, '--x': `${from[0]}px`, '--y': `${from[1]}px`, '--r': `${from[2]}deg` }}>{children}</div>
}
const RIGHT = [320, 120, 12]

const Bar = ({ title, children }) => <div className="w-bar"><i /><i /><i /><strong>{title}</strong>{children}</div>
const Type = ({ a, b = 9, children }) => <Fly a={a} b={b} from={[0, 60, 0]} className="t-ask"><b>&gt;</b>{children}</Fly>
const Done = ({ a, b = 9, children, side }) => <Fly a={a} b={b} from={side ? RIGHT : undefined} className="t-done"><Check size={22} />{children}</Fly>
const Say = ({ a, b = 9, children }) => <Fly a={a} b={b} from={[0, 80, 0]} className="t-say"><i />{children}</Fly>

const NOTES = ['Clientes', 'Ofertas', 'Tom de voz', 'Processos', 'Skills']
const NODES = [[300, 220, 30], [130, 110, 17], [470, 100, 20], [110, 330, 20], [480, 340, 17], [300, 70, 12], [300, 390, 14], [560, 220, 13], [50, 220, 12]]
const POSTS = [['Seg', 'Reel', '18:00', Clapperboard], ['Ter', 'Carrossel', '12:00', Images], ['Qui', 'Reel', '18:00', Clapperboard], ['Sex', 'Story', '09:00', Images]]
const AGENTS = [['Atendimento', 'WhatsApp', MessageCircle], ['Relatórios', 'Planilhas', Sheet], ['Reuniões', 'Agenda', Calendar], ['Pedidos', 'Site', Globe]]

export default function Screens({ layer }) {
  const back = layer === 'back'
  const screens = {
    hero: back ? <Bar title="Claude Code" /> : (
      <div className="term">
        <Type a={0} b={1.15}>agenda os posts da semana e responde quem comentou QUERO</Type>
        <Done a={0.3} b={1.25}>Posts da semana agendados</Done>
        <Done a={0.48} b={1.32} side>Comentários respondidos na DM</Done>
        <Done a={0.64} b={1.4}>Leads novos salvos no CRM</Done>
        <Say a={0.84} b={1.5}>Pronto. Amanhã cedo te mando o resumo.</Say>
      </div>
    ),
    agora: back ? <Bar title="Claude Code" /> : (
      <div className="term">
        <Type a={0.34}>monta meu funil: página, formulário e aviso no WhatsApp</Type>
        <Done a={0.48}>Página no ar</Done>
        <Done a={0.58} side>Formulário ligado no CRM</Done>
        <Done a={0.68}>Aviso no WhatsApp testado</Done>
        <Say a={0.82}>Teu funil tá rodando. Quer que eu escreva os posts que levam pra ele?</Say>
      </div>
    ),
    cerebro: back ? (
      <>
        <Bar title="Segundo cérebro" />
        <div className="b-side"><span><Search size={18} />Buscar</span></div>
        <svg className="b-graph" viewBox="0 0 620 460" aria-hidden="true">
          {NODES.slice(1).map(([x, y], i) => <line key={i} x1={NODES[0][0]} y1={NODES[0][1]} x2={x} y2={y} style={{ '--a': 0.3 + i * 0.06 }} />)}
          {NODES.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} style={{ '--a': 0.24 + i * 0.06 }} />)}
        </svg>
      </>
    ) : (
      <div className="b-notes">
        {NOTES.map((n, i) => <Fly key={n} a={0.24 + i * 0.12} from={i % 2 ? RIGHT : undefined} className="b-note">{i === 4 ? <Bot size={22} /> : i % 2 ? <Folder size={22} /> : <FileText size={22} />}{n}</Fly>)}
      </div>
    ),
    conteudo: back ? (
      <>
        <Bar title="Conteúdo da semana" />
        <div className="c-days">{['Seg', 'Ter', 'Qua', 'Qui', 'Sex'].map((d) => <span key={d}>{d}</span>)}</div>
      </>
    ) : (
      <div className="c-grid">
        {POSTS.map(([d, kind, h, Icon], i) => (
          <Fly key={d} a={0.12 + i * 0.13} from={i % 2 ? RIGHT : undefined} className={`c-post c-${d}`}>
            <i><Icon size={30} /></i><strong>{kind}</strong><span>{h}</span><em>Agendado</em>
          </Fly>
        ))}
        <Fly a={0.72} from={[0, 200, 0]} className="c-foot"><Check size={20} />Roteiro, arte e legenda prontos</Fly>
      </div>
    ),
    funil: back ? (
      <>
        <Bar title="Conversas" />
        <div className="f-split" />
      </>
    ) : (
      <>
        <div className="f-chat">
          <Fly a={0.24} className="f-them">Oi! Vi que você comentou QUERO</Fly>
          <Fly a={0.34} className="f-them">Me passa teu WhatsApp que eu te mando o material?</Fly>
          <Fly a={0.46} from={RIGHT} className="f-me">Claro, manda aí!</Fly>
          <Fly a={0.56} className="f-them">Enviado. Quer marcar uma conversa?</Fly>
          <Fly a={0.68} from={RIGHT} className="f-me">Quero sim</Fly>
        </div>
        <div className="f-leads">
          <Fly a={0.4} from={RIGHT} className="f-title">Leads</Fly>
          {[['Maria S.', 'Nova'], ['João P.', 'Nova'], ['Ana C.', 'Reunião marcada']].map(([n, s], i) => (
            <Fly key={n} a={0.48 + i * 0.13} from={RIGHT} className={`f-lead ${i === 2 ? 'won' : ''}`}><i>{n[0]}</i><div><strong>{n}</strong><span>{s}</span></div></Fly>
          ))}
        </div>
      </>
    ),
    agentes: back ? <Bar title="Agentes" /> : (
      <div className="a-grid">
        {AGENTS.map(([n, where, Icon], i) => (
          <Fly key={n} a={0.14 + i * 0.12} from={i % 2 ? RIGHT : undefined} className="a-card">
            <i><Icon size={28} /></i><div><strong>{n}</strong><span>{where}</span></div><em>Rodando</em>
          </Fly>
        ))}
        <Fly a={0.7} from={[0, 160, 0]} className="a-log"><Check size={22} />Cliente perguntou o preço no WhatsApp. Respondido.</Fly>
        <Fly a={0.82} from={[0, 160, 0]} className="a-log"><Check size={22} />Reunião marcada e anotada na planilha.</Fly>
      </div>
    ),
    encontros: back ? (
      <>
        <img className="v-main" src="/img/hudson-work.jpg" alt="" />
        <div className="v-name">Hudson Brendon</div>
        <div className="v-bar"><i><Mic size={24} /></i><i><Video size={24} /></i><i><MonitorUp size={24} /></i><i className="end"><Phone size={24} /></i></div>
      </>
    ) : (
      <>
        <Fly a={0.12} from={RIGHT} className="v-you"><b>Você</b></Fly>
        <Fly a={0.3} from={RIGHT} className="v-plan">
          <strong>Teu plano</strong>
          {['Segundo cérebro', 'Conteúdo', 'Funil', 'Agentes'].map((x, i) => <span key={x} style={{ '--a': 0.42 + i * 0.13 }}><u><Check size={16} /></u>{x}</span>)}
        </Fly>
      </>
    ),
  }
  return Object.entries(screens).map(([id, node]) => <div key={id} className={`screen screen-${id}`} data-screen={id}>{node}</div>)
}
