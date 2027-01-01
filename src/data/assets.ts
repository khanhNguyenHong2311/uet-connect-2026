import trail from '../assets/trail.webp'
import byteStride from '../assets/byte-stride.webp'
import goal from '../assets/goal.webp'
import gift from '../assets/gift.webp'
import reaction from '../assets/reaction.webp'
import posterWide from '../assets/poster-wide.webp'
import posterTall from '../assets/poster-tall.webp'
import introWide from '../../BYTE-AI-kit/video/BYTE-GiftIntro-wide.mp4'
import introTall from '../../BYTE-AI-kit/video/BYTE-GiftIntro-tall.mp4'
import twistWide from '../../BYTE-AI-kit/video/BYTE-Gift-wide.mp4'
import twistTall from '../../BYTE-AI-kit/video/BYTE-Gift-tall.mp4'
import twistPanoramic from '../../BYTE-AI-kit/video/BYTE-Gift-1910x1006.mp4'

export const assets = {
  trail, byteStride, goal, gift, reaction,
  introPoster: { wide: posterWide, tall: posterTall },
  intro: { wide: introWide, tall: introTall },
  twist: { wide: twistWide, tall: twistTall, panoramic: twistPanoramic },
}
