import { useState } from "react";
import { Phone, Instagram, MapPin, CheckCircle, Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { API_BASE, EVENT_TYPES, EMPTY_FORM } from "../data/constants";

export default function CallbackPage({ setCurrentPage }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Compute today's date in IST (Asia/Kolkata: UTC+5:30) as YYYY-MM-DD
  const todayStr = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "eventStartDate") {
        if (!prev.eventEndDate || prev.eventEndDate < value) {
          updated.eventEndDate = value;
        }
      }
      return updated;
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.phone || !form.eventType || !form.eventStartDate || !form.eventEndDate || !form.location) {
      toast.error("Please fill in all required fields marked with *");
      return;
    }

    if (form.eventStartDate < todayStr) {
      toast.error("Project start date cannot be in the past. Please select today or a future date.");
      return;
    }

    if (form.eventEndDate < form.eventStartDate) {
      toast.error("Project end date cannot be earlier than start date.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/callback`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        toast.success("Enquiry submitted successfully!");
        if (data.emailNotification && !data.emailNotification.sent) {
          console.warn("[Callback Notification]", data.emailNotification.reason);
        }
        setForm(EMPTY_FORM);
      } else {
        toast.error(data.message || "Failed to submit enquiry. Please try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not connect to server. Please contact directly via WhatsApp or Phone.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 md:py-10 grid lg:grid-cols-12 gap-6 lg:gap-8 items-start">
      {/* Agency Identity Panel */}
      <div className="lg:col-span-5 flex flex-col gap-8 text-left bg-[#0e0e18] border border-white/[0.03] p-5 sm:p-7 rounded-2xl">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#e8a020]/25 bg-[#e8a020]/[0.06] text-[#e8a020] text-xs font-bold tracking-widest uppercase mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            <span>THE CAPTURE WITH US</span>
          </div>
          <h1 className="font-['Outfit'] text-3xl sm:text-4xl font-bold text-[#f0ede8] tracking-tight leading-tight">
            Let's Discuss Your Project
          </h1>
          <p className="text-sm text-[#8a8aa0] leading-relaxed mt-4">
            The Capture With Us is a creative agency based in Mathura, Uttar Pradesh. We offer photography, videography, event coverage, event management, digital marketing, social media management, and website and app development services.
          </p>
        </div>

        <div className="flex flex-col gap-5 border-t border-white/[0.03] pt-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#e8a020]/10 border border-[#e8a020]/20 flex items-center justify-center text-[#e8a020] flex-shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8a8aa0]">PHONE</span>
              <a href="tel:+917579595048" className="text-sm font-semibold text-[#f0ede8] hover:text-[#e8a020] transition-colors">
                +91 75795 95048
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#e8a020]/10 border border-[#e8a020]/20 flex items-center justify-center text-[#e8a020] flex-shrink-0">
              <Instagram className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8a8aa0]">INSTAGRAM</span>
              <a
                href="https://www.instagram.com/the_capture_withus"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-semibold text-[#f0ede8] hover:text-[#e8a020] transition-colors"
              >
                @the_capture_withus
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#e8a020]/10 border border-[#e8a020]/20 flex items-center justify-center text-[#e8a020] flex-shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8a8aa0]">LOCATION</span>
              <span className="text-sm text-[#f0ede8] block">
                Mathura, Uttar Pradesh, India
              </span>
              <span className="text-[11px] text-[#8a8aa0] block mt-0.5">Projects accepted across India, subject to availability.</span>
            </div>
          </div>
        </div>

        <div className="border-t border-white/[0.03] pt-5 bg-white/[0.015] p-4 rounded-2xl border border-white/[0.04]">
          <span className="block text-xs font-bold text-[#e8a020] uppercase tracking-wider">PROJECT ENQUIRIES</span>
          <p className="text-xs text-[#8a8aa0] leading-relaxed mt-1.5">
            Share your requirements with us. Our team will review your enquiry and contact you to discuss the project, availability, and estimated cost.
          </p>
        </div>
      </div>

      {/* Inquiry Form Panel */}
      <div className="lg:col-span-7 bg-[#0e0e18] border border-white/[0.03] p-6 sm:p-10 rounded-[32px] text-left">
        {success ? (
          <div className="flex flex-col items-center text-center py-12 gap-5">
            <div className="w-20 h-20 rounded-full bg-[#e8a020]/10 flex items-center justify-center text-[#e8a020] border-2 border-[#e8a020]/30 animate-pulse">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-[#f0ede8] tracking-tight">
              Enquiry Submitted
            </h3>
            <p className="text-sm text-[#8a8aa0] max-w-sm leading-relaxed">
              Thank you for reaching out to The Capture With Us. Our team will review your enquiry and get in touch with you shortly.
            </p>
            <button
              onClick={() => { setSuccess(false); setCurrentPage("home"); }}
              className="mt-4 px-6 py-2.5 rounded-full border border-[#e8a020]/30 text-xs font-bold uppercase tracking-wider hover:text-[#e8a020] hover:border-[#e8a020] transition-all cursor-pointer"
            >
              Return to Website
            </button>
          </div>
        ) : (
          <>
            <div className="mb-5">
              <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">PROJECT ENQUIRY</span>
              <h2 className="font-['Outfit'] text-2xl sm:text-3xl font-bold text-[#f0ede8] tracking-tight mt-1">
                Tell Us About Your Project
              </h2>
              <p className="text-xs text-[#8a8aa0] mt-1">
                Fill in the details below, and our team will get in touch with you.
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">FULL NAME *</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">PHONE / WHATSAPP NUMBER *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    required
                    placeholder="Enter your phone number"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    placeholder="name@example.com"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">SERVICE REQUIRED *</label>
                  <select
                    name="eventType"
                    value={form.eventType}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm cursor-pointer"
                  >
                    <option value="" className="bg-[#111119]">Select a service</option>
                    {EVENT_TYPES.map((type) => (
                      <option key={type} value={type} className="bg-[#111119]">
                        {type}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">PROJECT START DATE *</label>
                  <input
                    type="date"
                    name="eventStartDate"
                    value={form.eventStartDate}
                    onChange={handleInputChange}
                    required
                    min={todayStr}
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">PROJECT END DATE *</label>
                  <input
                    type="date"
                    name="eventEndDate"
                    value={form.eventEndDate}
                    onChange={handleInputChange}
                    required
                    min={form.eventStartDate || todayStr}
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm [color-scheme:dark]"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">EVENT LOCATION *</label>
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Mathura, Vrindavan, Delhi"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">PREFERRED CALL TIME</label>
                  <select
                    name="preferredTime"
                    value={form.preferredTime || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm cursor-pointer"
                  >
                    <option value="" className="bg-[#111119]">Anytime (No Preference)</option>
                    <option value="Morning (9:00 AM – 12:00 PM)" className="bg-[#111119]">Morning (9:00 AM – 12:00 PM)</option>
                    <option value="Afternoon (12:00 PM – 4:00 PM)" className="bg-[#111119]">Afternoon (12:00 PM – 4:00 PM)</option>
                    <option value="Evening (4:00 PM – 7:00 PM)" className="bg-[#111119]">Evening (4:00 PM – 7:00 PM)</option>
                    <option value="Night (7:00 PM – 9:00 PM)" className="bg-[#111119]">Night (7:00 PM – 9:00 PM)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">PROJECT DETAILS</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Tell us about your event, required services, and any specific requirements."
                  className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-white/[0.04] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-xs uppercase tracking-widest hover:shadow-xl hover:shadow-[#e8a020]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    SUBMITTING ENQUIRY...
                  </>
                ) : (
                  "SUBMIT ENQUIRY"
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
