import Link from 'next/link';
import Image from 'next/image';

import whiteLogo from '@/public/molexis-white-logo.png';


export default function Logo() {
    return (
        <Link href="/">
            <Image className='h-8 object-contain w-auto' priority src={whiteLogo} alt="Molexis Logo" width={100} height={40} />
        </Link>
    )
}