// Use if you want to add the link button

import { Button } from './ui/button'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

interface LinkButtonProps {
    link: string,
    label: string,
    className?: string
}

const LinkButton = ({ link, label, className }: LinkButtonProps) => {
    return (
        <Button asChild className={cn("w-full", className)}>
            <Link to={link} >{label}</Link>
        </Button>
    )
}

export default LinkButton
