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
  const { user, authLoading, t, locale, refreshMe } = useApp();
  const fileRef = useRef<HTMLInputElement>(null);
  const genderBoxRef = useRef<HTMLDivElement>(null);

  const [bio, setBio] = useState("");
  const [bioFocused, setBioFocused] = useState(false);
  const [website, setWebsite] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [showThreadsBadge, setShowThreadsBadge] = useState(true);
  const [isAiProfile, setIsAiProfile] = useState(false);
  const [showAccountSuggestions, setShowAccountSuggestions] = useState(true);
  const [genderKey, setGenderKey] = useState<GenderKey>("prefer_not_to_say");
  const [customGender, setCustomGender] = useState("");
  const [genderOpen, setGenderOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [initialSnapshot, setInitialSnapshot] = useState("");

  // Change password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPwd, setChangingPwd] = useState(false);
  const [pwdError, setPwdError] = useState("");
  const [pwdSuccess, setPwdSuccess] = useState("");

  // Delete account state
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deletingAcc, setDeletingAcc] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeleteError("");
    setDeletingAcc(true);
    try {
      const res = await fetch("/api/auth/delete-account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: deletePassword, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setDeleteError(data.error || t.auth.deleteAccountTitle);
        return;
      }
      await refreshMe();
      router.push("/login");
    } catch {
      setDeleteError(t.auth.deleteAccountTitle);
    } finally {
      setDeletingAcc(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdError("");
    setPwdSuccess("");
    if (newPassword !== confirmPassword) {
      setPwdError(t.auth.passwordMismatch);
      return;
    }
    setChangingPwd(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword, locale }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwdError(data.error || t.auth.changePasswordTitle);
        return;
      }
      setPwdSuccess(t.auth.changePasswordSuccess);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setPwdError(t.auth.changePasswordTitle);
    } finally {
      setChangingPwd(false);
    }
  };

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

  // Close Gender popover on outside click or Escape
  useEffect(() => {
    if (!genderOpen) return;
    const onOutsideClick = (e: MouseEvent) => {
      if (genderBoxRef.current && !genderBoxRef.current.contains(e.target as Node)) {
        setGenderOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGenderOpen(false);
    };
    document.addEventListener("mousedown", onOutsideClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutsideClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [genderOpen]);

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
    setPhotoModalOpen(false);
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

  const handleRemoveAvatar = async () => {
    setPhotoModalOpen(false);
    setUploadingAvatar(true);
    try {
      setAvatarUrl("");
      await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ avatarUrl: "" }),
      });
      await refreshMe();
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || !isDirty) return;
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
  const bioFloated = bioFocused || bio.length > 0;

  return (
    <div className="w-full max-w-[610px]">
      <h2 className="hidden lg:block text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)] mb-8">
        {t.editProfile.title}
      </h2>

      {/* Official 88px Avatar Card (rounded-20px, #F3F5F7 light / #262626 dark) */}
      <div className="flex items-center justify-between gap-4 p-4 min-h-[88px] rounded-[20px] bg-[var(--ig-settings-card-bg)] mb-4 md:mb-6">
        <div className="flex items-center gap-4 min-w-0">
          <div className="rounded-full ring-1 ring-[var(--ig-subtle-border)] shrink-0">
            <UserAvatar
              src={avatarUrl || user.avatarUrl}
              alt={user.username}
              size={56}
            />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-[17px] leading-[20px] text-[var(--ig-primary-text)] truncate">
              {user.username}
            </div>
            <div className="hidden md:block text-[14px] leading-[18px] text-[var(--ig-secondary-text)] truncate mt-0.5">
              {user.fullName}
            </div>
            <button
              type="button"
              disabled={uploadingAvatar}
              onClick={() => setPhotoModalOpen(true)}
              className="md:hidden text-[14px] font-medium leading-[18px] text-[var(--ig-primary-link-text)] mt-1 block disabled:opacity-50"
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
          onClick={() => setPhotoModalOpen(true)}
          className="hidden md:inline-flex items-center justify-center h-[32px] px-4 rounded-[8px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] text-white text-[14px] font-semibold shrink-0 transition-colors disabled:opacity-50"
        >
          {uploadingAvatar ? t.editProfile.uploading : t.editProfile.changePhoto}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Website Input (official 62px rounded-12 #F3F5F7 box with 1px #DBDFE4 border) */}
        <div>
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder={t.editProfile.website}
            aria-label={t.editProfile.website}
            className="w-full h-[62px] px-4 rounded-[12px] bg-[var(--ig-settings-card-bg)] border border-[var(--ig-separator)] text-[16px] leading-[20px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
          />
          <p className="text-[13px] leading-[16px] text-[var(--ig-secondary-text)] mt-2">
            {ed.websiteNote}
          </p>
        </div>

        {/* Bio Textarea (official 108px rounded-12 bordered container with floating label, no counter clutter) */}
        <div className="relative h-[108px] rounded-[12px] border border-[var(--ig-separator)] px-4 pt-[29px] pb-[14px] focus-within:border-[var(--ig-primary-text)] transition-colors">
          <label
            htmlFor="edit-profile-bio"
            className={`pointer-events-none absolute left-4 transition-all duration-150 text-[var(--ig-secondary-text)] ${
              bioFloated
                ? "top-[9px] text-[12px] leading-[16px]"
                : "top-[19px] text-[16px] leading-[20px]"
            }`}
          >
            {t.editProfile.bio}
          </label>
          <textarea
            id="edit-profile-bio"
            name="bio"
            rows={3}
            maxLength={150}
            value={bio}
            onFocus={() => setBioFocused(true)}
            onBlur={() => setBioFocused(false)}
            onChange={(e) => setBio(e.target.value)}
            className="w-full h-full bg-transparent text-[16px] leading-[20px] text-[var(--ig-primary-text)] outline-none resize-none"
          />
        </div>

        {/* Show Threads Badge Toggle Card (official 62px min-height, 17px title, 40x24 switch) */}
        <div className="flex items-center justify-between gap-4 px-4 min-h-[62px] py-2.5 rounded-[20px] border border-[var(--ig-separator)]">
          <span className="text-[17px] leading-[20px] font-normal text-[var(--ig-primary-text)]">
            {ed.showThreadsBadge}
          </span>
          <IgSwitch
            checked={showThreadsBadge}
            onChange={setShowThreadsBadge}
            ariaLabel={ed.showThreadsBadge}
          />
        </div>

        {/* AI Generated Profile Toggle Card (official 90px min-height, 17px title, 13px desc) */}
        <div className="flex items-center justify-between gap-4 px-4 min-h-[90px] py-3 rounded-[20px] border border-[var(--ig-separator)]">
          <div className="min-w-0">
            <div className="text-[17px] leading-[20px] font-normal text-[var(--ig-primary-text)]">
              {ed.aiProfile}
            </div>
            <p className="text-[13px] leading-[16px] text-[var(--ig-secondary-text)] mt-1">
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

        {/* Gender Selector — 1:1 Official Anchored Floating Popover Dropdown */}
        <div>
          <div className="text-[17px] font-bold leading-[20px] text-[var(--ig-primary-text)] mb-4">
            {ed.gender}
          </div>

          <div ref={genderBoxRef} className="relative">
            {/* Official Anchored Floating Popover ABOVE Trigger (NO backdrop, NO modal header, NO Done button) */}
            {genderOpen && (
              <div
                role="listbox"
                aria-label={ed.gender}
                className="absolute bottom-full left-0 right-0 z-40 mb-1 rounded-[16px] bg-[var(--ig-elevated-bg)] border border-[var(--ig-subtle-border)] py-[10px]"
                style={{ boxShadow: "0 4px 16px rgba(12, 16, 20, 0.16)" }}
              >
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
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setGenderKey(opt.key);
                          if (opt.key !== "custom") {
                            setGenderOpen(false);
                          }
                        }}
                        className="flex items-center justify-between w-full h-[56px] px-6 hover:bg-[var(--ig-hover-bg)] text-[15px] leading-[18px] font-normal text-[var(--ig-primary-text)] transition-colors"
                      >
                        <span>{opt.label}</span>
                        <span
                          className={`w-[24px] h-[24px] rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            selected
                              ? "bg-[var(--ig-primary-text)] text-[var(--ig-primary-bg)]"
                              : "border border-[var(--ig-secondary-text)] bg-transparent"
                          }`}
                        >
                          {selected && <SettingsCheckIcon size={14} />}
                        </span>
                      </button>

                      {/* Official: Always-visible 62px custom gender input directly under 自定义 */}
                      {opt.key === "custom" && (
                        <div className="px-6 pb-2 pt-0.5">
                          <input
                            type="text"
                            value={customGender}
                            onFocus={() => setGenderKey("custom")}
                            onChange={(e) => {
                              setGenderKey("custom");
                              setCustomGender(e.target.value);
                            }}
                            placeholder={ed.gender}
                            aria-label={ed.genderCustom}
                            className="w-full h-[62px] px-4 rounded-[12px] border border-[var(--ig-separator)] bg-transparent text-[16px] leading-[20px] text-[var(--ig-primary-text)] placeholder:text-[var(--ig-secondary-text)] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Official 54px Trigger Box */}
            <button
              type="button"
              aria-haspopup="listbox"
              aria-expanded={genderOpen}
              onClick={() => setGenderOpen((o) => !o)}
              className={`w-full h-[54px] px-4 rounded-[12px] border flex items-center justify-between text-[16px] leading-[20px] text-[var(--ig-primary-text)] transition-colors cursor-pointer ${
                genderOpen
                  ? "bg-[var(--ig-hover-bg)] border-[var(--ig-primary-button)] ring-1 ring-[var(--ig-primary-button)]"
                  : "border-[var(--ig-separator)] hover:bg-[var(--ig-hover-bg)]"
              }`}
            >
              <span className="truncate">{getGenderLabel()}</span>
              <SettingsDownChevronIcon
                size={12}
                className={`text-[var(--ig-stroke)] shrink-0 transition-transform duration-150 ${
                  genderOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          <p className="text-[13px] leading-[16px] text-[var(--ig-secondary-text)] mt-2">
            {ed.genderNote}
          </p>
        </div>

        {/* Show Account Suggestions Toggle Card (official 90px min-height) */}
        <div className="flex items-center justify-between gap-4 px-4 min-h-[90px] py-3 rounded-[20px] border border-[var(--ig-separator)]">
          <div className="min-w-0">
            <div className="text-[17px] leading-[20px] font-normal text-[var(--ig-primary-text)]">
              {ed.showAccountSuggestions}
            </div>
            <p className="text-[13px] leading-[16px] text-[var(--ig-secondary-text)] mt-1">
              {ed.showAccountSuggestionsDesc}
            </p>
          </div>
          <IgSwitch
            checked={showAccountSuggestions}
            onChange={setShowAccountSuggestions}
            ariaLabel={ed.showAccountSuggestions}
          />
        </div>

        {/* Official Centered Public Info Notice (13px/16px inline link) */}
        <p className="text-[13px] leading-[16px] text-[var(--ig-secondary-text)] text-center">
          {ed.publicInfoNotice}{" "}
          <span className="text-[var(--ig-link-text)] hover:underline cursor-pointer">
            {ed.publicInfoLink}
          </span>
        </p>

        {/* Full-Width Official 44px Submit Button (#B8CDFF disabled in light mode, #4A5DF9 enabled) */}
        <div className="!mt-3 space-y-2.5">
          <button
            type="submit"
            disabled={saving || !isDirty}
            className={`w-full h-[44px] rounded-[12px] text-white text-[14px] leading-[18px] font-semibold transition-colors ${
              isDirty && !saving
                ? "bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] cursor-pointer"
                : "bg-[var(--ig-primary-button-disabled)] cursor-not-allowed"
            }`}
          >
            {saving ? t.editProfile.saving : t.editProfile.submit}
          </button>
          {savedNotice && (
            <div className="text-center text-[13px] text-emerald-500 font-medium">
              {t.editProfile.savedNotice}
            </div>
          )}
        </div>
      </form>

      {/* Change Password Section */}
      <form
        onSubmit={handleChangePassword}
        className="mt-10 pt-8 border-t border-[var(--ig-separator)] space-y-4"
      >
        <h2 className="text-[16px] font-bold text-[var(--ig-primary-text)]">
          {t.auth.changePasswordTitle}
        </h2>
        <input
          type="password"
          autoComplete="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder={t.auth.currentPassword}
          required
          className="w-full h-[46px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[14px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
        />
        <input
          type="password"
          autoComplete="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder={t.auth.newPasswordPlaceholder}
          required
          minLength={6}
          className="w-full h-[46px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[14px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
        />
        <input
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder={t.auth.confirmNewPassword}
          required
          minLength={6}
          className="w-full h-[46px] px-4 rounded-[12px] border border-[var(--ig-stroke)] bg-[var(--ig-elevated-bg)]/45 text-[14px] outline-none focus:border-[var(--ig-primary-text)] transition-colors"
        />
        {pwdError && (
          <p className="text-[13px] text-[var(--ig-destructive)]">{pwdError}</p>
        )}
        {pwdSuccess && (
          <p className="text-[13px] text-emerald-500 font-medium">{pwdSuccess}</p>
        )}
        <button
          type="submit"
          disabled={changingPwd || !currentPassword || newPassword.length < 6 || !confirmPassword}
          className="w-full h-[44px] rounded-[12px] bg-[var(--ig-primary-button)] hover:bg-[var(--ig-primary-button-hover)] disabled:opacity-45 text-white text-[14px] font-semibold transition-colors"
        >
          {changingPwd ? t.auth.changingPassword : t.auth.changePasswordBtn}
        </button>
      </form>

      {/* Danger Zone: Delete Account */}
      <div className="mt-10 pt-8 border-t border-[var(--ig-separator)] space-y-3">
        <h2 className="text-[16px] font-bold text-[var(--ig-destructive)]">
          {t.auth.deleteAccountTitle}
        </h2>
        <p className="text-[13px] leading-[18px] text-[var(--ig-secondary-text)]">
          {t.auth.deleteAccountDesc}
        </p>
        <button
          type="button"
          onClick={() => {
            setDeletePassword("");
            setDeleteError("");
            setDeleteOpen(true);
          }}
          className="w-full h-[44px] rounded-[12px] border border-[var(--ig-destructive)]/60 text-[var(--ig-destructive)] hover:bg-[var(--ig-destructive)]/10 text-[14px] font-semibold transition-colors"
        >
          {t.auth.deleteAccountBtn}
        </button>
      </div>

      {/* Delete Account Confirmation Dialog */}
      {deleteOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-[70] bg-[var(--ig-overlay)] flex items-center justify-center p-4"
          onClick={() => setDeleteOpen(false)}
        >
          <form
            onSubmit={handleDeleteAccount}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[380px] rounded-[16px] bg-[var(--ig-elevated-bg)] p-6 space-y-4 shadow-2xl"
          >
            <h3 className="text-[17px] font-bold text-center text-[var(--ig-primary-text)]">
              {t.auth.deleteAccountConfirmTitle}
            </h3>
            <p className="text-[13px] text-center text-[var(--ig-secondary-text)] leading-[18px]">
              {t.auth.deleteAccountDesc}
            </p>
            <input
              type="password"
              autoComplete="current-password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder={t.auth.currentPassword}
              required
              className="w-full h-[44px] px-3.5 rounded-[10px] border border-[var(--ig-stroke)] bg-[var(--ig-primary-bg)] text-[14px] outline-none"
            />
            {deleteError && (
              <p className="text-[13px] text-center text-[var(--ig-destructive)]">
                {deleteError}
              </p>
            )}
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDeleteOpen(false)}
                className="flex-1 h-[40px] rounded-[10px] bg-[var(--ig-secondary-bg)] text-[14px] font-semibold"
              >
                {t.feed.cancel}
              </button>
              <button
                type="submit"
                disabled={deletingAcc || !deletePassword}
                className="flex-1 h-[40px] rounded-[10px] bg-[var(--ig-destructive)] text-white text-[14px] font-semibold disabled:opacity-45"
              >
                {deletingAcc ? t.auth.deletingAccount : t.auth.deleteAccountConfirmBtn}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Official Centered 302px "更换头像" Action Dialog */}
      {photoModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={ed.changePhotoModalTitle}
          className="fixed inset-0 z-[60] bg-[var(--ig-overlay)] flex items-center justify-center p-4"
          onClick={() => setPhotoModalOpen(false)}
        >
          <div
            className="w-full max-w-[302px] sm:max-w-[380px] rounded-[12px] bg-[var(--ig-elevated-bg)] overflow-hidden text-center"
            style={{ boxShadow: "var(--ig-shadow)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="py-6 px-6 text-[21px] font-bold leading-[25px] text-[var(--ig-primary-text)]">
              {ed.changePhotoModalTitle}
            </h3>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full h-[48px] border-t border-[var(--ig-separator)] text-[15px] font-bold text-[var(--ig-primary-button)] hover:bg-[var(--ig-hover-bg)] transition-colors"
            >
              {ed.uploadPhoto}
            </button>
            <button
              type="button"
              onClick={handleRemoveAvatar}
              className="w-full h-[48px] border-t border-[var(--ig-separator)] text-[15px] font-bold text-[var(--ig-destructive)] hover:bg-[var(--ig-hover-bg)] transition-colors"
            >
              {ed.removeCurrentPhoto}
            </button>
            <button
              type="button"
              onClick={() => setPhotoModalOpen(false)}
              className="w-full h-[48px] border-t border-[var(--ig-separator)] text-[15px] font-normal text-[var(--ig-primary-text)] hover:bg-[var(--ig-hover-bg)] transition-colors"
            >
              {t.feed.cancel}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
