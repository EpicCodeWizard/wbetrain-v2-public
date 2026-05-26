import { redirect } from 'next/navigation'

export default function NotFound() {
  return redirect('/?message=not_found')
}