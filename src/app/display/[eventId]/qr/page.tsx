import { QRDisplay } from "@/components/display/QRDisplay";
import { data } from "@/lib/data";
import { appUrl } from "@/lib/utils";
import { toQrDataUrl } from "@/lib/qr";

export default async function DisplayQrPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = await params;
  const event = (await data.getEvent(eventId)) || (await data.getEvents())[0];
  const joinUrl = `${appUrl()}/join/${event.code}`;
  const qrDataUrl = await toQrDataUrl(joinUrl);
  return <QRDisplay event={event} qrDataUrl={qrDataUrl} joinUrl={joinUrl} />;
}
