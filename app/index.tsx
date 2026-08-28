import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, Easing, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import "../global.css";

// ── Explotoe brand palette (sampled from the mascot logo) ────────────────────
const NAVY = "#2C4A63";
const ORANGE = "#C4702F";
const ORANGE_LT = "#E08A3C";
const CREAM = "#FFF9F1";
const RAY = "rgba(224,138,60,0.07)";
const HALO_O = "rgba(224,138,60,0.16)";
const HALO_N = "rgba(44,74,99,0.08)";

const { width: SCREEN_W } = Dimensions.get("window");
const MASCOT = require("../assets/images/explotoe-mascot.png");

// The mascot artwork (1216×1294) is rendered at 300px wide. The top edge of
// the "Explotoe" board sits at y≈670 in the source, which lets us split the
// flattened art into two masked slices — monkey above, board below — that
// animate in separately and reassemble pixel-perfectly.
const ART_W = 300;
const ART_H = Math.round((ART_W * 1294) / 1216); // 319
const BOARD_CUT_PX = Math.round(ART_H * (664 / 1294)); // 164

// ─────────────────────────────────────────────────────────────────────────────
// Ambient layers — self-contained, mount-driven loops (native driver only)
// ─────────────────────────────────────────────────────────────────────────────

// Slowly-rotating sun rays behind the hero (warm, adventurous).
function Sunburst() {
  const fade = useRef(new Animated.Value(0)).current;
  const spin = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: 1, duration: 1600, delay: 900, useNativeDriver: true }).start();
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 40000, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [fade, spin]);
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] });
  return (
    <Animated.View style={[styles.sunWrap, { opacity: fade, transform: [{ rotate }] }]}>
      {Array.from({ length: 12 }).map((_, i) => (
        <View key={i} style={[styles.ray, { transform: [{ rotate: `${i * 30}deg` }] }]} />
      ))}
    </Animated.View>
  );
}

// Expanding GPS-style radar ring that keeps scanning.
function RadarPing({ delay, color }: { delay: number; color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: 3000, delay, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.delay(1600),
        Animated.timing(v, { toValue: 0, duration: 0, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [v, delay]);
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.25, 3.1] });
  const opacity = v.interpolate({ inputRange: [0, 0.12, 1], outputRange: [0, 0.35, 0] });
  return <Animated.View style={[styles.ping, { borderColor: color, opacity, transform: [{ scale }] }]} />;
}

// Travel motifs drifting slowly upward — clean vector icons, no emoji.
type DrifterKind = "paw" | "pin" | "spark";
const DRIFTERS: { kind: DrifterKind; x: number; size: number; delay: number; dur: number; drift: number }[] = [
  { kind: "paw", x: -122, size: 16, delay: 800, dur: 7200, drift: 18 },
  { kind: "pin", x: 118, size: 15, delay: 2200, dur: 7800, drift: -16 },
  { kind: "spark", x: -66, size: 8, delay: 1500, dur: 6200, drift: 12 },
  { kind: "spark", x: 148, size: 6, delay: 3000, dur: 6800, drift: -12 },
  { kind: "paw", x: 58, size: 13, delay: 3800, dur: 8000, drift: 14 },
  { kind: "pin", x: -156, size: 12, delay: 4600, dur: 7400, drift: 20 },
];

function DrifterIcon({ kind, size }: { kind: DrifterKind; size: number }) {
  if (kind === "paw") return <MaterialCommunityIcons name="paw" size={size} color={ORANGE} />;
  if (kind === "pin") return <Ionicons name="location-sharp" size={size} color={NAVY} />;
  return <View style={{ width: size, height: size, borderRadius: 1.5, backgroundColor: ORANGE_LT, transform: [{ rotate: "45deg" }] }} />;
}

function Drifter({ kind, x, size, delay, dur, drift }: (typeof DRIFTERS)[number]) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(t, { toValue: 1, duration: dur, delay, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [t, dur, delay]);
  const translateY = t.interpolate({ inputRange: [0, 1], outputRange: [170, -280] });
  const translateX = t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [x, x + drift, x] });
  const opacity = t.interpolate({ inputRange: [0, 0.15, 0.8, 1], outputRange: [0, 0.3, 0.3, 0] });
  const rotate = t.interpolate({ inputRange: [0, 1], outputRange: ["-8deg", "10deg"] });
  return (
    <Animated.View style={{ position: "absolute", opacity, transform: [{ translateX }, { translateY }, { rotate }] }}>
      <DrifterIcon kind={kind} size={size} />
    </Animated.View>
  );
}

