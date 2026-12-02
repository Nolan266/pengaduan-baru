// Layar sambutan: 3 slide singkat setelah daftar akun (bisa dilewati).
import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, Pressable, Animated, Easing, Linking, ScrollView, Platform, PanResponder, useColorScheme,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme, LIGHT, DARK } from './aduan/theme';
import { Txt } from './aduan/ui';

const NATIVE = Platform.OS !== 'web';
const BLUE = '#2563eb';
const GREEN = '#059669';
const TOTAL = 3;

// Sama seperti di AuthGate: pakai tema provider kalau ada, kalau tidak ikuti tema sistem
function useColors() {
  const theme = useTheme();
  const scheme = useColorScheme();
  const insideProvider = theme.dark || theme.c !== LIGHT;
  if (insideProvider) return theme.c;
  return scheme === 'dark' ? DARK : LIGHT;
}

/* ───────────── animasi kecil ───────────── */

// Fade + geser dari bawah; diputar ulang setiap `active` jadi true
function FadeUp({ active, delay = 0, children, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (active) {
      v.setValue(0);
      Animated.timing(v, { toValue: 1, duration: 320, delay, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }).start();
    }
  }, [active, delay, v]);
  return (
    <Animated.View style={[{ opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] }, style]}>
      {children}
    </Animated.View>
  );
}

// Muncul membal dari kecil
function PopIn({ active, children }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (active) {
      v.setValue(0);
      Animated.spring(v, { toValue: 1, friction: 5, tension: 120, useNativeDriver: NATIVE }).start();
    }
  }, [active, v]);
  return (
    <Animated.View
      style={{
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.5, 1] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

// Pembungkus yang mengecil sedikit saat ditekan
function Press({ onPress, children, style, outerStyle }) {
  const s = useRef(new Animated.Value(1)).current;
  const to = (v) => Animated.spring(s, { toValue: v, friction: 6, tension: 220, useNativeDriver: NATIVE }).start();
  return (
    <Pressable onPress={onPress} onPressIn={() => to(0.95)} onPressOut={() => to(1)} style={outerStyle}>
      <Animated.View style={[{ transform: [{ scale: s }] }, Platform.OS === 'web' ? { userSelect: 'none' } : null, style]}>{children}</Animated.View>
    </Pressable>
  );
}

/* ───────────── kerangka slide ───────────── */

function Hero({ icon, decor, active, n }) {
  const b = useRef(new Animated.Value(1)).current;
  const bounce = () =>
    Animated.sequence([
      Animated.timing(b, { toValue: 0.82, duration: 90, useNativeDriver: NATIVE }),
      Animated.spring(b, { toValue: 1, friction: 3, tension: 160, useNativeDriver: NATIVE }),
    ]).start();
  return (
    <LinearGradient
      colors={['#000000', '#0b1120', '#1e293b']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ height: 210, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}
    >
      <View style={{ position: 'absolute', left: 18, bottom: 20, flexDirection: 'row', gap: 10, opacity: 0.12 }}>
        {decor.map((d) => <FontAwesome6 key={d} name={d} size={30} color="#fff" />)}
      </View>
      <View style={{ position: 'absolute', top: 20, left: 20, backgroundColor: '#fde68a', borderRadius: 5, paddingVertical: 3, paddingHorizontal: 8 }}>
        <Text style={{ color: '#422006', fontSize: 9, fontWeight: '800' }}>{`PANDUAN ${n}/${TOTAL}`}</Text>
      </View>
      <PopIn active={active}>
        <Pressable onPress={bounce}>
          <Animated.View
            style={{
              width: 92, height: 92, borderRadius: 46, alignItems: 'center', justifyContent: 'center',
              backgroundColor: '#ffffff1f', borderWidth: 1, borderColor: '#ffffff33', transform: [{ scale: b }],
            }}
          >
            <FontAwesome6 name={icon} size={36} color="#fff" />
          </Animated.View>
        </Pressable>
      </PopIn>
    </LinearGradient>
  );
}

function Slide({ W, c, active, n, icon, decor, title, subtitle, children }) {
  return (
    <View style={{ width: W }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 190 }}>
        <Hero icon={icon} decor={decor} active={active} n={n} />
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          <FadeUp active={active}>
            <Txt bold style={{ fontSize: 22, color: c.title }}>{title}</Txt>
            <Txt secondary style={{ marginTop: 4, lineHeight: 19 }}>{subtitle}</Txt>
          </FadeUp>
          <FadeUp active={active} delay={120} style={{ marginTop: 16 }}>{children}</FadeUp>
        </View>
      </ScrollView>
    </View>
  );
}

/* ───────────── slide 1: cara membuat aduan ───────────── */

function StepItem({ n, title, text, done, onPress, c }) {
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    pop.setValue(0);
    if (done) Animated.spring(pop, { toValue: 1, friction: 4, tension: 140, useNativeDriver: NATIVE }).start();
  }, [done, pop]);
  return (
    <Press
      onPress={onPress}
      outerStyle={{ marginBottom: 10 }}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 16, borderWidth: 1.5,
        backgroundColor: c.surface, borderColor: done ? '#34d399' : c.edge,
      }}
    >
      <View
        style={{
          width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center',
          backgroundColor: done ? '#d1fae5' : c.indigoBg,
        }}
      >
        {done ? (
          <Animated.View style={{ transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }] }}>
            <FontAwesome6 name="check" size={14} color={GREEN} />
          </Animated.View>
        ) : (
          <Text style={{ fontSize: 14, fontWeight: '800', color: c.indigoText }}>{n}</Text>
        )}
      </View>
      <View style={{ flex: 1 }}>
        <Txt bold style={{ fontSize: 14 }}>{title}</Txt>
        <Txt secondary small style={{ marginTop: 1 }}>{text}</Txt>
      </View>
    </Press>
  );
}

