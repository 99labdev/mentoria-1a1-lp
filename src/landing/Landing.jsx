import { useLenis } from '../scroll/useLenis'
import { useStack } from '../scroll/useStack'
import Nav from './sections/Nav'
import Cap01Hero from './chapters/Cap01Hero'
import Cap02Janela from './chapters/Cap02Janela'
import Cap03Prova from './chapters/Cap03Prova'
import Cap04Metodo from './chapters/Cap04Metodo'
import Cap05Mentor from './chapters/Cap05Mentor'
import Cap06Formato from './chapters/Cap06Formato'
import Cap07Faq from './chapters/Cap07Faq'
import Footer from './sections/Footer'

export default function Landing() {
  useLenis()
  useStack()
  return (
    <>
      <Nav />
      {/* Todos os capítulos são irmãos diretos, compartilhando o mesmo
          containing block — é isso que dá a cada um espaço de percurso pra
          grudar em top:0 e ser coberto pelo próximo. Ver src/scroll/useStack.js. */}
      <Cap01Hero />
      <Cap02Janela />
      <Cap03Prova />
      <Cap04Metodo />
      <Cap05Mentor />
      <Cap06Formato />
      <Cap07Faq />
      <Footer />
    </>
  )
}
