import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Save, Upload, Loader2, Trash2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export default function SettingsManager() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingFavicon, setUploadingFavicon] = useState(false);
  const [uploadingHero1, setUploadingHero1] = useState(false);
  const [uploadingHero2, setUploadingHero2] = useState(false);
  const [uploadingHero3, setUploadingHero3] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const [adminsList, setAdminsList] = useState([]);
  const [newAdmin, setNewAdmin] = useState({ name: "", email: "", password: "" });
  const [creatingAdmin, setCreatingAdmin] = useState(false);

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({ ...prev, name: user.name || "" }));
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    
    if (profileForm.newPassword) {
      if (!profileForm.currentPassword) {
        toast.error("Please enter your current password to change it.");
        return;
      }
      if (profileForm.newPassword !== profileForm.confirmPassword) {
        toast.error("Passwords do not match.");
        return;
      }
    }

    setUpdatingProfile(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: profileForm.name,
          currentPassword: profileForm.currentPassword,
          newPassword: profileForm.newPassword
        }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Profile updated successfully.");
        setProfileForm((prev) => ({
          ...prev,
          currentPassword: "",
          newPassword: "",
          confirmPassword: ""
        }));
        if (refreshUser) {
          await refreshUser();
        }
      } else {
        toast.error(result.message || "Failed to update profile.");
      }
    } catch (err) {
      console.error("Profile update error:", err);
      toast.error("Network error while updating profile.");
    } finally {
      setUpdatingProfile(false);
    }
  };

  const loadAdmins = async () => {
    try {
      const res = await fetch("/api/auth/admins");
      const result = await res.json();
      if (res.ok && result.success) {
        setAdminsList(result.data);
      }
    } catch (err) {
      console.error("Failed to load admins:", err);
    }
  };

  useEffect(() => {
    if (activeTab === "admins") {
      loadAdmins();
    }
  }, [activeTab]);

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!newAdmin.email || !newAdmin.password) {
      toast.error("Please fill in both email and password.");
      return;
    }
    setCreatingAdmin(true);
    try {
      const res = await fetch("/api/auth/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newAdmin),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Admin account created successfully.");
        setNewAdmin({ name: "", email: "", password: "" });
        loadAdmins();
      } else {
        toast.error(result.message || "Failed to create admin.");
      }
    } catch (err) {
      console.error("Create admin error:", err);
      toast.error("Network error while creating admin.");
    } finally {
      setCreatingAdmin(false);
    }
  };

  const handleDeleteAdmin = async (id, email) => {
    if (!window.confirm(`Are you sure you want to revoke admin access for ${email}?`)) {
      return;
    }
    try {
      const res = await fetch(`/api/auth/admins/${id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Admin account access revoked.");
        loadAdmins();
      } else {
        toast.error(result.message || "Failed to delete admin.");
      }
    } catch (err) {
      console.error("Delete admin error:", err);
      toast.error("Network error while revoking admin access.");
    }
  };

  const [form, setForm] = useState({
    business: { name: "", tagline: "", about: "", logo: "", favicon: "", hours: "" },
    contact: { phone: "", whatsapp: "", whatsappMessage: "", email: "", address: "", googleMaps: "" },
    social: { instagram: "", facebook: "", youtube: "", x: "", linkedin: "" },
    seo: { metaTitle: "", metaDescription: "" },
    hero: {
      heading: "",
      subHeading: "",
      image1: "",
      image2: "",
      image3: "",
      stat1Number: "",
      stat1Label: "",
      stat2Number: "",
      stat2Label: "",
      stat3Number: "",
      stat3Label: ""
    },
    footer: { copyright: "", tagline: "" },
    cta: { heading: "", description: "", buttonText: "" },
    featuredCoverage: [],
    whyChooseUs: [],
  });

  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch("/api/settings");
        const result = await res.json();
        if (res.ok && result.success) {
          // Merge defaults in case db values are missing
          const data = result.data;
          setForm({
            business: { ...form.business, ...(data.business || {}) },
            contact: { ...form.contact, ...(data.contact || {}) },
            social: { ...form.social, ...(data.social || {}) },
            seo: { ...form.seo, ...(data.seo || {}) },
            hero: { ...form.hero, ...(data.hero || {}) },
            footer: { ...form.footer, ...(data.footer || {}) },
            cta: { ...form.cta, ...(data.cta || {}) },
            featuredCoverage: data.featuredCoverage || [],
            whyChooseUs: data.whyChooseUs || [],
          });
        } else {
          toast.error("Failed to load settings.");
        }
      } catch (err) {
        console.error("Load settings error:", err);
        toast.error("Network error while loading settings.");
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleChange = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const handleImageUpload = async (e, section, field, setUploadingState) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);

    setUploadingState(true);
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const result = await res.json();
      if (res.ok && result.success) {
        handleChange(section, field, result.data.url);
        toast.success("Image uploaded successfully.");
      } else {
        toast.error(result.message || "Failed to upload image.");
      }
    } catch (err) {
      console.error("Image upload error:", err);
      toast.error("Network error during file upload.");
    } finally {
      setUploadingState(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        toast.success("Settings updated successfully.");
      } else {
        toast.error(result.message || "Failed to update settings.");
      }
    } catch (err) {
      console.error("Update settings error:", err);
      toast.error("Network error while saving settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#e8a020]"></div>
      </div>
    );
  }

  const tabs = [
    { id: "general", label: "General & Branding" },
    { id: "hero-cta", label: "Hero & Call To Action" },
    { id: "featured", label: "Featured Coverage" },
    { id: "why-choose-us", label: "Why Choose Us" },
    { id: "contact-social", label: "Contact & Socials" },
    { id: "seo", label: "SEO Settings" },
    { id: "profile", label: "My Profile" },
    { id: "admins", label: "Admin Accounts" },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div>
        <h1 className="font-['Barlow_Condensed'] text-3xl font-black uppercase text-[#f0ede8]">
          Website Configuration
        </h1>
        <p className="text-sm text-[#8a8aa0] mt-1">
          Manage headers, branding, contact details, social links, and SEO defaults.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/[0.04] gap-2 overflow-x-auto pb-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-3 rounded-t-xl text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === tab.id
                ? "border-b-2 border-[#e8a020] text-[#e8a020] bg-[#e8a020]/[0.02]"
                : "text-[#8a8aa0] hover:text-[#f0ede8]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 bg-[#0e0e18]/80 border border-white/[0.04] p-5 sm:p-8 rounded-3xl">
        
        {/* Tab 1: General & Branding */}
        {activeTab === "general" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2">
              <h2 className="text-base font-bold text-[#f0ede8] mb-4">Business Profile</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Agency Name</label>
              <input
                type="text"
                value={form.business.name}
                onChange={(e) => handleChange("business", "name", e.target.value)}
                className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Tagline</label>
              <input
                type="text"
                value={form.business.tagline}
                onChange={(e) => handleChange("business", "tagline", e.target.value)}
                className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">About Agency</label>
              <textarea
                rows="4"
                value={form.business.about}
                onChange={(e) => handleChange("business", "about", e.target.value)}
                className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Business Hours</label>
              <input
                type="text"
                value={form.business.hours}
                onChange={(e) => handleChange("business", "hours", e.target.value)}
                placeholder="e.g., Mon–Sun: 9:00 AM – 8:00 PM"
                className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
              />
            </div>
            <div className="hidden md:block" />

            <div className="md:col-span-2 border-t border-white/[0.04] pt-6 mt-2">
              <h2 className="text-base font-bold text-[#f0ede8] mb-4">Branding Assets</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Agency Logo</label>
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  value={form.business.logo}
                  onChange={(e) => handleChange("business", "logo", e.target.value)}
                  className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  placeholder="https://..."
                />
                <label className="px-4 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                  {uploadingLogo ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload Image
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "business", "logo", setUploadingLogo)}
                  />
                </label>
              </div>
              {/* Upload helper text — display only, no validation enforced */}
              <div className="mt-3 p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl space-y-1.5">
                <p className="text-[11px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Supported Formats</p>
                <p className="text-[11px] text-[#8a8aa0]">PNG &nbsp;·&nbsp; SVG <span className="text-[#e8a020]/70">(Preferred)</span> &nbsp;·&nbsp; WebP</p>
                <p className="text-[11px] font-semibold text-[#8a8aa0] uppercase tracking-wider mt-2">Recommendations</p>
                <ul className="text-[11px] text-[#8a8aa0] space-y-0.5 list-none">
                  <li>· Transparent background preferred</li>
                  <li>· Height: 60–120 px (width scales automatically)</li>
                  <li>· Maximum file size: 2 MB</li>
                </ul>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Favicon Icon (SVG/PNG)</label>
              <div className="flex gap-4 items-center">
                <input
                  type="text"
                  value={form.business.favicon}
                  onChange={(e) => handleChange("business", "favicon", e.target.value)}
                  className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  placeholder="https://..."
                />
                <label className="px-4 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                  {uploadingFavicon ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  Upload Icon
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "business", "favicon", setUploadingFavicon)}
                  />
                </label>
              </div>
              {/* Upload helper text — display only, no validation enforced */}
              <div className="mt-3 p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl space-y-1.5">
                <p className="text-[11px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Supported Formats</p>
                <p className="text-[11px] text-[#8a8aa0]">SVG <span className="text-[#e8a020]/70">(Preferred)</span> &nbsp;·&nbsp; PNG</p>
                <p className="text-[11px] font-semibold text-[#8a8aa0] uppercase tracking-wider mt-2">Recommendations</p>
                <ul className="text-[11px] text-[#8a8aa0] space-y-0.5 list-none">
                  <li>· Square icon</li>
                  <li>· Minimum size: 256 × 256 px</li>
                  <li>· Maximum file size: 512 KB</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Hero & CTA */}
        {activeTab === "hero-cta" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <h2 className="text-base font-bold text-[#f0ede8] mb-4">Hero Section Text</h2>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Hero Main Heading</label>
                <input
                  type="text"
                  value={form.hero.heading}
                  onChange={(e) => handleChange("hero", "heading", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Hero Subheading</label>
                <textarea
                  rows="3"
                  value={form.hero.subHeading}
                  onChange={(e) => handleChange("hero", "subHeading", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/[0.04] pt-6">
              <div className="md:col-span-3">
                <h2 className="text-base font-bold text-[#f0ede8] mb-1">Hero Collage Images</h2>
                <p className="text-xs text-[#8a8aa0] mb-4">Upload custom images to replace the 3 images displayed below the navigation bar.</p>
              </div>

              {/* Image 1 */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Image 1 (Wedding Day / Main)</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="text"
                    value={form.hero.image1}
                    onChange={(e) => handleChange("hero", "image1", e.target.value)}
                    className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="https://..."
                  />
                  <label className="px-4 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                    {uploadingHero1 ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "hero", "image1", setUploadingHero1)}
                    />
                  </label>
                </div>
              </div>

              {/* Image 2 */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Image 2 (Pre-Wedding)</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="text"
                    value={form.hero.image2}
                    onChange={(e) => handleChange("hero", "image2", e.target.value)}
                    className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="https://..."
                  />
                  <label className="px-4 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                    {uploadingHero2 ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "hero", "image2", setUploadingHero2)}
                    />
                  </label>
                </div>
              </div>

              {/* Image 3 */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Image 3 (Events)</label>
                <div className="flex gap-4 items-center">
                  <input
                    type="text"
                    value={form.hero.image3}
                    onChange={(e) => handleChange("hero", "image3", e.target.value)}
                    className="flex-1 px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="https://..."
                  />
                  <label className="px-4 py-3.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap">
                    {uploadingHero3 ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e, "hero", "image3", setUploadingHero3)}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/[0.04] pt-6">
              <div className="md:col-span-3">
                <h2 className="text-base font-bold text-[#f0ede8] mb-1">Hero Section Statistics</h2>
                <p className="text-xs text-[#8a8aa0] mb-4">Update the stats counters and labels shown at the bottom of the hero text.</p>
              </div>

              {/* Stat 1 */}
              <div className="p-5 bg-[#07070c]/50 border border-white/[0.04] rounded-2xl space-y-4">
                <h3 className="text-xs font-bold text-[#e8a020] uppercase tracking-wider">Statistic 1</h3>
                <div>
                  <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Number / Value (e.g. 150+)</label>
                  <input
                    type="text"
                    value={form.hero.stat1Number}
                    onChange={(e) => handleChange("hero", "stat1Number", e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                    placeholder="150+"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Label (e.g. Shoots Delivered)</label>
                  <input
                    type="text"
                    value={form.hero.stat1Label}
                    onChange={(e) => handleChange("hero", "stat1Label", e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                    placeholder="Shoots Delivered"
                  />
                </div>
              </div>

              {/* Stat 2 */}
              <div className="p-5 bg-[#07070c]/50 border border-white/[0.04] rounded-2xl space-y-4">
                <h3 className="text-xs font-bold text-[#e8a020] uppercase tracking-wider">Statistic 2</h3>
                <div>
                  <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Number / Value (e.g. 50+)</label>
                  <input
                    type="text"
                    value={form.hero.stat2Number}
                    onChange={(e) => handleChange("hero", "stat2Number", e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                    placeholder="50+"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Label (e.g. Happy Clients)</label>
                  <input
                    type="text"
                    value={form.hero.stat2Label}
                    onChange={(e) => handleChange("hero", "stat2Label", e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                    placeholder="Happy Clients"
                  />
                </div>
              </div>

              {/* Stat 3 */}
              <div className="p-5 bg-[#07070c]/50 border border-white/[0.04] rounded-2xl space-y-4">
                <h3 className="text-xs font-bold text-[#e8a020] uppercase tracking-wider">Statistic 3</h3>
                <div>
                  <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Number / Value (e.g. 2+ Yrs)</label>
                  <input
                    type="text"
                    value={form.hero.stat3Number}
                    onChange={(e) => handleChange("hero", "stat3Number", e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                    placeholder="2+ Yrs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Label (e.g. In The Field)</label>
                  <input
                    type="text"
                    value={form.hero.stat3Label}
                    onChange={(e) => handleChange("hero", "stat3Label", e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                    placeholder="In The Field"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/[0.04] pt-6">
              <div className="md:col-span-2">
                <h2 className="text-base font-bold text-[#f0ede8] mb-4">Call To Action (CTA) Section</h2>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">CTA Heading</label>
                <input
                  type="text"
                  value={form.cta.heading}
                  onChange={(e) => handleChange("cta", "heading", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">CTA Description</label>
                <textarea
                  rows="3"
                  value={form.cta.description}
                  onChange={(e) => handleChange("cta", "description", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">CTA Button Text</label>
                <input
                  type="text"
                  value={form.cta.buttonText}
                  onChange={(e) => handleChange("cta", "buttonText", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/[0.04] pt-6">
              <div className="md:col-span-2">
                <h2 className="text-base font-bold text-[#f0ede8] mb-4">Footer Configuration</h2>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Footer Tagline</label>
                <input
                  type="text"
                  value={form.footer.tagline}
                  onChange={(e) => handleChange("footer", "tagline", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Copyright Text</label>
                <input
                  type="text"
                  value={form.footer.copyright}
                  onChange={(e) => handleChange("footer", "copyright", e.target.value)}
                  placeholder="Use {year} for dynamic current year"
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab: Featured Coverage */}
        {activeTab === "featured" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#f0ede8] mb-1">Featured Coverage Management</h2>
              <p className="text-xs text-[#8a8aa0]">Add, edit, or delete artists and political figures showcased on the homepage.</p>
            </div>

            <div className="space-y-4">
              {(!form.featuredCoverage || form.featuredCoverage.length === 0) ? (
                <div className="text-center py-8 bg-white/[0.01] border border-white/[0.04] rounded-2xl">
                  <p className="text-xs text-[#8a8aa0]">No featured artists/clients configured. Falling back to static defaults.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(prev => ({
                        ...prev,
                        featuredCoverage: [
                          { name: "Yogi Adityanath ji", image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop&q=80" },
                          { name: "Hema Malini", image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&h=100&fit=crop&q=80" },
                          { name: "Kanhaiya Mittal", image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=100&h=100&fit=crop&q=80" },
                          { name: "Simar Kaur", image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=100&h=100&fit=crop&q=80" }
                        ]
                      }));
                    }}
                    className="mt-3 px-4 py-2 bg-[#e8a020]/10 border border-[#e8a020]/20 hover:bg-[#e8a020]/15 text-[#e8a020] rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Load Default List
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {form.featuredCoverage.map((artist, index) => (
                    <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-[#07070c]/50 border border-white/[0.04] rounded-2xl">
                      <div className="w-12 h-12 rounded-full overflow-hidden border border-white/[0.08] shrink-0 bg-[#07070c]">
                        {artist.image ? (
                          <img src={artist.image} alt={artist.name || "Preview"} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-[#8a8aa0]">N/A</div>
                        )}
                      </div>

                      <div className="flex-1 w-full space-y-1">
                         <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Artist / Client Name</label>
                         <input
                           type="text"
                           value={artist.name}
                           onChange={(e) => {
                             const updated = [...form.featuredCoverage];
                             updated[index].name = e.target.value;
                             setForm(prev => ({ ...prev, featuredCoverage: updated }));
                           }}
                           className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                           placeholder="e.g. Yogi Adityanath ji"
                         />
                      </div>

                      <div className="flex-1 w-full space-y-1">
                         <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Image URL</label>
                         <div className="flex gap-2">
                           <input
                             type="text"
                             value={artist.image}
                             onChange={(e) => {
                               const updated = [...form.featuredCoverage];
                               updated[index].image = e.target.value;
                               setForm(prev => ({ ...prev, featuredCoverage: updated }));
                             }}
                             className="flex-1 px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                             placeholder="https://..."
                           />
                           <label className="px-3 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-[10px] font-semibold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap">
                             <Upload className="w-3 h-3" />
                             Upload
                             <input
                               type="file"
                               className="hidden"
                               accept="image/*"
                               onChange={async (e) => {
                                 const file = e.target.files[0];
                                 if (!file) return;
                                 if (!file.type.startsWith("image/")) {
                                   toast.error("Only image files are allowed.");
                                   return;
                                 }
                                 const formData = new FormData();
                                 formData.append("image", file);
                                 const loadingToast = toast.loading("Uploading headshot...");
                                 try {
                                   const res = await fetch("/api/upload", { method: "POST", body: formData });
                                   const result = await res.json();
                                   if (res.ok && result.success) {
                                     const updated = [...form.featuredCoverage];
                                     updated[index].image = result.data.url;
                                     setForm(prev => ({ ...prev, featuredCoverage: updated }));
                                     toast.success("Uploaded successfully.", { id: loadingToast });
                                   } else {
                                     toast.error(result.message || "Failed.", { id: loadingToast });
                                   }
                                 } catch (err) {
                                   console.error(err);
                                   toast.error("Upload error.", { id: loadingToast });
                                 }
                               }}
                             />
                           </label>
                         </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const updated = form.featuredCoverage.filter((_, i) => i !== index);
                          setForm(prev => ({ ...prev, featuredCoverage: updated }));
                        }}
                        className="p-3 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-xl border border-red-500/20 transition-colors self-end sm:self-center cursor-pointer"
                        title="Remove artist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm(prev => ({
                      ...prev,
                      featuredCoverage: [...(prev.featuredCoverage || []), { name: "", image: "" }]
                    }));
                  }}
                  className="px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold cursor-pointer transition-colors text-[#f0ede8]"
                >
                  + Add Artist / Client
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab: Why Choose Us */}
        {activeTab === "why-choose-us" && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-[#f0ede8] mb-1">Why Choose Us Pillars</h2>
              <p className="text-xs text-[#8a8aa0]">Add, edit, or delete the business pillars shown on the homepage.</p>
            </div>

            <div className="space-y-4">
              {(!form.whyChooseUs || form.whyChooseUs.length === 0) ? (
                <div className="text-center py-8 bg-white/[0.01] border border-white/[0.04] rounded-2xl">
                  <p className="text-xs text-[#8a8aa0]">No business pillars configured. Falling back to static defaults.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setForm(prev => ({
                        ...prev,
                        whyChooseUs: [
                          { iconEmoji: "⭐", title: "Experienced Team", desc: "A skilled team with extensive experience across weddings, celebrations, live events, and brand projects, committed to delivering exceptional results with every assignment." },
                          { iconEmoji: "📷", title: "Professional Photography & Films", desc: "High-quality photography and cinematic videography powered by professional equipment, creative direction, and meticulous post-production." },
                          { iconEmoji: "⚡", title: "Fast Turnaround & Reliable Delivery", desc: "Efficient workflows ensure timely delivery of photos, films, and creative assets without compromising quality or attention to detail." },
                          { iconEmoji: "📍", title: "Available Across Uttar Pradesh & Beyond", desc: "Based in Mathura and available for projects across Pan India, bringing professional coverage wherever your event or campaign takes place." }
                        ]
                      }));
                    }}
                    className="mt-3 px-4 py-2 bg-[#e8a020]/10 border border-[#e8a020]/25 hover:bg-[#e8a020]/15 text-[#e8a020] rounded-xl text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Load Default Pillars
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {form.whyChooseUs.map((item, index) => (
                    <div key={index} className="flex flex-col gap-4 p-4 bg-[#07070c]/50 border border-white/[0.04] rounded-2xl relative">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = form.whyChooseUs.filter((_, i) => i !== index);
                          setForm(prev => ({ ...prev, whyChooseUs: updated }));
                        }}
                        className="absolute top-4 right-4 p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg border border-red-500/20 transition-colors cursor-pointer"
                        title="Remove pillar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-2 space-y-1">
                          <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Emoji Icon</label>
                          <input
                            type="text"
                            value={item.iconEmoji}
                            onChange={(e) => {
                              const updated = [...form.whyChooseUs];
                              updated[index].iconEmoji = e.target.value;
                              setForm(prev => ({ ...prev, whyChooseUs: updated }));
                            }}
                            className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none text-center"
                            placeholder="e.g. ⭐"
                          />
                        </div>

                        <div className="md:col-span-10 space-y-1">
                          <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Pillar Title</label>
                          <input
                            type="text"
                            value={item.title}
                            onChange={(e) => {
                              const updated = [...form.whyChooseUs];
                              updated[index].title = e.target.value;
                              setForm(prev => ({ ...prev, whyChooseUs: updated }));
                            }}
                            className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none"
                            placeholder="e.g. Experienced Team"
                          />
                        </div>

                        <div className="md:col-span-12 space-y-1">
                          <label className="block text-[10px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Description</label>
                          <textarea
                            rows="2"
                            value={item.desc}
                            onChange={(e) => {
                              const updated = [...form.whyChooseUs];
                              updated[index].desc = e.target.value;
                              setForm(prev => ({ ...prev, whyChooseUs: updated }));
                            }}
                            className="w-full px-4 py-2.5 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-xs text-[#f0ede8] outline-none resize-none"
                            placeholder="Pillar details..."
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-between items-center pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setForm(prev => ({
                      ...prev,
                      whyChooseUs: [...(prev.whyChooseUs || []), { iconEmoji: "⭐", title: "", desc: "" }]
                    }));
                  }}
                  className="px-4 py-2.5 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] rounded-xl text-xs font-semibold cursor-pointer transition-colors text-[#f0ede8]"
                >
                  + Add New Pillar
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Contact & Socials */}
        {activeTab === "contact-social" && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <h2 className="text-base font-bold text-[#f0ede8] mb-4">Contact Information</h2>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Phone Number</label>
                <input
                  type="text"
                  value={form.contact.phone}
                  onChange={(e) => handleChange("contact", "phone", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">WhatsApp Number (e.g. 919999999999)</label>
                <input
                  type="text"
                  value={form.contact.whatsapp}
                  onChange={(e) => handleChange("contact", "whatsapp", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">WhatsApp Default Chat Message</label>
                <textarea
                  rows="3"
                  value={form.contact.whatsappMessage}
                  onChange={(e) => handleChange("contact", "whatsappMessage", e.target.value)}
                  placeholder="e.g. Hi! I visited your website and would like to know more about your services."
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Email Address</label>
                <input
                  type="email"
                  value={form.contact.email}
                  onChange={(e) => handleChange("contact", "email", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Studio Address</label>
                <input
                  type="text"
                  value={form.contact.address}
                  onChange={(e) => handleChange("contact", "address", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Google Maps Embed link</label>
                <input
                  type="text"
                  value={form.contact.googleMaps}
                  onChange={(e) => handleChange("contact", "googleMaps", e.target.value)}
                  placeholder="https://www.google.com/maps/embed?..."
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-white/[0.04] pt-6">
              <div className="md:col-span-2">
                <h2 className="text-base font-bold text-[#f0ede8] mb-4">Social Media Handles (URLs)</h2>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Instagram Profile</label>
                <input
                  type="text"
                  value={form.social.instagram}
                  onChange={(e) => handleChange("social", "instagram", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Facebook Page</label>
                <input
                  type="text"
                  value={form.social.facebook}
                  onChange={(e) => handleChange("social", "facebook", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">YouTube Channel</label>
                <input
                  type="text"
                  value={form.social.youtube}
                  onChange={(e) => handleChange("social", "youtube", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">X / Twitter</label>
                <input
                  type="text"
                  value={form.social.x}
                  onChange={(e) => handleChange("social", "x", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">LinkedIn Page</label>
                <input
                  type="text"
                  value={form.social.linkedin}
                  onChange={(e) => handleChange("social", "linkedin", e.target.value)}
                  className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: SEO Settings */}
        {activeTab === "seo" && (
          <div className="grid grid-cols-1 gap-6">
            <div>
              <h2 className="text-base font-bold text-[#f0ede8] mb-4">Metadata Settings</h2>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Meta Title</label>
              <input
                type="text"
                value={form.seo.metaTitle}
                onChange={(e) => handleChange("seo", "metaTitle", e.target.value)}
                className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Meta Description</label>
              <textarea
                rows="4"
                value={form.seo.metaDescription}
                onChange={(e) => handleChange("seo", "metaDescription", e.target.value)}
                className="w-full px-4 py-3 bg-[#07070c] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none resize-none"
              />
            </div>
          </div>
        )}

        {/* Tab 5: Admin Accounts */}
        {activeTab === "admins" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* List existing admins */}
            <div className="lg:col-span-2 space-y-4">
              <h2 className="text-base font-bold text-[#f0ede8]">Active Admin Accounts</h2>
              <div className="space-y-3">
                {adminsList.map((admin) => (
                  <div key={admin._id} className="flex justify-between items-center bg-[#07070c] p-4 rounded-xl border border-white/[0.08]">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#f0ede8] block">{admin.name || admin.email.split('@')[0]}</span>
                        {user && user._id === admin._id && (
                          <span className="px-2 py-0.5 bg-[#e8a020]/15 text-[#e8a020] text-[10px] font-bold rounded-md">You</span>
                        )}
                      </div>
                      <span className="text-[11px] text-[#8a8aa0] block mt-0.5">{admin.email}</span>
                      <span className="text-[9px] text-[#8a8aa0]/60 block mt-1">Created: {new Date(admin.createdAt).toLocaleDateString()}</span>
                    </div>
                    {(!user || user._id !== admin._id) ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteAdmin(admin._id, admin.email)}
                        className="px-3.5 py-2 bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/10 hover:border-red-500/20 text-xs font-bold rounded-lg transition-all cursor-pointer"
                      >
                        Revoke Access
                      </button>
                    ) : (
                      <span className="text-xs text-[#8a8aa0] italic select-none">Active Session</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Create new admin account */}
            <div className="space-y-4 bg-[#07070c] p-6 rounded-2xl border border-white/[0.08] h-fit">
              <h2 className="text-base font-bold text-[#f0ede8]">Create Admin Account</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Full Name</label>
                  <input
                    type="text"
                    value={newAdmin.name}
                    onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })}
                    className="w-full px-4 py-3 bg-[#0a0a12] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="e.g. Ansh Goel"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">New Admin Email</label>
                  <input
                    type="email"
                    value={newAdmin.email}
                    onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })}
                    className="w-full px-4 py-3 bg-[#0a0a12] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="name@example.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Password</label>
                  <input
                    type="password"
                    value={newAdmin.password}
                    onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })}
                    className="w-full px-4 py-3 bg-[#0a0a12] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="••••••••••••"
                  />
                </div>

                <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl space-y-1">
                  <p className="text-[11px] font-semibold text-[#8a8aa0] uppercase tracking-wider">Password Requirements</p>
                  <ul className="text-[11px] text-[#8a8aa0] space-y-0.5">
                    <li>· Minimum 12 characters</li>
                    <li>· At least one uppercase letter</li>
                    <li>· At least one lowercase letter</li>
                    <li>· At least one number</li>
                    <li>· At least one special symbol</li>
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={handleCreateAdmin}
                  disabled={creatingAdmin}
                  className="w-full px-4 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] text-[#07070c] font-bold text-xs rounded-xl transition-all cursor-pointer uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  {creatingAdmin ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: My Profile */}
        {activeTab === "profile" && (
          <div className="max-w-2xl mx-auto space-y-6">
            <div>
              <h2 className="text-lg font-bold text-[#f0ede8]">Update Profile</h2>
              <p className="text-xs text-[#8a8aa0] mt-1">Manage your administrative name and account password.</p>
            </div>

            <div className="space-y-6 bg-[#07070c] p-6 rounded-2xl border border-white/[0.08]">
              {/* Email (Read-Only) */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Email Address (Login Username)</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ""}
                  className="w-full px-4 py-3 bg-white/[0.02] border border-white/[0.04] text-sm text-[#8a8aa0] rounded-xl outline-none select-none cursor-not-allowed"
                />
              </div>

              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-4 py-3 bg-[#0a0a12] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                  placeholder="Your display name"
                />
              </div>

              {/* Password Section */}
              <div className="border-t border-white/[0.04] pt-6 mt-6 space-y-4">
                <h3 className="text-sm font-semibold text-[#f0ede8]">Change Password</h3>
                <p className="text-xs text-[#8a8aa0]">Leave blank if you do not wish to update your password.</p>

                <div>
                  <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Current Password</label>
                  <input
                    type="password"
                    value={profileForm.currentPassword}
                    onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                    className="w-full px-4 py-3 bg-[#0a0a12] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                    placeholder="••••••••••••"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">New Password</label>
                    <input
                      type="password"
                      value={profileForm.newPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                      className="w-full px-4 py-3 bg-[#0a0a12] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                      placeholder="••••••••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#8a8aa0] uppercase tracking-wider mb-2">Confirm New Password</label>
                    <input
                      type="password"
                      value={profileForm.confirmPassword}
                      onChange={(e) => setProfileForm({ ...profileForm, confirmPassword: e.target.value })}
                      className="w-full px-4 py-3 bg-[#0a0a12] border border-white/[0.08] focus:border-[#e8a020]/50 rounded-xl text-sm text-[#f0ede8] outline-none"
                      placeholder="••••••••••••"
                    />
                  </div>
                </div>

                <div className="p-3 bg-white/[0.02] border border-white/[0.04] rounded-xl space-y-1">
                  <p className="text-[11px] font-semibold text-[#8a8aa0] uppercase tracking-wider">New Password Requirements</p>
                  <ul className="text-[11px] text-[#8a8aa0] space-y-0.5">
                    <li>· Minimum 12 characters</li>
                    <li>· At least one uppercase letter</li>
                    <li>· At least one lowercase letter</li>
                    <li>· At least one number</li>
                    <li>· At least one special symbol</li>
                  </ul>
                </div>
              </div>

              {/* Submit Button */}
              <div className="border-t border-white/[0.04] pt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleUpdateProfile}
                  disabled={updatingProfile}
                  className="px-6 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] hover:shadow-[0_0_20px_rgba(232,160,32,0.15)] text-[#07070c] font-bold text-xs uppercase tracking-wider rounded-xl cursor-pointer transition-all duration-300 flex items-center gap-2 disabled:opacity-55"
                >
                  {updatingProfile ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Saving changes...
                    </>
                  ) : (
                    "Update Profile"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Submit Section */}
        {activeTab !== "admins" && activeTab !== "profile" && (
          <div className="border-t border-white/[0.04] pt-6 flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-gradient-to-r from-[#e8a020] to-[#b37010] hover:shadow-[0_0_20px_rgba(232,160,32,0.15)] text-[#07070c] font-bold text-sm rounded-xl cursor-pointer transition-all duration-300 flex items-center gap-2 disabled:opacity-55"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving Changes...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Settings
              </>
            )}
          </button>
        </div>
      )}
    </form>
  </div>
  );
}
