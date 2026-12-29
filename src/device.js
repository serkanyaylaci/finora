import * as Bio from "expo-local-authentication";
import * as N from "expo-notifications";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
N.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});
export async function unlock() {
  const r = await Bio.authenticateAsync({
    promptMessage: "Finora kilidini aç",
    cancelLabel: "Vazgeç",
  });
  if (!r.success) throw Error("Doğrulama tamamlanamadı.");
}
export async function remind(p) {
  if (Platform.OS === "android")
    await N.setNotificationChannelAsync("bills", {
      name: "Ödemeler",
      importance: N.AndroidImportance.DEFAULT,
    });
  if (!(await N.requestPermissionsAsync()).granted)
    throw Error("Bildirim izni gerekli.");
  const date = new Date(p.date + "T09:00:00");
  if (date <= new Date()) throw Error("Gelecekteki bir tarih seçin.");
  await N.scheduleNotificationAsync({
    content: { title: "Finora", body: "Bugünkü ödeme planınızı kontrol edin." },
    trigger: {
      type: N.SchedulableTriggerInputTypes.DATE,
      date,
      channelId: "bills",
    },
  });
}
export async function share(d) {
  if (!(await Sharing.isAvailableAsync()))
    throw Error("Paylaşım kullanılamıyor.");
  const cell = (x) =>
    '"' +
    String(x ?? "")
      .replace(/^[\s]*[=+@-]/, (s) => "'" + s)
      .replace(/"/g, '""') +
    '"';
  const name = (id) => d.wallets.find((w) => w.id === id)?.name;
  const rows = d.rows.map((r) =>
    [
      r.date,
      r.kind,
      name(r.wallet),
      name(r.dest),
      r.category,
      (r.amount / 100).toFixed(2).replace(".", ","),
      r.note,
    ]
      .map(cell)
      .join(";"),
  );
  const file = new File(Paths.cache, "finora.csv");
  file.create({ overwrite: true });
  file.write(
    "\uFEFFTarih;Tür;Cüzdan;Hedef;Kategori;TL;Not\r\n" + rows.join("\r\n"),
  );
  await Sharing.shareAsync(file.uri, { mimeType: "text/csv" });
}
