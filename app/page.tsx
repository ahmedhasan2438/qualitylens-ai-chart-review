import { StartTourButton } from "@/components/qualitylens/tour";
import { LinkButton } from "@/components/ui/button";
import { ArrowRight, Workflow } from "lucide-react";

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-20">
      <p className="text-sm font-medium text-teal-700 dark:text-teal-400">Product prototype · Generative AI in quality workflows</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight md:text-5xl">
        AI-assisted chart review for HEDIS care gaps
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
        Providers submit a chart to close an open KED or EED gap. An AI reviewer pulls exact evidence from the chart and
        checks it against the measure logic. A clinician makes the final call, so the gap closes or stays open for the year.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <StartTourButton>Start the 2-minute guided demo</StartTourButton>
        <LinkButton href="/login" size="lg" variant="outline">
          Explore on your own <ArrowRight className="size-4" aria-hidden />
        </LinkButton>
        <LinkButton href="/how-it-works" size="lg" variant="ghost">
          <Workflow className="size-4" aria-hidden /> See the end-to-end flow
        </LinkButton>
      </div>
    </div>
  );
}
