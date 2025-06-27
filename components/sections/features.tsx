import { Search, Zap } from "lucide-react";

export default function Features() {
    return (
        <section>
            <div className="page-container">
                <div className="mb-12">
                    <h2 className="">What You Can Do with Molexis</h2>
                </div>
                <div className="flex flex-wrap gap-4">
                    <div className="flex flex-wrap space-x-2 space-y-2">
                        <div className="bg-card rounded-2xl flex gap-4 p-3 px-8">
                            <Search className="h-6 w-6" />
                            <p>Search Molecules</p>
                        </div>
                        <div className="bg-card rounded-2xl flex gap-4 p-3 px-8">
                            <Search className="h-6 w-6" />
                            <p>Visualize 2D and 3D structures</p>
                        </div>
                        <div className="bg-card rounded-2xl flex gap-4 p-3 px-8">
                            <Search className="h-6 w-6" />
                            <p>Visualize 2D and 3D structures</p>
                        </div>
                        <div className="bg-card rounded-2xl flex gap-4 p-3 px-8">
                            <Search className="h-6 w-6" />
                            <p>Molecular descriptors</p>
                        </div>
                        <div className="bg-card rounded-2xl flex gap-4 p-3 px-8">
                            <Search className="h-6 w-6" />
                            <p>Fingerprint analysis</p>
                        </div>
                        <div className="bg-card rounded-2xl flex gap-4 p-3 px-8 ">
                            <Search className="h-6 w-6" />
                            <p>Export as CSV</p>
                        </div>
                    </div>
                </div>
                <div className="mt-12 hidden">
                    <div className="grid md:grid-cols-2 gap-[5px] rounded-2xl overflow-hidden">
                    <div className="bg-card p-8">
                        <Search className="h-6 w-6" />
                        <h3>Explore Molecules</h3>
                        <ul className="text-sm space-y-2">
                            <li>• Search by name, SMILES, or InChI</li>
                            <li>• Sketch or upload molecules</li>
                            <li>• Visualize 2D and 3D structures</li>
                            <li>• Fetch data from PubChem</li>
                        </ul>
                    </div>
                    <div className="bg-card p-8">
                        <Zap className="h-6 w-6 " />
                        <h3>Computational Insights</h3>
                        <ul className="text-sm space-y-2">
                            <li>• Molecular descriptors</li>
                            <li>• LogP, TPSA, MACCS</li>
                            <li>• Fingerprint analysis</li>
                            <li>• Export as CSV or JSON</li>
                        </ul>
                    </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
