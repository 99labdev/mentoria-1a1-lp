import { useLenis } from '../scroll/useLenis'
import { useStack } from '../scroll/useStack'
import Nav from './sections/Nav'
import Cap01Hero from './chapters/Cap01Hero'
import Cap02Janela from './chapters/Cap02Janela'
import Cap03Prova from './chapters/Cap03Prova'
import Cap04Checks from './chapters/Cap04Checks'
import Cap05Metodo from './chapters/Cap05Metodo'
import Cap06Mentor from './chapters/Cap06Mentor'
import Cap07Formato from './chapters/Cap07Formato'
import Cap08Stack from './chapters/Cap08Stack'
import Cap09Faq from './chapters/Cap09Faq'
import Cap10Cta from './chapters/Cap10Cta'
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
      <Cap04Checks />
      <Cap05Metodo />
      <Cap06Mentor />
      <Cap07Formato />
      <Cap08Stack />
      <Cap09Faq />
      <Cap10Cta />
      <Footer />
    </>
  )
}
