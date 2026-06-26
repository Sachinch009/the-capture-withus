import { useState } from "react";
import { Phone, Instagram, MapPin, CheckCircle, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { API_BASE, EVENT_TYPES, EMPTY_FORM } from "../data/constants";

export default function CallbackPage({ setCurrentPage }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => {
      const updated = { ...prev, [name]: value };
      // Auto-set end date to match start date if end date is empty
      if (name === "eventStartDate" && !prev.eventEndDate) {
        updated.eventEndDate = value;
      }
      return updated;
    });
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();

    // Validations
    if (!form.name || !form.phone || !form.eventType || !form.eventStartDate || !form.eventEndDate || !form.location) {
      toast.error("Please fill in all required fields marked with *");
      return;
    }

    const start = new Date(form.eventStartDate);
    const end = new Date(form.eventEndDate);
    if (end < start) {
      toast.error("Event end date cannot be earlier than the start date.");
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
        toast.success("Callback request submitted successfully!");
        setForm(EMPTY_FORM);
      } else {
        toast.error(data.message || "Failed to submit request. Please try again.");
      }
    } catch (err) {
      console.error(err);
      toast.error("Could not connect to the database. Please try contacting via WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 min-h-[calc(100vh-80px)] grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
      {/* About Studio Panel */}
      <div className="lg:col-span-5 flex flex-col gap-8 text-left bg-[#111119] border border-[rgba(232,160,32,0.08)] p-6 sm:p-10 rounded-[32px]">
        <div>
          <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">The Capture Studio</span>
          <h2 className="font-['Barlow_Condensed'] text-4xl font-extrabold uppercase text-[#f0ede8] mt-2">
            Let's Connect
          </h2>
          <p className="text-sm text-[#8a8aa0] leading-relaxed mt-4">
            Based in the heritage city of Mathura, Uttar Pradesh, The Capture With Us is a creative photography and videography studio serving couples, families, and event planners. We specialize in wedding films, pre-wedding sessions, birthday and event coverage, and digital marketing for growing brands.
          </p>
        </div>

        <div className="flex flex-col gap-5 border-t border-[rgba(232,160,32,0.1)] pt-6">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#e8a020]/10 flex items-center justify-center text-[#e8a020] flex-shrink-0">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8a8aa0]">Direct Call</span>
              <a href="tel:+917579595048" className="text-sm font-semibold text-[#f0ede8] hover:text-[#e8a020] transition-colors">
                +91 75795 95048
              </a>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-[#e8a020]/10 flex items-center justify-center text-[#e8a020] flex-shrink-0">
              <Instagram className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8a8aa0]">Direct Message</span>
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
            <div className="w-10 h-10 rounded-xl bg-[#e8a020]/10 flex items-center justify-center text-[#e8a020] flex-shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#8a8aa0]">Base Studio</span>
              <span className="text-sm text-[#f0ede8]">
                Mathura, Uttar Pradesh, India
              </span>
            </div>
          </div>
        </div>

        <div className="border-t border-[rgba(232,160,32,0.1)] pt-6 bg-[#07070c]/30 p-4 rounded-xl">
          <span className="block text-xs font-bold text-[#e8a020] uppercase tracking-wider">Callback Policy</span>
          <p className="text-xs text-[#8a8aa0] leading-relaxed mt-2">
            We review submission dates, confirm availability in our agency schedule, and contact you back via Phone or WhatsApp within 24 hours with a custom estimate.
          </p>
        </div>
      </div>

      {/* Callback Form Panel */}
      <div className="lg:col-span-7 bg-[#111119] border border-[rgba(232,160,32,0.08)] p-6 sm:p-10 rounded-[32px] text-left">
        {success ? (
          <div className="flex flex-col items-center text-center py-12 gap-5">
            <div className="w-20 h-20 rounded-full bg-[#e8a020]/10 flex items-center justify-center text-[#e8a020] border-2 border-[#e8a020]/30 animate-pulse">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="font-['Barlow_Condensed'] text-3xl font-extrabold uppercase text-[#f0ede8]">
              Request Received!
            </h3>
            <p className="text-sm text-[#8a8aa0] max-w-sm leading-relaxed">
              Thank you for contacting The Capture With Us. Your request has been received successfully, and our team will review your details and get in touch with you shortly.
            </p>
            <button
              onClick={() => { setSuccess(false); setCurrentPage("home"); }}
              className="mt-4 px-6 py-2.5 rounded-full border border-[#e8a020]/30 text-sm font-semibold hover:text-[#e8a020] hover:border-[#e8a020] transition-all cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <span className="text-xs font-semibold text-[#e8a020] tracking-widest uppercase">Booking Inquiry</span>
              <h2 className="font-['Barlow_Condensed'] text-3xl font-extrabold uppercase text-[#f0ede8] mt-1">
                Request a Callback
              </h2>
              <p className="text-xs text-[#8a8aa0] mt-1">
                Provide your details below to schedule a phone consultation or reserve dates.
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="flex flex-col gap-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleInputChange}
                    required
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Phone Number *</label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleInputChange}
                    required
                    placeholder="+91 99999 99999"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleInputChange}
                    placeholder="yourname@gmail.com (Optional)"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Required Service *</label>
                  <select
                    name="eventType"
                    value={form.eventType}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm cursor-pointer"
                  >
                    <option value="" className="bg-[#111119]">Select a shoot craft...</option>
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
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Event Start Date *</label>
                  <input
                    type="date"
                    name="eventStartDate"
                    value={form.eventStartDate}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm [color-scheme:dark]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Event End Date *</label>
                  <input
                    type="date"
                    name="eventEndDate"
                    value={form.eventEndDate}
                    onChange={handleInputChange}
                    required
                    min={form.eventStartDate}
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm [color-scheme:dark]"
                  />
                </div>
              </div>
              <span className="text-[10px] text-[#8a8aa0] -mt-3">
                For single-day shoots, choose matching dates. For multiple days, set start and end dates.
              </span>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Location / Venue *</label>
                  <input
                    type="text"
                    name="location"
                    value={form.location}
                    onChange={handleInputChange}
                    required
                    placeholder="e.g. Mathura, Vrindavan, Delhi NCR"
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Preferred Calling Time (Optional)</label>
                  <select
                    name="preferredTime"
                    value={form.preferredTime || ""}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] focus:outline-none focus:border-[#e8a020] transition-colors text-sm cursor-pointer"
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
                <label className="block text-xs font-semibold uppercase text-[#8a8aa0] tracking-wider mb-2">Shoot Details & Notes</label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="Tell us about the setup, expected guest counts, styling vibe..."
                  className="w-full px-4 py-3 rounded-xl bg-[#07070c] border border-[rgba(232,160,32,0.12)] text-[#f0ede8] placeholder-[#5a5a6a] focus:outline-none focus:border-[#e8a020] transition-colors text-sm resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-sm hover:shadow-xl hover:shadow-[#e8a020]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed uppercase tracking-wider mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Inquiry...
                  </>
                ) : (
                  "Request Callback"
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}