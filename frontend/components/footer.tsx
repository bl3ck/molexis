import React from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import Link from 'next/link';
import Logo from '@/features/logo';

export default function Footer() {
    return (
        <footer className="page-container pb-0">
            <div className="flex flex-col items-start justify-between gap-y-12 pt-16 pb-6 lg:flex-row lg:items-center lg:py-16">
                <div>
                    <div className="flex flex-col">
                        <div className="mt-4">
                            <p className="mt-1 w-2/3 text-sm">Explore molecular structures and chemical compounds with interactive 3D visualizations and comprehensive data.</p>
                        </div>
                    </div>
                    <nav className="mt-11 flex gap-8">
                        <a
                            href="https://pubchem.ncbi.nlm.nih.gov/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-sm hover:text-mblue transition-colors"
                        >
                            PubChem Database
                        </a>
                        <a
                            href="https://www.rdkit.org/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block text-sm hover:text-mblue transition-colors"
                        >
                            RDKit Toolkit
                        </a>
                    </nav>
                </div>
                <div className="relative -mx-4 flex items-center self-stretch p-4 transition-colors sm:self-auto sm:rounded-2xl lg:mx-0 lg:self-auto lg:p-6">
                    <Logo />
                </div>
            </div>
            <div className="flex flex-col items-center border-t border-card pt-8 pb-12 md:flex-row-reverse md:justify-between md:pt-6">
                <form className="flex w-full justify-center md:w-auto">
                    <Input
                        type="email"
                        aria-label="Email address"
                        placeholder="Email address"
                        autoComplete="email"
                        required
                        className="w-60 min-w-0 shrink"
                    />
                    <Button asChild  color="cyan" className="ml-4 flex-none">
                        <Link href="mailto:eugenbleck@gmail.com">
                            <span className="hidden lg:inline">Join our newsletter</span>
                            <span className="lg:hidden">Join newsletter</span>
                        </Link>
                    </Button>
                </form>
                <p className="mt-6 text-sm opacity-50 md:mt-0">
                    &copy; Copyright {new Date().getFullYear()}. Molexis. All rights reserved.
                </p>
            </div>
        </footer>
    );
};