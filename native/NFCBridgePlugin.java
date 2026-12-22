package com.nfcstudio.app;

import android.nfc.NfcAdapter;
import android.nfc.Tag;
import android.nfc.NdefMessage;
import android.nfc.NdefRecord;
import android.app.Activity;
import android.util.Base64;
import android.os.Bundle;
import android.nfc.tech.Ndef;
import android.nfc.tech.NdefFormatable;
import android.nfc.tech.MifareClassic;
import android.nfc.tech.MifareUltralight;
import android.nfc.tech.NfcF;
import android.nfc.tech.NfcA;
import android.nfc.tech.NfcB;
import android.nfc.tech.NfcV;
import android.nfc.tech.IsoDep;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.nio.charset.Charset;
import java.util.Locale;

@CapacitorPlugin(name = "NFCBridge")
public class NFCBridgePlugin extends Plugin implements NfcAdapter.ReaderCallback {
  private NfcAdapter adapter;
  private String pendingType = null;
  private String pendingText = null;

  @PluginMethod public void isAvailable(PluginCall call) {
    Activity a = getActivity();
    adapter = NfcAdapter.getDefaultAdapter(a);
    JSObject ret = new JSObject();
    boolean has = adapter != null;
    boolean enabled = has && adapter.isEnabled();
    ret.put("available", has);
    ret.put("adapterEnabled", enabled);
    ret.put("supported", has);
    ret.put("enabled", enabled);
    ret.put("message", !has ? "Perangkat tidak memiliki NFC." : (!enabled ? "Aktifkan NFC pada Pengaturan Android." : "NFC siap digunakan."));
    call.resolve(ret);
  }

  @PluginMethod public void startScan(PluginCall call) {
    adapter = NfcAdapter.getDefaultAdapter(getActivity());
    if (adapter == null || !adapter.isEnabled()) { call.reject("NFC tidak tersedia atau belum diaktifkan."); return; }
    pendingType = null; pendingText = null;
    getActivity().runOnUiThread(() -> {
      adapter.enableReaderMode(getActivity(), this,
        NfcAdapter.FLAG_READER_NFC_A | NfcAdapter.FLAG_READER_NFC_B |
        NfcAdapter.FLAG_READER_NFC_F | NfcAdapter.FLAG_READER_NFC_V,
        null);
      call.resolve();
    });
  }

  @PluginMethod public void stopScan(PluginCall call) {
    try { if (adapter != null) adapter.disableReaderMode(getActivity()); } catch (Exception ignored) {}
    pendingType = null; pendingText = null; call.resolve();
  }

  @PluginMethod public void writeNdef(PluginCall call) {
    String type = call.getString("recordType", "text");
    String value = call.getString("text", "");
    if (value.isEmpty()) { call.reject("Data kosong."); return; }
    adapter = NfcAdapter.getDefaultAdapter(getActivity());
    if (adapter == null || !adapter.isEnabled()) { call.reject("NFC tidak tersedia atau belum diaktifkan."); return; }
    pendingType = type; pendingText = value;
    getActivity().runOnUiThread(() -> {
      adapter.enableReaderMode(getActivity(), this,
        NfcAdapter.FLAG_READER_NFC_A | NfcAdapter.FLAG_READER_NFC_B |
        NfcAdapter.FLAG_READER_NFC_F | NfcAdapter.FLAG_READER_NFC_V,
        null);
      call.resolve();
    });
  }

