// src/aduan/CctvSection.js
// Web:    npm i hls.js
// Native: npx expo install expo-video
import React, { useEffect, useRef, useState } from 'react';
import { View, ScrollView, Modal, Platform } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { useTheme } from './theme';
import { Txt, Card, Btn } from './ui';
import { getCctvLive } from '../api'; // src/api.js

/* ───────────── Pemutar web (HLS lewat hls.js) ───────────── */
function WebPlayer({ url, height }) {
  const ref = useRef(null);
  useEffect(() => {
    let hls;
    let batal = false;
    (async () => {
      const Hls = (await import('hls.js')).default;
      if (batal || !ref.current) return;
      if (Hls.isSupported()) {
        hls = new Hls();
        hls.loadSource(url);
        hls.attachMedia(ref.current);
      } else {
        ref.current.src = url; // Safari memutar HLS langsung
      }
    })();
    return () => { batal = true; if (hls) hls.destroy(); };
  }, [url]);
  return <video ref={ref} autoPlay muted playsInline controls style={{ width: '100%', height, borderRadius: 12, background: '#000', objectFit: 'cover' }} />;
}

/* ───────────── Pemutar native (expo-video) ───────────── */
function NativePlayer({ url, height }) {
  // Di-require di sini supaya bundle web tidak ikut memuat expo-video
  const { useVideoPlayer, VideoView } = require('expo-video');
  const player = useVideoPlayer(url, (p) => { p.muted = true; p.play(); });
  return <VideoView player={player} style={{ width: '100%', height, borderRadius: 12 }} nativeControls />;
}

const Player = ({ url, height }) =>
  Platform.OS === 'web' ? <WebPlayer key={url} url={url} height={height} /> : <NativePlayer key={url} url={url} height={height} />;

export default function CctvSection() {
  const { c } = useTheme();
  const [data, setData] = useState(null);
  const [aktif, setAktif] = useState(null);
  const [big, setBig] = useState(false);

  useEffect(() => {
    let hidup = true;
    const muat = () =>
      getCctvLive()
        .then((d) => hidup && setData(d))
        .catch(() => hidup && setData({ terhubung: false, cameras: [] }));
    muat();
    const t = setInterval(muat, 15000); // cek status tiap 15 detik
    return () => { hidup = false; clearInterval(t); };
  }, []);

  const Judul = (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
      <Txt bold><FontAwesome6 name="video" size={12} color={c.ink} />  CCTV Publik</Txt>
    </View>
  );

  if (!data) {
    return <Card>{Judul}<Txt small secondary>Memuat CCTV…</Txt></Card>;
  }

  // Belum ada kamera yang aktif (atau MediaMTX belum jalan)
  if (!data.terhubung) {
    return (
      <Card>
        {Judul}
        <View style={{ paddingVertical: 26, alignItems: 'center' }}>
          <FontAwesome6 name="video-slash" size={26} color={c.secondary} />
          <Txt bold style={{ marginTop: 10 }}>Perangkat belum terhubung</Txt>
          <Txt small secondary style={{ marginTop: 4, textAlign: 'center' }}>
            Belum ada kamera CCTV yang aktif saat ini.
          </Txt>
        </View>
      </Card>
    );
  }

  const cam = data.cameras.find((x) => x.id_cctv === aktif && x.online) || data.cameras.find((x) => x.online);
  const info = [cam.lokasi_detail, cam.dinas_pengampu].filter(Boolean).join(' · ');

  return (
    <Card>
      {Judul}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }} contentContainerStyle={{ gap: 6 }}>
        {data.cameras.map((x) => (
          <Btn key={x.id_cctv} title={x.nama_kamera + (x.online ? '' : ' · offline')}
            active={x.id_cctv === cam.id_cctv} onPress={() => x.online && setAktif(x.id_cctv)} />
        ))}
      </ScrollView>

      <Player url={cam.hlsUrl} height={150} />

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, gap: 8 }}>
        <Txt small secondary style={{ flex: 1 }}>{info}</Txt>
        <Txt small bold style={{ color: '#059669' }}>Online{cam.kondisi_arus ? ` · ${cam.kondisi_arus}` : ''}</Txt>
      </View>
      <Btn primary title="Perbesar CCTV" onPress={() => setBig(true)} style={{ marginTop: 8 }} />

      <Modal visible={big} animationType="slide" transparent onRequestClose={() => setBig(false)}>
        <View style={{ flex: 1, backgroundColor: '#020617cc', justifyContent: 'center', padding: 14 }}>
          <View style={{ backgroundColor: c.surface, borderRadius: 20, padding: 16, borderWidth: 1, borderColor: c.edge }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <Txt bold style={{ fontSize: 15 }}>{cam.nama_kamera}</Txt>
              <Btn title="Tutup" onPress={() => setBig(false)} />
            </View>
            {big && <Player url={cam.hlsUrl} height={240} />}
            <Txt small secondary style={{ marginTop: 10 }}>{info} · Online</Txt>
          </View>
        </View>
      </Modal>
    </Card>
  );
}