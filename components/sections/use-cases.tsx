import { 
    Search, 
    Eye, 
    Download, 
    BarChart3,
    Atom,
    FlaskConical
} from "lucide-react";

export default function UseCases() {
    const useCases = [
        {
            icon: Search,
            title: "Molecular Search",
            description: "Find compounds by name, formula, or SMILES with instant PubChem integration"
        },
        {
            icon: Eye,
            title: "3D Visualization",
            description: "Interact with molecules in real-time 3D with customizable rendering styles"
        },
        {
            icon: BarChart3,
            title: "Property Analysis",
            description: "Access comprehensive molecular descriptors and physicochemical properties"
        },
        {
            icon: Download,
            title: "Data Export",
            description: "Export molecular data and analysis results in CSV format for further research"
        },
        {
            icon: Atom,
            title: "Structure Comparison",
            description: "Compare molecular structures and identify structural similarities"
        },
        {
            icon: FlaskConical,
            title: "Research Integration",
            description: "Seamlessly integrate molecular data into your research workflows"
        }
    ];

    return (
        <section className="page-container">
            <div className="mb-12">
                <h2 className="font-bold mb-4">
                    What You Can Do
                    <span className="text-mblue"> with Molexis</span>
                </h2>
                <p className="text-muted-foreground max-w-2xl">
                    Powerful molecular informatics capabilities designed for modern research workflows
                </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 rounded-lg overflow-hidden gap-0.5 p-0.5">
                {useCases.map((useCase, index) => (
                    <div key={index} className="bg-card p-6 hover:bg-card/80 transition-all duration-200 group">
                        <div className="flex flex-col gap-4 items-start">
                            <div className="w-12 h-12 bg-mblue/10 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:bg-mblue/20 transition-colors">
                                <useCase.icon className="size-6 text-mblue" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold mb-2">{useCase.title}</h3>
                                <p className="text-sm text-muted-foreground leading-relaxed">{useCase.description}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}