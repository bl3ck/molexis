import SubstanceSearch from "@/features/substance-search";

export default function Home() {
  return (
    <>
      <div className="container mx-auto p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
        <h1>Molexis</h1>
        <p>Instant Chemical Insights—No Lab Required</p>
        <SubstanceSearch />
      </div>
    </>
  );
}
