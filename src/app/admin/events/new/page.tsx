import { EventCreateForm } from "@/components/admin/EventCreateForm";

export default function NewEventPage() {
  return (
    <main className="safe-area court-lines min-h-screen py-6">
      <section className="mx-auto max-w-3xl rounded border border-white/10 bg-court-ink/90 p-5 shadow-glow">
        <EventCreateForm />
      </section>
    </main>
  );
}
