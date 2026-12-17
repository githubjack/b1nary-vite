import WorkIntro from '../components/work/WorkIntro/WorkIntro'
import WorkProjectList from '../components/work/WorkProjectList/WorkProjectList'

export default function Work() {
  return (
    <main id="main" tabIndex={-1}>
      <WorkIntro />
      <WorkProjectList />
    </main>
  )
}
