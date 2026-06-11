"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Home } from "lucide-react";
import { calculateShot, streakBonus } from "@/lib/scoring";

type GameSummary = {
  score: number;
  shotsTaken: number;
  shotsMade: number;
  perfectShots: number;
  maxStreak: number;
};

const initialSummary: GameSummary = {
  score: 0,
  shotsTaken: 0,
  shotsMade: 0,
  perfectShots: 0,
  maxStreak: 0,
};

export function BeatBuzzerGame({ eventId, eventCode }: { eventId: string; eventCode?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const submittedRef = useRef(false);
  const [summary, setSummary] = useState<GameSummary>(initialSummary);
  const [status, setStatus] = useState<"idle" | "playing" | "finished">("idle");
  const [submitState, setSubmitState] = useState<"idle" | "saving" | "saved" | "error">("idle");

  const fanId = useMemo(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(`gameday_fan_${eventId}`) || "";
  }, [eventId]);

  useEffect(() => {
    if (!containerRef.current || !fanId) return;

    let destroyed = false;
    let game: { destroy: (removeCanvas: boolean, noReturn?: boolean) => void } | null = null;

    async function mountPhaser() {
      const Phaser = await import("phaser");
      if (destroyed || !containerRef.current) return;

      class BeatBuzzerScene extends Phaser.Scene {
        private status: "idle" | "countdown" | "playing" | "finished" = "idle";
        private timeLeft = 30;
        private score = 0;
        private shotsTaken = 0;
        private shotsMade = 0;
        private perfectShots = 0;
        private currentStreak = 0;
        private maxStreak = 0;
        private meterPosition = 50;
        private meterDirection: "left" | "right" = "right";
        private scoreText!: Phaser.GameObjects.Text;
        private timerText!: Phaser.GameObjects.Text;
        private streakText!: Phaser.GameObjects.Text;
        private feedbackText!: Phaser.GameObjects.Text;
        private actionText!: Phaser.GameObjects.Text;
        private marker!: Phaser.GameObjects.Rectangle;
        private ball!: Phaser.GameObjects.Arc;
        private gameTimer?: Phaser.Time.TimerEvent;

        constructor() {
          super("BeatBuzzerScene");
        }

        create() {
          this.cameras.main.setBackgroundColor("#090a0f");
          this.drawCourt();
          this.drawHud();
          this.drawHoop();
          this.drawMeter();
          this.drawActionButton("START");
          this.feedbackText.setText("Tap START, then shoot when the marker hits green.");
        }

        update(_time: number, delta: number) {
          if (this.status !== "playing") return;

          const speed = 0.13 * delta;
          this.meterPosition += this.meterDirection === "right" ? speed : -speed;

          if (this.meterPosition >= 100) {
            this.meterPosition = 100;
            this.meterDirection = "left";
          }

          if (this.meterPosition <= 0) {
            this.meterPosition = 0;
            this.meterDirection = "right";
          }

          this.marker.x = 36 + (318 * this.meterPosition) / 100;
        }

        private drawCourt() {
          const g = this.add.graphics();
          g.lineStyle(1, 0xffffff, 0.08);

          for (let x = 0; x <= 390; x += 39) g.lineBetween(x, 0, x, 640);
          for (let y = 0; y <= 640; y += 39) g.lineBetween(0, y, 390, y);

          g.lineStyle(2, 0xffffff, 0.14);
          g.strokeCircle(195, 430, 96);
          g.lineBetween(40, 510, 350, 510);
        }

        private drawHud() {
          this.add.text(26, 22, "BEAT THE BUZZER", {
            fontFamily: "Arial",
            fontSize: "14px",
            fontStyle: "900",
            color: "#3ef5c4",
          });

          this.scoreText = this.add.text(26, 44, "0", {
            fontFamily: "Arial",
            fontSize: "56px",
            fontStyle: "900",
            color: "#ffffff",
          });

          this.timerText = this.add.text(288, 38, "30", {
            fontFamily: "Arial",
            fontSize: "42px",
            fontStyle: "900",
            color: "#ffffff",
          });
          this.add.text(288, 82, "SECONDS", {
            fontFamily: "Arial",
            fontSize: "10px",
            fontStyle: "900",
            color: "#ffffff",
          }).setAlpha(0.52);

          this.streakText = this.add.text(26, 112, "STREAK 0", {
            fontFamily: "Arial",
            fontSize: "14px",
            fontStyle: "900",
            color: "#ffd166",
          });

          this.feedbackText = this.add.text(195, 326, "", {
            fontFamily: "Arial",
            fontSize: "18px",
            fontStyle: "900",
            color: "#ffffff",
            align: "center",
            wordWrap: { width: 330 },
          }).setOrigin(0.5);
        }

        private drawHoop() {
          const board = this.add.rectangle(195, 134, 104, 70, 0xffffff, 0.1);
          board.setStrokeStyle(4, 0xffffff, 0.72);
          const rim = this.add.ellipse(195, 184, 108, 22, 0xff674d, 0.22);
          rim.setStrokeStyle(5, 0xff674d, 1);
          const net = this.add.graphics();
          net.lineStyle(2, 0xffffff, 0.28);
          net.lineBetween(154, 196, 176, 238);
          net.lineBetween(236, 196, 214, 238);
          net.lineBetween(176, 238, 214, 238);

          this.ball = this.add.circle(195, 432, 24, 0xff674d, 1);
          this.ball.setStrokeStyle(2, 0xfed7aa, 1);
          this.drawBallLines(this.ball.x, this.ball.y);
        }

        private drawBallLines(x: number, y: number) {
          const lines = this.add.graphics();
          lines.lineStyle(2, 0x11131d, 0.45);
          lines.lineBetween(x, y - 22, x, y + 22);
          lines.lineBetween(x - 22, y, x + 22, y);
          lines.strokeCircle(x, y, 23);
        }

        private drawMeter() {
          const y = 514;
          this.add.rectangle(87, y, 102, 54, 0xff674d, 0.65).setOrigin(0.5);
          this.add.rectangle(158, y, 64, 54, 0xffd166, 0.78).setOrigin(0.5);
          this.add.rectangle(195, y, 38, 54, 0x3ef5c4, 0.92).setOrigin(0.5);
          this.add.rectangle(232, y, 64, 54, 0xffd166, 0.78).setOrigin(0.5);
          this.add.rectangle(303, y, 102, 54, 0xff674d, 0.65).setOrigin(0.5);

          this.add.rectangle(195, y, 318, 54, 0xffffff, 0).setStrokeStyle(2, 0xffffff, 0.18);
          this.marker = this.add.rectangle(195, y, 8, 72, 0xffffff, 1);

          this.add.text(195, 466, "RED MISSES | YELLOW MAKES | GREEN PERFECT", {
            fontFamily: "Arial",
            fontSize: "11px",
            fontStyle: "900",
            color: "#ffffff",
          }).setOrigin(0.5);
        }

        private drawActionButton(label: string) {
          this.add.rectangle(195, 590, 318, 62, 0xff674d, 1)
            .setStrokeStyle(2, 0xffffff, 0.2)
            .setInteractive({ useHandCursor: true })
            .on("pointerdown", () => {
              if (this.status === "idle" || this.status === "finished") this.startGame();
              else if (this.status === "playing") this.shoot();
            });

          this.actionText = this.add.text(195, 590, label, {
            fontFamily: "Arial",
            fontSize: "24px",
            fontStyle: "900",
            color: "#ffffff",
          }).setOrigin(0.5);
        }

        private startGame() {
          this.status = "countdown";
          this.timeLeft = 30;
          this.score = 0;
          this.shotsTaken = 0;
          this.shotsMade = 0;
          this.perfectShots = 0;
          this.currentStreak = 0;
          this.maxStreak = 0;
          this.refreshHud();
          setStatus("playing");
          setSubmitState("idle");
          submittedRef.current = false;

          let count = 3;
          this.actionText.setText("GET READY");
          this.feedbackText.setText(String(count));
          this.time.addEvent({
            delay: 700,
            repeat: 3,
            callback: () => {
              count -= 1;
              if (count > 0) {
                this.feedbackText.setText(String(count));
              } else {
                this.status = "playing";
                this.feedbackText.setText("Shoot on green for a perfect shot.");
                this.actionText.setText("SHOOT");
                this.gameTimer = this.time.addEvent({
                  delay: 1000,
                  repeat: 29,
                  callback: () => {
                    this.timeLeft -= 1;
                    this.refreshHud();
                    if (this.timeLeft <= 0) this.finishGame();
                  },
                });
              }
            },
          });
        }

        private shoot() {
          const shot = calculateShot(this.meterPosition);
          const made = shot.result !== "miss";
          const nextStreak = made ? this.currentStreak + 1 : 0;
          const bonus = made ? streakBonus(nextStreak) : 0;

          this.shotsTaken += 1;
          if (made) this.shotsMade += 1;
          if (shot.result === "perfect") this.perfectShots += 1;
          this.currentStreak = nextStreak;
          this.maxStreak = Math.max(this.maxStreak, nextStreak);
          this.score += shot.points + bonus;

          this.animateBall(shot.result);
          this.feedbackText.setText(
            shot.result === "perfect"
              ? `SWISH +${shot.points + bonus}`
              : shot.result === "made"
                ? `MADE +${shot.points + bonus}`
                : "MISS",
          );
          this.feedbackText.setColor(shot.result === "miss" ? "#ff674d" : "#3ef5c4");
          this.refreshHud();
          this.emitSummary();
        }

        private animateBall(result: "perfect" | "made" | "miss") {
          this.ball.setPosition(195, 432);
          this.ball.setScale(1);
          this.ball.setAlpha(1);

          const targetX = result === "miss" ? 276 : 195;
          const targetY = result === "miss" ? 254 : 188;

          this.tweens.add({
            targets: this.ball,
            x: targetX,
            y: targetY,
            scale: result === "perfect" ? 0.58 : 0.66,
            alpha: 1,
            duration: 420,
            ease: "Quad.easeOut",
            yoyo: false,
            onComplete: () => {
              this.tweens.add({
                targets: this.ball,
                y: result === "miss" ? 362 : 222,
                alpha: 0,
                duration: 260,
                ease: "Quad.easeIn",
                onComplete: () => {
                  this.ball.setPosition(195, 432);
                  this.ball.setScale(1);
                  this.ball.setAlpha(1);
                },
              });
            },
          });
        }

        private finishGame() {
          if (this.status === "finished") return;
          this.status = "finished";
          this.gameTimer?.remove(false);
          this.actionText.setText("PLAY AGAIN");
          this.feedbackText.setColor("#ffffff");
          this.feedbackText.setText(`FINAL SCORE ${this.score}`);
          setStatus("finished");
          this.emitSummary();
          this.submitSummary();
        }

        private refreshHud() {
          this.scoreText.setText(String(this.score));
          this.timerText.setText(String(this.timeLeft));
          this.timerText.setColor(this.timeLeft <= 5 ? "#ff674d" : "#ffffff");
          this.streakText.setText(`STREAK ${this.currentStreak}`);
        }

        private emitSummary() {
          setSummary({
            score: this.score,
            shotsTaken: this.shotsTaken,
            shotsMade: this.shotsMade,
            perfectShots: this.perfectShots,
            maxStreak: this.maxStreak,
          });
        }

        private submitSummary() {
          if (submittedRef.current) return;
          submittedRef.current = true;
          void submitScore({
            score: this.score,
            shotsTaken: this.shotsTaken,
            shotsMade: this.shotsMade,
            perfectShots: this.perfectShots,
            maxStreak: this.maxStreak,
          });
        }
      }

      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: containerRef.current,
        width: 390,
        height: 640,
        backgroundColor: "#090a0f",
        scene: BeatBuzzerScene,
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
      });
    }

    async function submitScore(finalSummary: GameSummary) {
      setSubmitState("saving");
      try {
        const response = await fetch("/api/beat-buzzer/submit", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            eventId,
            fanId,
            score: finalSummary.score,
            shotsTaken: finalSummary.shotsTaken,
            shotsMade: finalSummary.shotsMade,
            perfectShots: finalSummary.perfectShots,
            maxStreak: finalSummary.maxStreak,
            metadata: { engine: "phaser-3" },
          }),
        });

        setSubmitState(response.ok ? "saved" : "error");
      } catch {
        setSubmitState("error");
      }
    }

    void mountPhaser();

    return () => {
      destroyed = true;
      game?.destroy(true);
    };
  }, [eventId, fanId]);

  if (!fanId) {
    return (
      <main className="safe-area court-lines flex min-h-screen items-center justify-center py-6">
        <section className="w-full max-w-md rounded border border-white/10 bg-court-ink/90 p-5 text-center shadow-glow">
          <Link href={`/event/${eventId}`} className="inline-flex items-center gap-2 text-sm text-white/70">
            <Home size={16} />
            Lobby
          </Link>
          <h1 className="mt-5 text-3xl font-black">Join this event first</h1>
          <p className="mt-3 text-sm leading-6 text-white/65">
            Beat the Buzzer scores only count after a fan joins through the event code.
          </p>
          {eventCode ? (
            <Link href={`/join/${eventCode}`} className="mt-5 inline-flex w-full items-center justify-center rounded bg-court-electric px-5 py-4 font-black text-court-night">
              Join Event
            </Link>
          ) : null}
        </section>
      </main>
    );
  }

  return (
    <main className="safe-area court-lines min-h-screen py-5">
      <section className="mx-auto w-full max-w-xl">
        <div className="mb-3 flex items-center justify-between">
          <Link href={`/event/${eventId}`} className="inline-flex items-center gap-2 rounded border border-white/10 px-3 py-2 text-sm text-white/70">
            <Home size={16} />
            Lobby
          </Link>
          <Link href={`/event/${eventId}/leaderboard`} className="rounded border border-white/10 px-3 py-2 text-sm font-bold text-court-electric">
            Leaderboard
          </Link>
        </div>

        <div className="overflow-hidden rounded border border-white/10 bg-court-ink/90 shadow-glow">
          <div ref={containerRef} className="aspect-[39/64] w-full bg-court-night" />
        </div>

        <div className="mt-3 grid grid-cols-4 gap-2 text-center">
          <Stat label="Score" value={summary.score} />
          <Stat label="Made" value={`${summary.shotsMade}/${summary.shotsTaken}`} />
          <Stat label="Perfect" value={summary.perfectShots} />
          <Stat label="Max Streak" value={summary.maxStreak} />
        </div>

        <p className="mt-3 text-center text-sm text-white/55">
          {status === "finished" && submitState === "saved"
            ? "Score saved to the leaderboard."
            : status === "finished" && submitState === "error"
              ? "Score could not be saved. Please try again."
              : "Shoot when the marker reaches green. Yellow still makes the basket."}
        </p>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded border border-white/10 bg-white/[0.04] p-3">
      <p className="text-[0.65rem] uppercase tracking-wide text-white/45">{label}</p>
      <p className="mt-1 text-xl font-black text-white">{value}</p>
    </div>
  );
}
