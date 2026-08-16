import { useLenis } from '../scroll/useLenis'
import Nav from './sections/Nav'
import Cap01Hero from './chapters/Cap01Hero'
import Cap02Janela from './chapters/Cap02Janela'
import Cap03Prova from './chapters/Cap03Prova'
import Cap04Metodo from './chapters/Cap04Metodo'
import CtaLine from './sections/CtaLine'
import Mentor from './sections/Mentor'
import Formato from './sections/Formato'
import Stack from './sections/Stack'
import Faq from './sections/Faq'
import Footer from './sections/Footer'

export default function Landing() {
  useLenis()
  return (
    <>
      <Nav />
      <Cap01Hero />
      <Cap02Janela />
      <Cap03Prova />
      <Cap04Metodo />
      <CtaLine />
      <Mentor />
      <Formato />
      <Stack />
      <Faq />
      <Footer />
    </>
  )
}