function CreateSteps({ c }) {
  const items = [
    ['Pilih kategori', 'Di Beranda, ketuk kategori aduan yang sesuai.'],
    ['Isi detail & lokasi', 'Tulis keluhanmu, tambahkan foto dan lokasi.'],
    ['Kirim aduan', 'Tekan kirim, aduanmu langsung tercatat.'],
  ];
  const [done, setDone] = useState([false, false, false]);
  const all = done.every(Boolean);
  const toggle = (i) => setDone((d) => d.map((v, k) => (k === i ? !v : v)));
  return (
    <View>
      {items.map(([t, x], i) => (
        <StepItem key={t} n={i + 1} title={t} text={x} done={done[i]} onPress={() => toggle(i)} c={c} />
      ))}
      {all ? (
        <FadeUp active>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#d1fae5', borderRadius: 12, padding: 10 }}>
            <FontAwesome6 name="circle-check" size={14} color={GREEN} />
            <Text style={{ flex: 1, color: '#047857', fontSize: 12, fontWeight: '700' }}>Mantap, kamu siap membuat aduan pertama!</Text>
          </View>
        </FadeUp>
      ) : (
        <Txt secondary small style={{ marginTop: 2 }}>Ketuk tiap langkah untuk menandainya.</Txt>
      )}
    </View>
  );
}

/* ───────────── slide 2: memantau aduan ───────────── */

const STAGES = [
  ['Dibuat', 'file-pen', 'Aduanmu diterima dan masuk antrean petugas.'],
  ['Diproses', 'hourglass-half', 'Petugas menindaklanjuti. Kamu dapat kabar lewat tab Notif.'],
  ['Selesai', 'circle-check', 'Masalah sudah ditangani. Riwayatnya tersimpan di tab Aduan.'],
];

function StageNode({ icon, label, reached, current, onPress, c }) {
  const s = useRef(new Animated.Value(current ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(s, { toValue: current ? 1 : 0, friction: 4, tension: 160, useNativeDriver: NATIVE }).start();
  }, [current, s]);
  return (
    <Pressable onPress={onPress} hitSlop={6} style={{ flex: 1, alignItems: 'center' }}>
      <Animated.View
        style={{
          width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2,
          backgroundColor: reached ? BLUE : c.surface, borderColor: reached ? BLUE : c.edge,
          transform: [{ scale: s.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }],
        }}
      >
        <FontAwesome6 name={icon} size={16} color={reached ? '#fff' : '#94a3b8'} />
      </Animated.View>
      <Text style={{ marginTop: 8, fontSize: 12, fontWeight: current ? '800' : '600', color: current ? c.title : c.secondary }}>{label}</Text>
    </Pressable>
  );
}

