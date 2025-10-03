import { Button } from '@/components/ui/button'
import { Code2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { MobileNav } from './mobile-nav'

const LandingNav = () => {
    return (
        <header className="border-b border-zinc-800 sticky top-0 z-40 w-full backdrop-blur-xl bg-black/50">
            <div className="container flex h-16 items-center justify-between">
                <div className="flex items-center gap-2">
                    <Code2 className="h-6 w-6 text-purple-500" />
                    <Link
                    to={'/'}
                    >
                    <span className="font-bold text-xl">KodeCollab</span>
                    </Link>
                </div>



                <div className="hidden md:flex items-center gap-4">
                    <Button variant="ghost" className="text-zinc-400 hover:bg-none hover:text-white">
                        <Link to={'/login'}>
                            Log in
                        </Link>
                    </Button>
                    <Button className="bg-purple-600 hover:bg-purple-700 text-white">
                        <Link to={'/register'}>
                            Sign up free
                        </Link>
                    </Button>
                </div>

                <MobileNav />
            </div>
        </header>
    )
}

export default LandingNav
