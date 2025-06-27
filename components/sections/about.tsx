'use client';

import cubaneImage from "@/public/cubane.png";
import Image from "next/image";

export default function About() {

    return (
        <div className="page-container">
            <div className="grid bg-card sm:grid-cols-2 rounded-2xl overflow-hidden gap-4">
                <div className="flex bg-background m-2 p-4 rounded-2xl items-center justify-center">
                    <Image
                        src={cubaneImage}
                        alt="Cubane molecule"
                        className="rounded-lg shadow-lg"
                        height={400}
                    />
                </div>
                <div className="flex flex-col justify-center p-4">
                    <h1 className="text-3xl font-bold mb-6">About Molexis</h1>
                    <p className="mb-4">
                        Molexis is a cutting-edge platform designed to streamline the process of exploring and analyzing molecular structures.
                        Our goal is to provide researchers, educators, and enthusiasts with an intuitive interface to access a vast database of molecular information.
                    </p>
                    <p className="mb-4">
                        Whether you're looking to visualize complex molecules, search for specific compounds, or simply learn more about the fascinating world of chemistry,
                        Molexis has you covered.
                    </p>
                </div>
            </div>
        </div>
    )
}
