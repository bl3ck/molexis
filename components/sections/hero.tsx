import SubstanceSearch from "@/features/substance-search";

export default function Hero() {
    return (
        <section>
            <div className="page-container">
                <div className="flex flex-col items-center justify-center text-center">
                    <h1>
                        Molecular Intelligence
                        <span className="text-mblue"> Made Simple</span>
                    </h1>
                    <p className="mb-8 leading-relaxed">Search PubChem, visualize structures, and export data—all in real-time from your browser.</p>
                    <SubstanceSearch />
                </div>
            </div>
        </section>
    );
}
