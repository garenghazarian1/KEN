"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { CONTACT } from "@/config/constants";
import { recordOutbound } from "@/lib/leads/trackLead";
import { tCampaign } from "@/lib/business/campaigns";
import { savesData } from "@/components/hero/heroFetchGate";
import {
  pictureTap,
  shouldLoadFilm,
  shouldPlayFilm,
  shouldRevealFilm,
  soundButtonLabel,
} from "@/components/campaign/filmLoadGate";
import { imagePriorityProps } from "@/lib/ui/imagePriority";
import styles from "./CampaignFilm.module.css";

const AV1_CODEC = "av01.0.05M.08";

function muteOthers(video) {
  document.querySelectorAll("video").forEach((other) => {
    if (other !== video) other.muted = true;
  });
}

/**
 * Portrait campaign film. The poster stays until a click.
 * A click on the picture starts the film. It does not start by itself.
 * The sound chip turns the voice-over on or off.
 * Unmuting this film mutes every other video on the page.
 * The book link opens WhatsApp with this campaign's message.
 */
export default function CampaignFilm({ campaign, placement = "home" }) {
  const t = useTranslations("CampaignFilm");
  const locale = useLocale();
  const videoRef = useRef(null);
  const stageRef = useRef(null);
  const [failed, setFailed] = useState(false);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const [fetchAllowed, setFetchAllowed] = useState(false);
  const playRequestRef = useRef(false);
  const wantSoundRef = useRef(false);
  const media = campaign?.media;
  const av1 = media?.av1;
  const h264 = media?.h264;

  useEffect(() => {
    if (savesData()) return undefined;

    let settled = false;
    let observer;

    const allow = (intersecting) => {
      if (settled || !shouldLoadFilm({ placement, intersecting })) return;
      settled = true;
      setFetchAllowed(true);
    };

    if (placement === "page" || typeof IntersectionObserver !== "function") {
      allow(true);
      return undefined;
    }

    const stage = stageRef.current;
    if (!stage) return undefined;

    observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        const bar = document.querySelector("[class*='bottomBar']");
        const nav = bar ? bar.getBoundingClientRect().height : 0;
        const limit = window.innerHeight - nav;
        if (entry.boundingClientRect.top >= limit - 13) return;
        allow(true);
      },
      { rootMargin: "100% 0px" }
    );
    observer.observe(stage);

    return () => {
      settled = true;
      observer.disconnect();
    };
  }, [placement]);

  useEffect(() => {
    const video = videoRef.current;
    if (!fetchAllowed || !video || !av1 || !h264) return undefined;

    let cancelled = false;

    const onError = () => {
      if (!cancelled) setFailed(true);
    };
    const onVolume = () => {
      if (cancelled) return;
      setMuted(video.muted);
      if (!video.muted) muteOthers(video);
    };

    const onPlay = () => {
      if (!cancelled) setPlaying(true);
    };
    const onPause = () => {
      if (!cancelled) setPlaying(false);
    };

    video.preload = "none";
    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.load();
    const asked = playRequestRef.current;
    const withSound = wantSoundRef.current;
    if (withSound) {
      muteOthers(video);
      video.muted = false;
      video.volume = 1;
    }
    if (shouldPlayFilm(asked || withSound)) video.play().catch(() => {});
    video.addEventListener("error", onError);
    video.addEventListener("volumechange", onVolume);
    video.addEventListener("play", onPlay);
    video.addEventListener("pause", onPause);

    return () => {
      cancelled = true;
      video.removeEventListener("error", onError);
      video.removeEventListener("volumechange", onVolume);
      video.removeEventListener("play", onPlay);
      video.removeEventListener("pause", onPause);
    };
  }, [fetchAllowed, av1, h264]);

  function togglePlay() {
    playRequestRef.current = true;
    if (!fetchAllowed) {
      setFetchAllowed(true);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) video.play().catch(() => {});
    else video.pause();
  }

  function toggleSound() {
    const action = pictureTap({ failed, fetchAllowed, muted });
    if (action === "none") return;
    if (action === "start-with-sound") {
      wantSoundRef.current = true;
      playRequestRef.current = true;
      setFetchAllowed(true);
      return;
    }
    const video = videoRef.current;
    if (!video) return;
    if (action === "unmute") {
      muteOthers(video);
      video.muted = false;
      video.volume = 1;
      if (video.paused) video.play().catch(() => {});
      return;
    }
    video.muted = true;
  }

  if (!media?.av1 || !media?.h264 || !media?.poster) return null;

  // One language: the page's. Campaign fields fall back to English.
  const title = tCampaign(campaign.theme, locale);
  const description = tCampaign(campaign.description, locale);
  const bookLabel = tCampaign(campaign.bookLabel, locale) || t("book");
  const message = tCampaign(campaign.bookMessage, locale) || description || title;
  const href = CONTACT.whatsapp.url(message);
  const watchLabel = tCampaign(campaign.watchLabel, locale) || t("watch");
  const watchUrl = campaign.watchUrl || "";
  const soundOn = tCampaign(campaign.soundLabel, locale) || t("sound");
  const soundOff = tCampaign(campaign.muteLabel, locale) || t("mute");
  const soundText = muted ? soundOn : soundOff;
  const soundAria = soundButtonLabel(soundText, locale);
  const TitleTag = placement === "page" ? "h1" : "h2";
  const titleId = `${campaign.id}-title`;

  return (
    <section
      ref={stageRef}
      className={`${styles.band}${placement === "page" ? ` ${styles.page}` : ""}`}
      aria-labelledby={titleId}
    >
      <div className={styles.stage}>
        <Image
          src={media.poster}
          alt=""
          fill
          sizes="(min-width: 900px) 24rem, 100vw"
          className={styles.poster}
          {...imagePriorityProps(placement === "page")}
        />
        <video
          ref={videoRef}
          className={
            failed
              ? styles.filmHidden
              : shouldRevealFilm(playing)
                ? `${styles.film} ${styles.filmReady}`
                : styles.film
          }
          muted
          playsInline
          loop
          preload="none"
          disablePictureInPicture
          aria-label={title}
        >
          {fetchAllowed ? (
            <>
              <source src={av1} type={`video/mp4; codecs="${AV1_CODEC}"`} />
              <source src={h264} type="video/mp4" />
            </>
          ) : null}
        </video>
        <button
          type="button"
          className={styles.start}
          onClick={togglePlay}
          aria-label={playing ? t("pause") : t("play")}
        >
          <span className={styles.play}>
            {playing ? <Pause size={18} aria-hidden /> : <Play size={18} aria-hidden />}
            <span>{playing ? t("pause") : t("play")}</span>
          </span>
        </button>
        {failed ? null : (
          <button
            type="button"
            className={styles.sound}
            onClick={toggleSound}
            aria-pressed={!muted}
            aria-label={soundAria}
          >
            <span className={styles.soundChip}>
              {muted ? <VolumeX size={18} aria-hidden /> : <Volume2 size={18} aria-hidden />}
              <span className={styles.soundWords}>
                <span className={styles.soundWord}>{soundText}</span>
              </span>
            </span>
          </button>
        )}
      </div>

      <div className={styles.copy}>
        <div className={styles.titles}>
          <TitleTag id={titleId} className={styles.title}>
            {title}
          </TitleTag>
        </div>
        {description ? <p className={styles.text}>{description}</p> : null}
        <div className={styles.actions}>
          <a
            href={href}
            className={styles.book}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() =>
              recordOutbound(href, {
                branch: "galleria",
                gtm: true,
                gtmBranch: "Galleria",
                placement: campaign.id,
                services: [{ id: campaign.id, name: title || description }],
              })
            }
          >
            {bookLabel}
          </a>
          {watchUrl ? (
            <a
              href={watchUrl}
              className={styles.watch}
              target="_blank"
              rel="noopener noreferrer"
            >
              {watchLabel}
            </a>
          ) : null}
        </div>
      </div>
    </section>
  );
}