// A dotted "journey" that draws itself with a traveling marker.
function JourneyPath({ progress }: { progress: Animated.Value }) {
  const W = 200;
  const N = 11;
  const markerX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, W] });
  return (
    <View style={{ width: W, height: 22, justifyContent: "center" }}>
      <View style={styles.pathDots}>
        {Array.from({ length: N }).map((_, i) => {
          const p = (i / (N - 1)) * 0.9;
          const opacity = progress.interpolate({ inputRange: [p, p + 0.1], outputRange: [0.14, 1], extrapolate: "clamp" });
          const scale = progress.interpolate({ inputRange: [p, p + 0.1], outputRange: [0.55, 1], extrapolate: "clamp" });
          return <Animated.View key={i} style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: NAVY, opacity, transform: [{ scale }] }} />;
        })}
      </View>
      <Animated.View style={[styles.marker, { transform: [{ translateX: markerX }] }]}>
        <View style={styles.markerDot} />
      </Animated.View>
    </View>
  );
}

// Clip-rise word reveal.
function Word({ label, anim, color }: { label: string; anim: Animated.Value; color: string }) {
  const translateY = anim.interpolate({ inputRange: [0, 1], outputRange: [30, 0] });
  return (
    <View style={{ overflow: "hidden", paddingBottom: 2 }}>
      <Animated.Text style={[styles.taglineMain, { color, opacity: anim, transform: [{ translateY }] }]}>{label}</Animated.Text>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Story: splash fades out → pin appears → the monkey materializes → the
// Explotoe board slides in from the bottom and docks under it → journey path
// draws → brand promise reveals → CTA invites. ~3s to tappable.
// ─────────────────────────────────────────────────────────────────────────────
export default function LandingScreen() {
  const router = useRouter();

  // story beats
  const pin = useRef(new Animated.Value(0)).current;      // destination pin pop
  const enter = useRef(new Animated.Value(0)).current;    // step 1: monkey materializes
  const board = useRef(new Animated.Value(0)).current;    // step 2: board docks from below
  const land = useRef(new Animated.Value(0)).current;     // one-shot landing ring
  const path = useRef(new Animated.Value(0)).current;     // journey draw
  const w1 = useRef(new Animated.Value(0)).current;       // "Explore."
  const w2 = useRef(new Animated.Value(0)).current;       // "Every step."
  const sub = useRef(new Animated.Value(0)).current;      // subtitle
  const underline = useRef(new Animated.Value(0)).current;
  const btn = useRef(new Animated.Value(0)).current;

  // idle life (subtle after the intro)
  const breathe = useRef(new Animated.Value(0)).current;
  const bob = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;
  const halo = useRef(new Animated.Value(0)).current;
  const sweep = useRef(new Animated.Value(0)).current;

  // interaction
  const pressScale = useRef(new Animated.Value(1)).current;
  const exit = useRef(new Animated.Value(0)).current;
  const leavingRef = useRef(false);

  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Drop the white boot frame and go straight into the story.
    SplashScreen.hideAsync().catch(() => {});

    const idle: Animated.CompositeAnimation[] = [];
    const startLoop = (val: Animated.Value, dur: number) => {
      const l = Animated.loop(
        Animated.sequence([
          Animated.timing(val, { toValue: 1, duration: dur, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
          Animated.timing(val, { toValue: 0, duration: dur, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        ])
      );
      l.start();
      idle.push(l);
    };

    Animated.sequence([
      Animated.spring(pin, { toValue: 1, friction: 5, tension: 120, useNativeDriver: true }),
      Animated.delay(120),
      // step 1 — the monkey appears out of nowhere
      Animated.spring(enter, { toValue: 1, friction: 8, tension: 50, useNativeDriver: true }),
      Animated.delay(90),
      // step 2 — the Explotoe board slides in from the bottom and docks
      Animated.spring(board, { toValue: 1, friction: 7, tension: 58, useNativeDriver: true }),
    ]).start(() => {
      // step 3 — character assembled: ground ripple, idle life, then the copy
      Animated.timing(land, { toValue: 1, duration: 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
      startLoop(breathe, 3200);
      startLoop(bob, 2600);
      startLoop(sway, 4200);
      startLoop(halo, 2600);

      Animated.sequence([
        Animated.timing(path, { toValue: 1, duration: 800, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
        Animated.delay(100),
        Animated.stagger(130, [
          Animated.timing(w1, { toValue: 1, duration: 440, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          Animated.timing(w2, { toValue: 1, duration: 440, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          Animated.timing(sub, { toValue: 1, duration: 400, easing: Easing.out(Easing.ease), useNativeDriver: true }),
          Animated.spring(underline, { toValue: 1, friction: 7, tension: 70, useNativeDriver: true }),
        ]),
      ]).start(() => {
        setReady(true); // tappable the moment the button starts rising
        Animated.spring(btn, { toValue: 1, friction: 6.5, tension: 70, useNativeDriver: true }).start(() => {
          // one-shot light sweep across the CTA, then rest — no endless motion
          Animated.timing(sweep, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.ease), useNativeDriver: true }).start();
        });
      });
    });

    return () => idle.forEach((l) => l.stop());
  }, [pin, enter, board, land, path, w1, w2, sub, underline, btn, breathe, bob, sway, halo, sweep]);

  // ── premium exit: button compresses, screen warms, scene lifts, then route ──
  const handleGetStarted = () => {
    if (leavingRef.current) return;
    leavingRef.current = true;
    Animated.parallel([
      Animated.timing(pressScale, { toValue: 0.94, duration: 160, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      Animated.timing(exit, { toValue: 1, duration: 420, easing: Easing.inOut(Easing.cubic), useNativeDriver: true }),
    ]).start(() => {
      router.push("/signin");
      // restore after the transition so navigating back lands on a live screen
      setTimeout(() => {
        exit.setValue(0);
        pressScale.setValue(1);
        leavingRef.current = false;
      }, 600);
    });
  };

  const onPressIn = () =>
    Animated.spring(pressScale, { toValue: 0.96, friction: 6, tension: 220, useNativeDriver: true }).start();
  const onPressOut = () => {
    if (leavingRef.current) return;
    Animated.spring(pressScale, { toValue: 1, friction: 5, tension: 180, useNativeDriver: true }).start();
  };

  // ── derived transforms ──
  // step 1 — monkey materializes: fade from nothing with a soft scale settle
  const monkeyOpacity = enter.interpolate({ inputRange: [0, 0.6, 1], outputRange: [0, 1, 1] });
  const monkeyScale = enter.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] });
  const monkeyY = enter.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] });

  // step 2 — the board rises from below and docks under the monkey
  const boardOpacity = board.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0, 1, 1] });
  const boardY = board.interpolate({ inputRange: [0, 1], outputRange: [84, 0] });

  // idle life on the fully assembled character
  const idleScale = breathe.interpolate({ inputRange: [0, 1], outputRange: [1, 1.015] });
  const idleY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -5] });
  const idleRotate = sway.interpolate({ inputRange: [0, 1], outputRange: ["-0.8deg", "0.8deg"] });

  const pinScale = pin.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const pinOpacity = board.interpolate({ inputRange: [0, 0.7, 1], outputRange: [1, 1, 0] }); // fades as the board docks over it

  const landScale = land.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1.8] });
  const landOpacity = land.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.45, 0] });

  const introDone = board.interpolate({ inputRange: [0, 0.85, 1], outputRange: [0, 0, 1] });
  const haloOpacity = Animated.multiply(introDone, halo.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0.9] }));
  const haloScale = halo.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.06] });

  const shadowOpacity = Animated.multiply(introDone, bob.interpolate({ inputRange: [0, 1], outputRange: [0.14, 0.08] }));
  const shadowScale = bob.interpolate({ inputRange: [0, 1], outputRange: [1, 0.88] });

  const sweepX = sweep.interpolate({ inputRange: [0, 1], outputRange: [-SCREEN_W, SCREEN_W] });

  // exit choreography: whole scene drifts up and fades under a warming overlay
  const contentOpacity = exit.interpolate({ inputRange: [0, 1], outputRange: [1, 0] });
  const contentY = exit.interpolate({ inputRange: [0, 1], outputRange: [0, -26] });
  const overlayOpacity = exit.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });

  return (
    <SafeAreaView style={styles.root} edges={["top", "bottom"]}>
      <Animated.View style={{ flex: 1, width: "100%", opacity: contentOpacity, transform: [{ translateY: contentY }] }}>
        {/* ── Hero stage ── */}
        <View style={styles.stage}>
          <View style={styles.ambient} pointerEvents="none">
            <Sunburst />
            <RadarPing delay={0} color={ORANGE} />
            <RadarPing delay={1500} color={NAVY} />
            {DRIFTERS.map((d, i) => (
              <Drifter key={i} {...d} />
            ))}

            {/* soft halo bloom behind the mascot */}
            <Animated.View style={[styles.haloOuter, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]} />
            <Animated.View style={[styles.haloInner, { opacity: haloOpacity, transform: [{ scale: haloScale }] }]} />
          </View>

          {/* mascot + destination pin + contact shadow */}
          <View style={styles.heroColumn}>
            {/* destination pin the mascot lands on */}
            <Animated.View style={[styles.seedWrap, { opacity: pinOpacity, transform: [{ scale: pinScale }] }]}>
              <View style={styles.seedPin} />
              <View style={styles.seedRing} />
            </Animated.View>
            {/* one-shot ground ripple on landing */}
            <Animated.View style={[styles.landRing, { opacity: landOpacity, transform: [{ scale: landScale }] }]} />
            <Animated.View style={[styles.shadow, { opacity: shadowOpacity, transform: [{ scaleX: shadowScale }] }]} />
            <Animated.View
              style={[styles.mascotBox, { transform: [{ translateY: idleY }, { scale: idleScale }, { rotate: idleRotate }] }]}
            >
              {/* step 1 — the monkey (artwork above the board line) */}
              <Animated.View
                style={[styles.monkeySlice, { opacity: monkeyOpacity, transform: [{ translateY: monkeyY }, { scale: monkeyScale }] }]}
              >
                <Image source={MASCOT} style={styles.mascotArt} resizeMode="stretch" />
              </Animated.View>
              {/* step 2 — the Explotoe board (artwork below the line), sliding up to dock */}
              <Animated.View
                style={[styles.boardSlice, { opacity: boardOpacity, transform: [{ translateY: boardY }] }]}
              >
                <Image source={MASCOT} style={[styles.mascotArt, { marginTop: -BOARD_CUT_PX }]} resizeMode="stretch" />
              </Animated.View>
            </Animated.View>
            <View style={styles.pathAnchor}>
              <JourneyPath progress={path} />
            </View>
          </View>
        </View>

        {/* ── Brand promise ── */}
        <View style={styles.taglineWrap}>
          <View style={styles.taglineRow}>
            <Word label="Explore." anim={w1} color={NAVY} />
            <View style={{ width: 8 }} />
            <Word label="Every step." anim={w2} color={ORANGE} />
          </View>
          <Animated.View style={[styles.underline, { opacity: underline, transform: [{ scaleX: underline }] }]} />
          <Animated.Text
            style={[
              styles.taglineSub,
              { opacity: sub, transform: [{ translateY: sub.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] },
            ]}
          >
            Your travel buddy for stays, treks, rides, and local adventures.
          </Animated.Text>
        </View>

        {/* ── Get Started ── */}
        <Animated.View
          style={[
            styles.buttonWrap,
            {
              opacity: btn,
              transform: [
                { translateY: btn.interpolate({ inputRange: [0, 1], outputRange: [46, 0] }) },
                { scale: pressScale },
              ],
            },
          ]}
          pointerEvents={ready ? "auto" : "none"}
        >
          <Pressable style={styles.button} onPress={handleGetStarted} onPressIn={onPressIn} onPressOut={onPressOut}>
            <View style={styles.buttonInner}>
              <Text style={styles.buttonText}>Get Started</Text>
              <Ionicons name="arrow-forward" size={19} color={ORANGE_LT} style={{ marginLeft: 8 }} />
            </View>
            {/* one-shot light sweep */}
            <Animated.View style={[styles.sweep, { transform: [{ rotate: "18deg" }, { translateX: sweepX }] }]} />
          </Pressable>
          <View style={styles.hintRow}>
            <MaterialCommunityIcons name="paw" size={12} color="#A79F95" />
            <Text style={styles.hint}>Let&apos;s go exploring</Text>
          </View>
        </Animated.View>
      </Animated.View>

      {/* warm wash that carries the eye into the sign-in screen */}
      <Animated.View pointerEvents="none" style={[styles.exitOverlay, { opacity: overlayOpacity }]} />
    </SafeAreaView>
  );
}