function Tracker({ c }) {
  const [sel, setSel] = useState(0);
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(p, { toValue: sel / (STAGES.length - 1), duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
  }, [sel, p]);
  return (
    <View>
      <View style={{ position: 'relative' }}>
        <View style={{ position: 'absolute', top: 20, left: '16.66%', right: '16.66%', height: 4, borderRadius: 2, backgroundColor: c.edge }}>
          <Animated.View
            style={{ height: 4, borderRadius: 2, backgroundColor: BLUE, width: p.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }}
          />
        </View>
        <View style={{ flexDirection: 'row' }}>
          {STAGES.map(([label, icon], i) => (
            <StageNode key={label} icon={icon} label={label} reached={i <= sel} current={i === sel} onPress={() => setSel(i)} c={c} />
          ))}
        </View>
      </View>
      <FadeUp key={sel} active style={{ marginTop: 18 }}>
        <View style={{ backgroundColor: c.surface, borderWidth: 1, borderColor: c.edge, borderRadius: 16, padding: 14 }}>
          <Txt bold style={{ fontSize: 14, color: c.title }}>{STAGES[sel][0]}</Txt>
          <Txt secondary style={{ marginTop: 4, lineHeight: 19 }}>{STAGES[sel][2]}</Txt>
        </View>
      </FadeUp>
      <Txt secondary small style={{ marginTop: 10 }}>Ketuk tiap tahap untuk melihat penjelasannya.</Txt>
    </View>
  );
}

/* ───────────── slide 3: nomor penting ───────────── */

const NUMS = [
  ['112', 'Darurat umum', 'phone-volume', '#ef4444'],
  ['110', 'Polisi', 'shield-halved', '#3b82f6'],
  ['113', 'Pemadam kebakaran', 'fire-extinguisher', '#f97316'],
  ['119', 'Ambulans', 'truck-medical', '#10b981'],
  ['115', 'SAR Basarnas', 'life-ring', '#06b6d4'],
  ['123', 'Gangguan listrik PLN', 'bolt', '#eab308'],
];

function Numbers({ c }) {
  const [last, setLast] = useState(null);
  const call = (num, label) => {
    setLast(`${label} (${num})`);
    Linking.openURL(`tel:${num}`).catch(() => {});
  };
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10 }}>
        {NUMS.map(([num, label, icon, tint]) => (
          <Press
            key={num}
            onPress={() => call(num, label)}
            outerStyle={{ width: '48.5%' }}
            style={{ padding: 12, borderRadius: 16, borderWidth: 1, backgroundColor: c.surface, borderColor: c.edge }}
          >
            <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: `${tint}22` }}>
              <FontAwesome6 name={icon} size={14} color={tint} />
            </View>
            <Txt bold style={{ fontSize: 22, marginTop: 8, color: c.title }}>{num}</Txt>
            <Txt secondary style={{ fontSize: 11, marginTop: 1 }}>{label}</Txt>
          </Press>
        ))}
      </View>
      <Txt secondary small style={{ marginTop: 12 }}>
        {last ? `Membuka telepon ke ${last}…` : 'Ketuk kartu untuk menelepon (di HP akan membuka aplikasi telepon).'}
      </Txt>
    </View>
  );
}

/* ───────────── layar utama ───────────── */

