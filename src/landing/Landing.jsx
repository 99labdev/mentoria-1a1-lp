import { useLenis } from '../scroll/useLenis'
import Backdrop from '../three/Backdrop'
import Nav from './sections/Nav'
import Hero from './sections/Hero'
import Ticker from './sections/Ticker'
import Janela from './sections/Janela'
import Prova from './sections/Prova'
import Checks from './sections/Checks'
import Metodo from './sections/Metodo'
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
      <Backdrop />
      <Nav />
      <Hero />
      <Ticker />
      <Janela />
      <Prova />
      <Checks />
      <Metodo />
      <CtaLine />
      <Mentor />
      <Formato />
      <Stack />
      <Faq />
      <Footer />
    </>
  )
}