const RAY_SIZE = 300;
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: "#ffffff", alignItems: "center", justifyContent: "space-between" },

  stage: { flex: 1, width: "100%", alignItems: "center", justifyContent: "center" },
  ambient: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },

  sunWrap: { position: "absolute", width: RAY_SIZE, height: RAY_SIZE, alignItems: "center", justifyContent: "center" },
  ray: { position: "absolute", left: RAY_SIZE / 2 - 2.5, top: 0, width: 5, height: RAY_SIZE, borderRadius: 3, backgroundColor: RAY },

  ping: { position: "absolute", width: 96, height: 96, borderRadius: 48, borderWidth: 2 },

  haloOuter: { position: "absolute", width: 300, height: 300, borderRadius: 150, backgroundColor: HALO_O },
  haloInner: { position: "absolute", width: 200, height: 200, borderRadius: 100, backgroundColor: HALO_N },

  heroColumn: { alignItems: "center", justifyContent: "center" },
  seedWrap: { position: "absolute", bottom: 30, alignItems: "center", justifyContent: "center" },
  seedPin: { width: 16, height: 16, borderRadius: 8, backgroundColor: ORANGE, borderWidth: 2.5, borderColor: "#fff" },
  seedRing: { position: "absolute", width: 30, height: 30, borderRadius: 15, borderWidth: 1.5, borderColor: ORANGE_LT },
  landRing: { position: "absolute", bottom: 22, width: 110, height: 30, borderRadius: 55, borderWidth: 2, borderColor: ORANGE_LT },
  shadow: { position: "absolute", bottom: 24, width: 150, height: 20, borderRadius: 10, backgroundColor: NAVY },
  mascotBox: { width: ART_W, height: ART_H },
  monkeySlice: { position: "absolute", top: 0, left: 0, width: ART_W, height: BOARD_CUT_PX, overflow: "hidden" },
  boardSlice: { position: "absolute", top: BOARD_CUT_PX, left: 0, width: ART_W, height: ART_H - BOARD_CUT_PX, overflow: "hidden" },
  mascotArt: { width: ART_W, height: ART_H },
  pathAnchor: { marginTop: -6 },

  pathDots: { flexDirection: "row", justifyContent: "space-between", position: "absolute", left: 0, right: 0, alignItems: "center" },
  marker: { position: "absolute", left: -7 },
  markerDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: ORANGE, borderWidth: 2.5, borderColor: "#fff" },

  taglineWrap: { alignItems: "center", paddingHorizontal: 30, marginBottom: 6 },
  taglineRow: { flexDirection: "row", alignItems: "flex-end", flexWrap: "wrap", justifyContent: "center" },
  taglineMain: { fontSize: 25, fontWeight: "800", letterSpacing: 0.2 },
  underline: { width: 60, height: 3, borderRadius: 2, backgroundColor: ORANGE, marginTop: 8 },
  taglineSub: { fontSize: 13, color: "#7A756E", textAlign: "center", marginTop: 12, lineHeight: 19 },

  buttonWrap: { width: "100%", paddingHorizontal: 22, paddingBottom: 8, alignItems: "center" },
  button: {
    height: 58, borderRadius: 40, backgroundColor: NAVY, width: "100%", overflow: "hidden",
    alignItems: "center", justifyContent: "center",
    shadowColor: NAVY, shadowOpacity: 0.32, shadowRadius: 16, shadowOffset: { width: 0, height: 9 }, elevation: 9,
  },
  buttonInner: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  sweep: { position: "absolute", top: -30, bottom: -30, width: 46, backgroundColor: "rgba(255,255,255,0.28)" },
  hintRow: { flexDirection: "row", alignItems: "center", marginTop: 12, gap: 5 },
  hint: { fontSize: 11, color: "#A79F95", fontWeight: "600" },

  exitOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: CREAM },
});
