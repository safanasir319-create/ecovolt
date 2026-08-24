import { Link } from "react-router-dom";
import {
  Zap, Camera, TrendingUp, Sun, CloudLightning, Sparkles, BarChart3, ShieldCheck, ArrowRight,
} from "lucide-react";

const features = [
  { icon: Camera, title: "Smart Bill Reader", desc: "Upload a photo of your bill and let OCR extract the details automatically." },
  { icon: TrendingUp, title: "Bill Predictor", desc: "See a transparent estimate of next month's bill based on your own history." },
  { icon: Sun, title: "Solar Checker", desc: "Find out if solar makes sense for your roof, usage, and budget." },
  { icon: CloudLightning, title: "Load-Shedding Impact", desc: "Quantify what outages actually cost you in money and lost energy." },
  { icon: Sparkles, title: "AI Energy Advisor", desc: "Get recommendations grounded in your own bills and appliances." },
  { icon: BarChart3, title: "Energy Analytics", desc: "Real charts built from your real data — never hardcoded numbers." },
];

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-4 lg:px-6 pt-16 pb-20 grid lg:grid-cols-2 gap-10 items-center">
        <div>
          <span className="badge bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-300 mb-4">
            Built for Pakistani households
          </span>
          <h1 className="text-4xl lg:text-5xl font-bold leading-tight text-ink-800 dark:text-white">
            Understand your electricity.
            <br /> Predict your bills.
            <br /> <span className="text-brand-600 dark:text-brand-400">Save smarter.</span>
          </h1>
          <p className="text-ink-400 mt-5 max-w-md">
            EcoVolt tracks your consumption, digitizes your bills, and gives you AI-grounded
            recommendations tailored to how your household actually uses electricity — across
            K-Electric, LESCO, IESCO, MEPCO, PESCO and more.
          </p>
          <div className="flex gap-3 mt-7">
            <Link to="/register" className="btn-primary">
              Get started free <ArrowRight size={16} />
            </Link>
            <a href="#features" className="btn-secondary">See features</a>
          </div>
        </div>
        <div className="card">
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-xl bg-brand-50 dark:bg-brand-900/20 p-4">
              <Zap className="text-brand-600 dark:text-brand-300 mb-2" />
              <p className="text-sm text-ink-400">This month</p>
              <p className="text-xl font-semibold">612 units</p>
            </div>
            <div className="rounded-xl bg-ink-50 dark:bg-ink-700/50 p-4">
              <TrendingUp className="text-ink-700 dark:text-ink-100 mb-2" />
              <p className="text-sm text-ink-400">Predicted bill</p>
              <p className="text-xl font-semibold">PKR 27,540</p>
            </div>
            <div className="rounded-xl bg-ink-50 dark:bg-ink-700/50 p-4 col-span-2">
              <Sun className="text-amber-500 mb-2" />
              <p className="text-sm text-ink-400">Solar suitability</p>
              <p className="text-xl font-semibold">Good — ~5.2 yr payback</p>
            </div>
          </div>
        </div>
      </section>

      {/* Problem */}
      <section className="max-w-5xl mx-auto px-4 lg:px-6 py-12 text-center">
        <h2 className="text-2xl font-semibold">Pakistani households deserve better than confusing paper bills</h2>
        <p className="text-ink-400 mt-3">
          Slab-based tariffs, provider-specific billing, and frequent load-shedding make it hard to
          know where your money is going — or whether solar is actually worth it for you.
        </p>
      </section>

      {/* Features */}
      <section id="features" className="max-w-7xl mx-auto px-4 lg:px-6 py-14">
        <h2 className="text-2xl font-semibold text-center mb-10">Everything you need in one place</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {features.map((f) => (
            <div key={f.title} className="card">
              <div className="h-10 w-10 rounded-lg bg-brand-50 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 dark:text-brand-300 mb-3">
                <f.icon size={20} />
              </div>
              <h3 className="font-semibold">{f.title}</h3>
              <p className="text-sm text-ink-400 mt-1">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="ai-advisor" className="max-w-7xl mx-auto px-4 lg:px-6 py-10">
        <div className="card lg:flex items-center justify-between gap-8">
          <div>
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Sparkles className="text-brand-500" /> AI Energy Advisor
            </h3>
            <p className="text-ink-400 mt-2 max-w-xl">
              Recommendations are grounded in your own bills, energy records, and appliances —
              not generic tips. If the AI service is ever unavailable, EcoVolt automatically falls
              back to a transparent rule-based engine so you always get useful advice.
            </p>
          </div>
          <Link to="/register" className="btn-primary mt-4 lg:mt-0 shrink-0">Try it free</Link>
        </div>
      </section>

      <section id="solar" className="max-w-7xl mx-auto px-4 lg:px-6 py-10">
        <div className="card">
          <h3 className="text-xl font-semibold flex items-center gap-2"><Sun className="text-amber-500" /> Solar Suitability Checker</h3>
          <p className="text-ink-400 mt-2 max-w-2xl">
            Enter your city, roof area, and usage, and get a system size, panel count, cost estimate,
            and payback period — with every assumption shown clearly, not hidden behind a black box.
          </p>
        </div>
      </section>

      <section id="pakistan" className="max-w-7xl mx-auto px-4 lg:px-6 py-14">
        <div className="card bg-ink-800 text-white border-none">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="text-brand-400" />
            <h3 className="text-xl font-semibold">Built around how Pakistan actually bills electricity</h3>
          </div>
          <p className="text-ink-100/70 max-w-2xl">
            Configurable for K-Electric, LESCO, IESCO, MEPCO, PESCO, FESCO, GEPCO, HESCO, SEPCO
            and QESCO — because your household's bill doesn't look like anyone else's.
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 lg:px-6 py-16 text-center">
        <h2 className="text-2xl font-semibold">Start understanding your electricity bill today</h2>
        <Link to="/register" className="btn-primary inline-flex mt-6">
          Create your free account <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
}
