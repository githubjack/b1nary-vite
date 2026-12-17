import Reveal from '../../shared/Reveal/Reveal'
import './about-author.css'

const SKILLS = [
  { label: 'Hard skills', items: ['Branding & design', 'UX research & design', 'Interface design', 'Motion design', 'HTML, CSS, TypeScript [React]', 'Accessibility (WCAG 2.2)', 'Performance'] },
  { label: 'Soft skills', items: ['Clear writing', 'Workshop facilitation', 'Editorial judgement', 'Calm under deadlines', 'Mentoring & feedback', 'Saying no to the wrong features'] },
]

export default function AboutAuthor() {
  return (
    <Reveal as="article" className="author" aria-labelledby="author-title">
      <span className="bn-label">Site author</span>
      <h3 className="author__title" id="author-title">The Unicorn Designer</h3>
      <p className="author__persona">
        A designer who codes and a developer who sweats the kerning. Fifteen-plus years across London agencies and in-house teams, now working directly with
        founders and brands that want the craft and the build in one pair of hands. Prefers fewer, better moving parts, and shipping them.
      </p>
      <div className="author__skills">
        {SKILLS.map(({ label, items }) => (
          <div key={label}>
            <h4 className="bn-label bn-label--on">{label}</h4>
            <ul className="bn-card__list">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </Reveal>
  )
}