export default function Welcome({ name, onDone }) {
  const c = useColors();
  const [W, setW] = useState(0);
  const [index, setIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current; // posisi geser (px)
  const indexRef = useRef(0);
  const WRef = useRef(0);
  const startX = useRef(0);
  WRef.current = W;
  const first = (name || '').trim().split(/\s+/)[0];
  const last = index === TOTAL - 1;

  // Pindah ke slide tertentu dengan animasi
  const goTo = useRef((i) => {
    const n = Math.max(0, Math.min(TOTAL - 1, i));
    indexRef.current = n;
    setIndex(n);
    Animated.timing(scrollX, {
      toValue: n * WRef.current, duration: 300, easing: Easing.out(Easing.cubic), useNativeDriver: false,
    }).start();
  }).current;

  // Geser dengan jari atau mouse
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 8 && Math.abs(g.dx) > Math.abs(g.dy) * 1.5,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        scrollX.stopAnimation((v) => { startX.current = v; });
      },
      onPanResponderMove: (_, g) => {
        const max = (TOTAL - 1) * WRef.current;
        let x = startX.current - g.dx;
        if (x < 0) x /= 3; // tahan di ujung kiri
        else if (x > max) x = max + (x - max) / 3; // tahan di ujung kanan
        scrollX.setValue(x);
      },
      onPanResponderRelease: (_, g) => {
        const w = WRef.current;
        let n = indexRef.current;
        if (g.dx < -w * 0.2 || g.vx < -0.5) n += 1;
        else if (g.dx > w * 0.2 || g.vx > 0.5) n -= 1;
        goTo(n);
      },
      onPanResponderTerminate: () => goTo(indexRef.current),
    }),
  ).current;

  // Rapikan posisi kalau lebar layar berubah
  useEffect(() => {
    if (W) scrollX.setValue(indexRef.current * W);
  }, [W, scrollX]);

  // Panah kiri/kanan di keyboard (web)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return undefined;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') goTo(indexRef.current + 1);
      else if (e.key === 'ArrowLeft') goTo(indexRef.current - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo]);

  const next = () => (last ? onDone() : goTo(index + 1));
  const back = () => goTo(index - 1);

  const slides = [
    {
      icon: 'pen-to-square', decor: ['bullhorn', 'camera', 'location-dot'],
      title: 'Buat aduan dengan mudah',
      subtitle: `${first ? `Halo ${first}! ` : ''}Laporkan masalah fasilitas umum dalam hitungan menit.`,
      body: <CreateSteps c={c} />,
    },
    {
      icon: 'list-check', decor: ['bell', 'clock', 'circle-check'],
      title: 'Pantau progres aduanmu',
      subtitle: 'Lihat sampai mana aduanmu ditangani, tanpa perlu bertanya ke mana-mana.',
      body: <Tracker c={c} />,
    },
    {
      icon: 'phone-volume', decor: ['shield-halved', 'truck-medical', 'bolt'],
      title: 'Nomor penting',
      subtitle: 'Untuk keadaan darurat, hubungi layanan ini langsung. Aduan biasa cukup lewat aplikasi.',
      body: <Numbers c={c} />,
    },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: c.screen }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
      <View
        style={[{ flex: 1, overflow: 'hidden' }, Platform.OS === 'web' ? { userSelect: 'none', touchAction: 'pan-y' } : null]}
        {...pan.panHandlers}
      >
        {W > 0 && (
          <Animated.View
            style={{ flex: 1, flexDirection: 'row', width: W * TOTAL, transform: [{ translateX: Animated.multiply(scrollX, -1) }] }}
          >
            {slides.map((s, i) => (
              <Slide key={s.title} W={W} c={c} active={index === i} n={i + 1} icon={s.icon} decor={s.decor} title={s.title} subtitle={s.subtitle}>
                {s.body}
              </Slide>
            ))}
          </Animated.View>
        )}
      </View>

      {/* Tombol lewati */}
      {!last && (
        <Pressable
          onPress={onDone}
          hitSlop={8}
          style={{
            position: 'absolute', top: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 6,
            backgroundColor: '#ffffff1f', borderRadius: 99, paddingVertical: 6, paddingHorizontal: 12,
          }}
        >
          <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Lewati</Text>
          <FontAwesome6 name="xmark" size={11} color="#fff" />
        </Pressable>
      )}

      {/* Titik indikator + tombol kembali / lanjut */}
      <View
        style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 22,
          backgroundColor: c.screen, borderTopWidth: 1, borderTopColor: c.edge,
        }}
      >
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6, marginBottom: 14 }}>
          {slides.map((_, i) => {
            const range = [(i - 1) * W, i * W, (i + 1) * W];
            return (
              <Pressable key={i} hitSlop={8} onPress={() => goTo(i)}>
                <Animated.View
                  style={{
                    height: 6, borderRadius: 3, backgroundColor: BLUE,
                    width: W ? scrollX.interpolate({ inputRange: range, outputRange: [6, 22, 6], extrapolate: 'clamp' }) : 6,
                    opacity: W ? scrollX.interpolate({ inputRange: range, outputRange: [0.3, 1, 0.3], extrapolate: 'clamp' }) : 0.3,
                  }}
                />
              </Pressable>
            );
          })}
        </View>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          {index > 0 && (
            <Press
              onPress={back}
              outerStyle={{ width: 112 }}
              style={{
                borderRadius: 14, paddingVertical: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
                borderWidth: 1.5, borderColor: c.edge, backgroundColor: c.surface,
              }}
            >
              <FontAwesome6 name="arrow-left" size={13} color={c.link} />
              <Text style={{ color: c.link, fontSize: 14, fontWeight: '800' }}>Kembali</Text>
            </Press>
          )}
          <Press onPress={next} outerStyle={{ flex: 1 }}>
            <LinearGradient
              colors={['#2563eb', '#4f46e5']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{ borderRadius: 14, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}
            >
              <Text style={{ color: '#fff', fontSize: 15, fontWeight: '800' }}>{last ? 'Mulai Sekarang' : 'Lanjut'}</Text>
              <FontAwesome6 name={last ? 'check' : 'arrow-right'} size={14} color="#fff" />
            </LinearGradient>
          </Press>
        </View>
      </View>
    </View>
  );
}