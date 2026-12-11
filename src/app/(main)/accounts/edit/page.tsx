"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/context/AppContext";
import { UserAvatar } from "@/components/common/UserAvatar";
import { IgSwitch } from "@/components/settings/IgSwitch";
import {
  SettingsDownChevronIcon,
  SettingsCheckIcon,
} from "@/components/icons/SettingsIcons";

type GenderKey = "female" | "male" | "custom" | "prefer_not_to_say";

export default function EditProfilePage() {
  const router = useRouter();
  const { user, authLoading, t, refreshMe } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);

  const [bio, setBio] = useState("");
  const [website, setWebsite] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [showThreadsBadge, setShowThreadsBadge] = useState(true);
  const [isAiProfile, setIsAiProfile] = useState(false);
  const [showAccountSuggestions, setShowAccountSuggestions] = useState(true);
  const [genderKey, setGenderKey] = useState<GenderKey>("prefer_not_to_say");
  const [customGender, setCustomGender] = useState("");
  const [genderModalOpen, setGenderModalOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [initialSnapshot, setInitialSnapshot] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
      return;
    }
    if (user) {
      const nextBio = user.bio || "";
      const nextWebsite = user.website || "";
      const nextThreads = user.showThreadsBadge ?? true;
      const nextAi = user.isAiProfile ?? false;
      const nextSuggestions = user.showAccountSuggestions ?? true;

      let nextGKey: GenderKey = "prefer_not_to_say";
      let nextCustom = "";
      if (user.gender === "female" || user.gender === "女") {
        nextGKey = "female";
      } else if (user.gender === "male" || user.gender === "男") {
        nextGKey = "male";
      } else if (
        !user.gender ||
        user.gender === "prefer_not_to_say" ||
        user.gender === "不想说"
      ) {
        nextGKey = "prefer_not_to_say";
      } else {
        nextGKey = "custom";
        nextCustom = user.gender;
      }

      setBio(nextBio);
      setWebsite(nextWebsite);
      setAvatarUrl(user.avatarUrl || "");
      setShowThreadsBadge(nextThreads);
      setIsAiProfile(nextAi);
      setShowAccountSuggestions(nextSuggestions);
      setGenderKey(nextGKey);
      setCustomGender(nextCustom);

      setInitialSnapshot(
        JSON.stringify({
          bio: nextBio,
          website: nextWebsite,
          showThreadsBadge: nextThreads,
          isAiProfile: nextAi,
          showAccountSuggestions: nextSuggestions,
          genderKey: nextGKey,
          customGender: nextCustom,
        })
      );
    }
  }, [user, authLoading, router]);

  const currentSnapshot = JSON.stringify({
    bio,
    website,
    showThreadsBadge,
    isAiProfile,
    showAccountSuggestions,
    genderKey,
    customGender,
  });

  const isDirty = initialSnapshot !== "" && currentSnapshot !== initialSnapshot;

  const getGenderLabel = () => {
    const g = t.settings.edit;
    if (genderKey === "female") return g.genderFemale;
    if (genderKey === "male") return g.genderMale;
    if (genderKey === "custom") return customGender.trim() || g.genderCustom;
    return g.genderPreferNot;
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("folder", "avatars");
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      if (res.ok) {
        const data = await res.json();
        setAvatarUrl(data.file.url);
        await fetch("/api/users/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ avatarUrl: data.file.url }),
        });
        await refreshMe();
      }
    } finally {
      setUploadingAvatar(false);
      e.target.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      const genderValue =
        genderKey === "custom"
          ? customGender.trim() || "prefer_not_to_say"
          : genderKey;

      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bio,
          website,
          avatarUrl,
          gender: genderValue,
          showThreadsBadge,
          isAiProfile,
          showAccountSuggestions,
        }),
      });
      if (res.ok) {
        await refreshMe();
        setInitialSnapshot(currentSnapshot);
        setSavedNotice(true);
        setTimeout(() => setSavedNotice(false), 2600);
      }
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const ed = t.settings.edit;

  return (
    <div className="w-full max-w-[610px]">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)] mb-8">
        {t.editProfile.title}
      </h2>

      {/* Official 88px Avatar Card (rounded-20px):
          Desktop = right blue button; Mobile = blue text link directly below username */}
      <div className="flex items-center justify-between gap-4 p-4 min-h-[88px] rounded-[20px] bg-[var(--ig-settings-card-bg)] mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <UserAvatar
            src={avatarUrl || user.avatarUrl}
            alt={user.username}
            size={56}
          />
          <div className="min-w-0">
            <div className="font-bold text-[16px] leading-[20px] text-[var(--ig-primary-text)] truncate">
              {user.username}
            </div>
            <div className="hidden md:block text-[14px] leading-[18px] text-[var(--ig-secondary-text)] truncate mt-0.5">
              {user.fullName}
            </div>
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => fileRef.current?.click()}
              className="md:hidden text-[14px] font-semibold text-[var(--ig-link-text)] mt-0.5 block disabled:opacity-50"
            >
              {uploadingAvatar ? t.editProfile.uploading : t.editProfile.changePhoto}
            </button>
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={handleAvatarFile}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploadingAvatar}
          onClick={() => fileRef.current?.click()}
          className="hidden md:inline-flex items-center justify-center h-[32px] px-4 rounded-[8px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold shrink-0 transition-colors disabled:opacity-50"
        >
          {uploadingAvatar ? t.editProfile.uploading : t.editProfile.changePhoto}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Website Input (official 60px rounded-12 subtle filled box + helper note) */}
        <div>
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder={t.editProfile.website}
            aria-label={t.editProfile.website}
            className="w-full h-[60px] px-4 rounded-[12px] bg-[var(--ig-settings-card-bg)] text-[16px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none border border-transparent focus:border-[var(--ig-separator)] transition-colors"
          />
          <p className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)] mt-2">
            {ed.websiteNote}
          </p>
        </div>

        {/* Bio Textarea (official 108px rounded-12 with inside label + counter) */}
        <div className="rounded-[12px] border border-[var(--ig-separator)] px-4 pt-3 pb-2.5 focus-within:border-[var(--ig-primary-text)] transition-colors">
          <label
            htmlFor="edit-profile-bio"
            className="block text-[12px] leading-[16px] text-[var(--ig-secondary-text)] mb-1"
          >
            {t.editProfile.bio}
          </label>
          <textarea
            id="edit-profile-bio"
            name="bio"
            rows={3}
            maxLength={150}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full bg-transparent text-[15px] leading-[20px] text-[var(--ig-primary-text)] outline-none resize-none"
          />
          <div className="text-right text-[12px] text-[var(--ig-secondary-text)]">
            {bio.length} / 150
          </div>
        </div>

        {/* Show Threads Badge Toggle Card */}
        <div className="flex items-center justify-between gap-4 px-4 min-h-[62px] py-3 rounded-[20px] border border-[var(--ig-separator)]">
          <span className="text-[15px] leading-[20px] text-[var(--ig-primary-text)]">
            {ed.showThreadsBadge}
          </span>
          <IgSwitch
            checked={showThreadsBadge}
            onChange={setShowThreadsBadge}
            ariaLabel={ed.showThreadsBadge}
          />
        </div>

        {/* AI Generated Profile Toggle Card */}
        <div className="flex items-center justify-between gap-4 px-4 min-h-[74px] py-3.5 rounded-[20px] border border-[var(--ig-separator)]">
          <div className="min-w-0">
            <div className="text-[15px] leading-[20px] text-[var(--ig-primary-text)]">
              {ed.aiProfile}
            </div>
            <p className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)] mt-1">
              {ed.aiProfileDesc}{" "}
              <span className="text-[var(--ig-link-text)] hover:underline cursor-pointer">
                {ed.learnMore}
              </span>
            </p>
          </div>
          <IgSwitch
            checked={isAiProfile}
            onChange={setIsAiProfile}
            ariaLabel={ed.aiProfile}
          />
        </div>

        {/* Gender Selector (Custom Modal — NO ugly OS select) */}
        <div>
          <div className="text-[16px] font-bold leading-[20px] text-[var(--ig-primary-text)] mb-3">
            {ed.gender}
          </div>
          <button
            type="button"
            onClick={() => setGenderModalOpen(true)}
            className="w-full h-[54px] px-4 rounded-[12px] border border-[var(--ig-separator)] flex items-center justify-between text-[15px] text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors cursor-pointer"
          >
            <span>{getGenderLabel()}</span>
            <SettingsDownChevronIcon
              size={12}
              className="text-[var(--ig-secondary-text)]"
            />
          </button>
          <p className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)] mt-2">
            {ed.genderNote}
          </p>
        </div>

        {/* Show Account Suggestions Toggle Card */}
        <div className="flex items-center justify-between gap-4 px-4 min-h-[74px] py-3.5 rounded-[20px] border border-[var(--ig-separator)]">
          <div className="min-w-0">
            <div className="text-[15px] leading-[20px] text-[var(--ig-primary-text)]">
              {ed.showAccountSuggestions}
            </div>
            <p className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)] mt-1">
              {ed.showAccountSuggestionsDesc}
            </p>
          </div>
          <IgSwitch
            checked={showAccountSuggestions}
            onChange={setShowAccountSuggestions}
            ariaLabel={ed.showAccountSuggestions}
          />
        </div>

        {/* Public Info Notice */}
        <p className="text-[12px] leading-[16px] text-[var(--ig-secondary-text)] text-center pt-1">
          {ed.publicInfoNotice}{" "}
          <span className="text-[var(--ig-link-text)] hover:underline cursor-pointer">
            {ed.publicInfoLink}
          </span>
        </p>

        {/* Full-Width Official 610x44 Submit Button */}
        <div className="pt-1 space-y-2.5">
          <button
            type="submit"
            disabled={saving}
            className={`w-full h-[44px] rounded-[12px] text-white text-[14px] font-semibold transition-colors ${
              isDirty
                ? "bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] cursor-pointer"
                : "bg-[#18208B] hover:bg-[#232da3] cursor-pointer"
            } disabled:opacity-50`}
          >
            {saving ? t.editProfile.saving : t.editProfile.submit}
          </button>
          {savedNotice && (
            <div className="text-center text-[13px] text-emerald-400 font-medium">
              {t.editProfile.savedNotice}
            </div>
          )}
        </div>
      </form>

      {/* Official Prism Gender Selector Modal */}
      {genderModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[var(--ig-overlay)] flex items-center justify-center p-4"
          onClick={() => setGenderModalOpen(false)}
        >
          <div
            className="w-full max-w-[380px] rounded-[16px] bg-[var(--ig-menu-bg)] border border-[var(--ig-subtle-border)] p-5"
            style={{ boxShadow: "var(--ig-shadow)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-[16px] font-bold text-center text-[var(--ig-primary-text)] pb-4 border-b border-[var(--ig-elevated-separator)]">
              {ed.gender}
            </div>

            <div className="py-3 space-y-1">
              {(
                [
                  { key: "female", label: ed.genderFemale },
                  { key: "male", label: ed.genderMale },
                  { key: "custom", label: ed.genderCustom },
                  { key: "prefer_not_to_say", label: ed.genderPreferNot },
                ] as Array<{ key: GenderKey; label: string }>
              ).map((opt) => {
                const selected = genderKey === opt.key;
                return (
                  <div key={opt.key}>
                    <button
                      type="button"
                      onClick={() => {
                        setGenderKey(opt.key);
                        if (opt.key !== "custom") setGenderModalOpen(false);
                      }}
                      className="flex items-center justify-between w-full px-2 py-3 rounded-lg hover:bg-[var(--ig-hover-bg)] text-[15px] text-[var(--ig-primary-text)] transition-colors"
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`w-[22px] h-[22px] rounded-full flex items-center justify-center ${
                          selected
                            ? "bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)]"
                            : "border border-[var(--ig-secondary-text)]"
                        }`}
                      >
                        {selected && <SettingsCheckIcon size={13} />}
                      </span>
                    </button>
                    {opt.key === "custom" && genderKey === "custom" && (
                      <div className="px-2 pb-2">
                        <input
                          type="text"
                          value={customGender}
                          onChange={(e) => setCustomGender(e.target.value)}
                          placeholder={ed.genderCustomPlaceholder}
                          className="w-full h-[40px] px-3 rounded-lg border border-[var(--ig-separator)] bg-transparent text-[14px] text-[var(--ig-primary-text)] outline-none focus:border-[var(--ig-primary-text)]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setGenderModalOpen(false)}
              className="w-full h-[40px] mt-2 rounded-[10px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold"
            >
              {ed.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
