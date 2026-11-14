import { ComingSoon } from '@/components/ComingSoon'
import { BackHome } from '../BackHome'

export default function Page() {
  return (
    <>
      <BackHome />
      <ComingSoon title="Today's target / Sasaran hari ini" task="Task 10" />
    </>
  )
}
