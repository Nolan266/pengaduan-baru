// Detail aduan (timeline). Aduan tidak bisa diubah atau dibatalkan setelah dikirim.
import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { FontAwesome6 } from '@expo/vector-icons';
import { stamp } from '../format';
import { MediaGallery } from '../media';
import { useTheme, useRC } from '../theme';
import { Txt, Card, Btn, Badge, Progress, PageTop } from '../ui';

export function ReportDetailPage({ r, events, onBack }) {
  const { c } = useTheme();
  const rc = useRC();
  // data.events berurutan terbaru-dulu; timeline dibaca dari yang paling awal
  const steps = events.filter((e) => e.report === r.id).slice().reverse();
  const rows = [['Kategori', r.category], ['Instansi', r.agency || '-'], ['Dibuat', stamp(r.createdAt)], ['Lokasi', r.location], ['Uraian', r.description]];

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }} refreshControl={rc}>
      <PageTop title="Detail Aduan" right={<Btn icon="chevron-left" title="Kembali" onPress={onBack} />} />

      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Txt small secondary>Nomor tiket (tekan lama untuk menyalin)</Txt>
          <Badge status={r.status} />
        </View>
        <Text selectable style={{ fontSize: 17, fontWeight: '800', color: c.title, letterSpacing: 0.5, marginTop: 4 }}>{r.id}</Text>
        <Txt bold style={{ fontSize: 15, marginTop: 10 }}>{r.title}</Txt>
        <Progress value={r.progress} />
        <Txt small secondary>Progress {r.progress}%</Txt>
      </Card>

      {/* Peringatan: aduan terkunci setelah dikirim */}
      <Card>
        <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
          <FontAwesome6 name="triangle-exclamation" size={16} color="#d97706" style={{ marginTop: 2 }} />
          <View style={{ flex: 1 }}>
            <Txt bold style={{ color: '#d97706' }}>Perhatian</Txt>
            <Txt small secondary style={{ marginTop: 2 }}>
              Aduan yang sudah dikirim tidak dapat diubah, dihapus, atau dibatalkan. Pantau perkembangannya di halaman ini.
            </Txt>
          </View>
        </View>
      </Card>

      <Card>
        {rows.map(([k, v]) => (
          <View key={k} style={{ flexDirection: 'row', marginBottom: 8 }}>
            <Txt small secondary style={{ width: 76 }}>{k}</Txt>
            <Txt small style={{ flex: 1 }}>{v}</Txt>
          </View>
        ))}
      </Card>

      {r.media.length ? (
        <Card>
          <Txt bold>Foto</Txt>
          <MediaGallery items={r.media} />
          <Txt small secondary>Ketuk foto untuk memperbesar.</Txt>
        </Card>
      ) : null}

      <Card>
        <Txt bold style={{ marginBottom: 12 }}>Perkembangan aduan</Txt>
        {steps.length ? steps.map((e, i) => {
          const last = i === steps.length - 1;
          return (
            <View key={e.id} style={{ flexDirection: 'row', gap: 12 }}>
              <View style={{ alignItems: 'center', width: 24 }}>
                <View style={{ width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center',
                  backgroundColor: last ? '#2563eb' : '#dbeafe' }}>
                  <FontAwesome6 name={e.icon} size={11} color={last ? '#fff' : '#2563eb'} />
                </View>
                {!last && <View style={{ width: 2, flex: 1, backgroundColor: c.edge, marginVertical: 2 }} />}
              </View>
              <View style={{ flex: 1, paddingBottom: last ? 0 : 16 }}>
                <Txt bold>{e.status}</Txt>
                <Txt style={{ marginTop: 2 }}>{e.body}</Txt>
                <Txt small secondary style={{ marginTop: 2 }}>{stamp(e.time)}</Txt>
              </View>
            </View>
          );
        }) : <Txt small secondary>Belum ada riwayat.</Txt>}
      </Card>
    </ScrollView>
  );
}