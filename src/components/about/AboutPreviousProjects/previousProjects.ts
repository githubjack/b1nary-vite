import activision from '../../../assets/images/logos/activision.svg'
import eaSports from '../../../assets/images/logos/ea-sports.jpg'
import mcdonalds from '../../../assets/images/logos/mcdonalds.svg'
import nationalExpress from '../../../assets/images/logos/national-express.png'
import nme from '../../../assets/images/logos/nme.png'
import razorfish from '../../../assets/images/logos/razorfish.png'
import sky from '../../../assets/images/logos/sky.svg'
import vccp from '../../../assets/images/logos/vccp.png'
import wowcher from '../../../assets/images/logos/wowcher.png'
import wrigley from '../../../assets/images/logos/wrigley-oral-healthcare.png'

export type PreviousProject = { brand: string; client: string; role: string; year: string; logo?: string }

/* Newest first. The logo is the agency's or the client's. Without one the hover plate shows the brand's initials. */
export const PREVIOUS_PROJECTS: PreviousProject[] = [
  { brand: 'VCCP', client: 'Clients · various', role: 'JavaScript Developer', year: '2015', logo: vccp },
  { brand: 'Razorfish', client: 'Client · Razorfish', role: 'Liferay Developer / Full-stack Developer', year: '2012', logo: razorfish },
  { brand: 'Wowcher', client: 'Client · Wowcher', role: 'Frontend Developer', year: '2012', logo: wowcher },
  { brand: 'EA Sports', client: 'Client · EA Sports', role: 'JavaScript Developer', year: '2012', logo: eaSports },
  { brand: 'New Musical Express', client: 'Client · Mousebreaker', role: 'JavaScript Developer', year: '2011', logo: nme },
  { brand: 'Activision', client: 'Client · Activision', role: 'UI Developer', year: '2011', logo: activision },
  { brand: 'Barkers', client: 'Client · McDonald’s Lounge', role: 'Frontend Developer', year: '2010', logo: mcdonalds },
  { brand: 'The Good Agency', client: 'Client · Wrigley Oral Healthcare Programme', role: 'Frontend Developer', year: '2010', logo: wrigley },
  { brand: 'So Splendid', client: 'Clients · various', role: 'HTML Developer', year: '2010', logo: nationalExpress },
  { brand: 'Allofus', client: 'Client · Sky', role: 'HTML5 Developer', year: '2007', logo: sky },
]
