import SubstanceSearch from "@/features/substance-search";

export default function Hero() {
    return (
        <section>
            <div className="page-container">
                <div className="flex flex-col items-center justify-center text-center">
                    <h1>
                        Smarter Chemistry
                        <span className="text-mblue"> Starts Here</span>
                    </h1>
                    <p className="mb-8 leading-relaxed">Explore. Analyze. Compare. All in your browser.</p>
                    <SubstanceSearch />
                </div>
            </div>
        </section>
    );
}
