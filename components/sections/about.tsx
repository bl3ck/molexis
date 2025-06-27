'use client';

import cubaneImage from "@/public/cubane.png";
import Image from "next/image";

export default function About() {

    return (
        <section className="page-container">
            <div className="grid lg:grid-cols-2 gap-16 items-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-blue-600/20 rounded-2xl transform rotate-3"></div>
                    <div className="relative bg-card p-8 rounded-2xl shadow-xl border">
                        <Image
                            src={cubaneImage}
                            alt="Cubane molecule - high-energy density material"
                            className="w-full h-auto"
                            height={400}
                        />
                        <div className="mt-6 text-center">
                            <h3 className="text-base font-semibold">Cubane (C₈H₈)</h3>
                        </div>
                    </div>
                </div>
                <div>
                    <p className="mb-4 leading-relaxed">
                        Molexis bridges the gap between complex molecular databases and practical research applications.
                        Built for material informatics professionals, our platform delivers instant access to comprehensive
                        molecular data with advanced visualization and analysis capabilities.
                    </p>
                    <div className="space-y-4">
                        <div className="flex items-start space-x-3">
                            <div className="w-6 h-6 bg-mblue rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                <svg className="size-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-base font-semibold">Research-Grade Data</h4>
                                <p className="text-muted-foreground">Direct integration with PubChem and other authoritative chemical databases</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-3">
                            <div className="w-6 h-6 bg-mblue rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                <svg className="size-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-base font-semibold">Advanced Visualization</h4>
                                <p className="text-muted-foreground">Interactive 2D/3D molecular rendering with customizable properties</p>
                            </div>
                        </div>
                        <div className="flex items-start space-x-3">
                            <div className="w-6 h-6 bg-mblue rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                                <svg className="size-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-base font-semibold">Streamlined Workflow</h4>
                                <p className="text-muted-foreground">Export capabilities and analysis tools designed for research efficiency</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
