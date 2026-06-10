import { QRDisplay } from "@/components/display/QRDisplay";
import { appUrl } from "@/lib/utils";
import { toQrDataUrl } from "@/lib/qr";
import { store } from "@/lib/store";

export default async function DisplayQrPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = store.getEvent(eventId) || store.events[0];
  const joinUrl = `${appUrl()}/join/${event.code}`;
  const qrDataUrl = await toQrDataUrl(joinUrl);
  return <QRDisplay event={event} qrDataUrl={qrDataUrl} joinUrl={joinUrl} />;
}
