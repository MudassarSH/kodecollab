import { Code2 } from 'lucide-react'
import { Link } from 'react-router-dom'

const FooterPage = () => {
    return (
        <footer className="border-t border-zinc-800 py-8">
            <div className="container">
                <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="flex items-center gap-2 mb-4 md:mb-0">
                        <Code2 className="h-5 w-5 text-purple-500" />
                        <span className="font-bold">KodeCollab</span>
                    </div>
                    <div className="flex gap-6 text-sm text-zinc-400">
                        <Link to="/contact" className="hover:text-white transition-colors">
                            Contact
                        </Link>
                        <Link to="/privacy" className="hover:text-white transition-colors">
                            Privacy
                        </Link>
                        <Link to="/terms" className="hover:text-white transition-colors">
                            Terms
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}

export default FooterPage
