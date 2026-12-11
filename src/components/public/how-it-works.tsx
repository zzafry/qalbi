import {
  ArrowRight,
  BookOpenText,
  Ear,
  Eye,
  Flower2,
  Gamepad2,
  Hand,
  Headphones,
  Repeat,
  ScrollText,
} from 'lucide-react'
import type { Strings } from '@/lib/strings'

// A picture of how the day works, not a menu: learn → play → passport, repeated for each level. The two big buttons
// under it are the way in, so nothing here is a link.
export function HowItWorks({ t }: { t: Strings }) {
  const senses = [
    { icon: Ear, label: t.senseHear },
    { icon: Eye, label: t.senseSee },
    { icon: Hand, label: t.senseTouch },
    { icon: Flower2, label: t.senseSmell },
  ]
  return (
    <section className="how-it-works stack-sm" aria-labelledby="how-it-works">
      <h2 id="how-it-works">{t.howToUse}</h2>
      <ol className="flow">
        <li className="flow-node level-basic">
          <span className="flow-art" aria-hidden>
            <BookOpenText size={40} />
          </span>
          <strong>
            <span className="flow-number">1</span> {t.flowLearn}
          </strong>
          <span className="small">{t.flowLearnText}</span>
          <ul className="flow-chips">
            <li>{t.flowLearnTopics}</li>
            <li>
              <Headphones size={16} aria-hidden /> {t.flowLearnAudio}
            </li>
          </ul>
        </li>
        <li className="flow-arrow" aria-hidden>
          <ArrowRight size={32} />
        </li>
        <li className="flow-node level-intermediate">
          <span className="flow-art" aria-hidden>
            <Gamepad2 size={40} />
          </span>
          <strong>
            <span className="flow-number">2</span> {t.flowPlay}
          </strong>
          <span className="small">{t.flowPlayText}</span>
          <ul className="flow-chips">
            {senses.map(({ icon: Icon, label }) => (
              <li key={label}>
                <Icon size={16} aria-hidden /> {label}
              </li>
            ))}
          </ul>
        </li>
        <li className="flow-arrow" aria-hidden>
          <ArrowRight size={32} />
        </li>
        <li className="flow-node level-advanced">
          <span className="flow-art" aria-hidden>
            <ScrollText size={40} />
          </span>
          <strong>
            <span className="flow-number">3</span> {t.flowPassport}
          </strong>
          <span className="small">{t.flowPassportText}</span>
          <ul className="flow-chips">
            <li>{t.flowPassportRecord}</li>
            <li>{t.flowPassportQr}</li>
          </ul>
        </li>
      </ol>
      <p className="flow-repeat">
        <Repeat size={20} aria-hidden /> {t.flowRepeat}: <strong>{t.flowLevels}</strong>
      </p>
    </section>
  )
}
