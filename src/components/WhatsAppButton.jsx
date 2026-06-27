import { MessageCircle } from "lucide-react";
export default function WhatsAppButton({ settings }) {
  const whatsapp = settings?.contact?.whatsapp || "917579595048";
  const whatsappMessage = settings?.contact?.whatsappMessage || "Hi! I visited your website and I'm interested in your photography/videography services. Can we discuss?";
  return (
    <a
      href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(whatsappMessage)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-[#25d366] text-white flex items-center justify-center shadow-lg hover:scale-110 hover:shadow-[0_0_20px_rgba(37,211,102,0.4)] transition-all duration-300 group"
      aria-label="Chat on WhatsApp"
    >
      <MessageCircle className="w-6 h-6 group-hover:rotate-12 transition-transform" />
    </a>
  );
}