  @Override public void onTagDiscovered(Tag tag) {
    String id = bytesToHex(tag.getId());
    IsoDep isoDep = IsoDep.get(tag);
    try {
      if (pendingType != null) {
        NdefRecord record = pendingType.equals("url")
          ? NdefRecord.createUri(pendingText)
          : NdefRecord.createTextRecord("en", pendingText);
        NdefMessage message = new NdefMessage(new NdefRecord[]{record});
        Ndef ndef = Ndef.get(tag);
        if (ndef != null) {
          ndef.connect();
          if (!ndef.isWritable()) throw new Exception("Tag terkunci dan tidak dapat ditulis.");
          if (ndef.getMaxSize() < message.toByteArray().length) throw new Exception("Kapasitas tag tidak cukup.");
          ndef.writeNdefMessage(message);
          ndef.close();
        } else {
          NdefFormatable formatable = NdefFormatable.get(tag);
          if (formatable == null) throw new Exception("Tag ini bukan tag NDEF yang dapat diformat. Writer hanya mendukung tag NDEF yang kompatibel.");
          formatable.connect();
          formatable.format(message);
          formatable.close();
        }
        pendingType = null;
        pendingText = null;
        try { adapter.disableReaderMode(getActivity()); } catch (Exception ignored) {}
        JSObject written = new JSObject();
        written.put("detail", "NDEF berhasil ditulis ke tag " + id);
        notifyListeners("tagWritten", written);
        return;
      }

      JSObject result = new JSObject();
      result.put("id", id);
      if (isoDep != null) {
        result.put("isoDep", true);
        result.put("maxTransceiveLength", isoDep.getMaxTransceiveLength());
        result.put("extendedLengthApduSupported", isoDep.isExtendedLengthApduSupported());
        result.put("historicalBytes", bytesToHex(isoDep.getHistoricalBytes()));
        result.put("hiLayerResponse", bytesToHex(isoDep.getHiLayerResponse()));
        result.put("isoDepTimeoutMs", isoDep.getTimeout());
      }
      NfcA nfcA = NfcA.get(tag);
      if (nfcA != null) {
        result.put("atqa", bytesToHex(nfcA.getAtqa()));
        result.put("sak", String.format(Locale.US, "%02X", nfcA.getSak() & 0xFF));
        result.put("nfcAMaxTransceiveLength", nfcA.getMaxTransceiveLength());
      }
      NfcB nfcB = NfcB.get(tag);
      if (nfcB != null) {
        result.put("applicationData", bytesToHex(nfcB.getApplicationData()));
        result.put("protocolInfo", bytesToHex(nfcB.getProtocolInfo()));
      }
      NfcV nfcV = NfcV.get(tag);
      if (nfcV != null) {
        result.put("dsfId", String.format(Locale.US, "%02X", nfcV.getDsfId() & 0xFF));
        result.put("afi", String.format(Locale.US, "%02X", nfcV.getAfi() & 0xFF));
        result.put("nfcVMaxTransceiveLength", nfcV.getMaxTransceiveLength());
      }
      JSONArray techs = new JSONArray();
      for (String tech : tag.getTechList()) {
        techs.put(tech.substring(tech.lastIndexOf('.') + 1));
      }
      result.put("technologies", techs);
      MifareUltralight ultralight = MifareUltralight.get(tag);
      if (ultralight != null) {
        result.put("mifareUltralightType", ultralight.getType());
        result.put("ultralightMaxTransceiveLength", ultralight.getMaxTransceiveLength());
      }
      MifareClassic mifare = MifareClassic.get(tag);
      if (mifare != null) {
        result.put("mifareType", mifare.getType());
        result.put("sectorCount", mifare.getSectorCount());
        result.put("blockCount", mifare.getBlockCount());
        result.put("memorySize", mifare.getSize());
      }
      NfcF felica = NfcF.get(tag);
      if (felica != null) {
        result.put("felicaSystemCode", bytesToHex(felica.getSystemCode()));
        result.put("felicaManufacturer", bytesToHex(felica.getManufacturer()));
      }

      Ndef ndef = Ndef.get(tag);
      if (ndef == null) {
        NdefFormatable formatable = NdefFormatable.get(tag);
        result.put("ndefSupported", false);
        result.put("formatable", formatable != null);
        result.put("records", new JSONArray());
        result.put("diagnostic", formatable != null
          ? "Tag mendukung NDEF tetapi belum diformat. Gunakan Writer untuk memformat dan menulis."
          : isoDep != null
            ? "Kartu ISO-DEP terdeteksi. Ini dapat berupa e-KTP atau smartcard aman lainnya. Data identitas e-KTP dilindungi dan tidak tersedia sebagai NDEF; NFC Studio hanya menampilkan UID dan metadata teknis. Pembacaan data kependudukan memerlukan sistem serta otorisasi resmi."
            : "Tag terdeteksi, tetapi tidak menyediakan antarmuka NDEF. UID dan teknologi tag berhasil diidentifikasi; isi kartu aman/akses-terbatas tidak dapat dibaca melalui NDEF.");
        notifyListeners("tagRead", result);
        getActivity().runOnUiThread(() -> { try { adapter.disableReaderMode(getActivity()); } catch (Exception ignored) {} });
        return;
      }

      ndef.connect();
      result.put("ndefSupported", true);
      result.put("type", ndef.getType());
      result.put("maxSize", ndef.getMaxSize());
      result.put("writable", ndef.isWritable());
      NdefMessage message = ndef.getNdefMessage();
      ndef.close();

      JSONArray records = new JSONArray();
      if (message != null) {
        for (NdefRecord record : message.getRecords()) {
          JSONObject item = new JSONObject();
          item.put("type", record.getTnf() + ":" + bytesToHex(record.getType()));
          byte[] payload = record.getPayload();
          item.put("payloadBase64", Base64.encodeToString(payload, Base64.NO_WRAP));
          if (record.getTnf() == NdefRecord.TNF_WELL_KNOWN && java.util.Arrays.equals(record.getType(), NdefRecord.RTD_TEXT)) {
            int langLength = payload.length > 0 ? payload[0] & 0x3F : 0;
            if (payload.length > langLength + 1) item.put("text", new String(payload, langLength + 1, payload.length - langLength - 1, Charset.forName("UTF-8")));
          } else if (record.getTnf() == NdefRecord.TNF_WELL_KNOWN && java.util.Arrays.equals(record.getType(), NdefRecord.RTD_URI)) {
            String[] prefixes = {"","http://www.","https://www.","http://","https://"};
            int prefix = payload.length > 0 ? payload[0] & 0xff : 0;
            String suffix = payload.length > 1 ? new String(payload, 1, payload.length - 1, Charset.forName("UTF-8")) : "";
            item.put("url", (prefix < prefixes.length ? prefixes[prefix] : "") + suffix);
          }
          records.put(item);
        }
      }
      result.put("records", records);
      result.put("diagnostic", message == null ? "Tag NDEF kosong. Tag siap ditulisi jika writable." : "Tag NDEF berhasil dibaca.");
      notifyListeners("tagRead", result);
      getActivity().runOnUiThread(() -> { try { adapter.disableReaderMode(getActivity()); } catch (Exception ignored) {} });
    } catch (Exception e) {
      pendingType = null;
      pendingText = null;
      JSObject error = new JSObject();
      error.put("message", e.getMessage() == null ? "Operasi NFC gagal." : e.getMessage());
      notifyListeners("nfcError", error);
    }
  }

  private String bytesToHex(byte[] bytes) {
    StringBuilder sb = new StringBuilder();
    for (byte b : bytes) sb.append(String.format(Locale.US, "%02X", b));
    return sb.toString();
  }
}
