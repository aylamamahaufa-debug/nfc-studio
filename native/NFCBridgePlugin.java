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
    ret.put("adapterState", has ? adapter.getAdapterState() : -1);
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
    try {
      if (pendingType != null) {
        NdefRecord record = pendingType.equals("url")
          ? NdefRecord.createUri(pendingText)
          : NdefRecord.createTextRecord("en", pendingText);
        NdefMessage message = new NdefMessage(new NdefRecord[]{record});
        Ndef ndef = Ndef.get(tag);
        if (ndef != null) {
          ndef.connect(); ndef.writeNdefMessage(message); ndef.close();
        } else {
          NdefFormatable formatable = NdefFormatable.get(tag);
          if (formatable == null) throw new Exception("Tag tidak mendukung NDEF.");
          formatable.connect(); formatable.format(message); formatable.close();
        }
        pendingType = null; pendingText = null;
        try { adapter.disableReaderMode(getActivity()); } catch (Exception ignored) {}
        JSObject result = new JSObject(); result.put("detail", "NDEF berhasil ditulis ke tag " + id);
        notifyListeners("tagWritten", result);
        return;
      }
      Ndef ndef = Ndef.get(tag);
      if (ndef == null) throw new Exception("Tag terdeteksi, tetapi tidak mendukung NDEF.");
      ndef.connect();
      NdefMessage message = ndef.getNdefMessage();
      ndef.close();
      JSObject result = new JSObject(); result.put("id", id);
      JSONArray records = new JSONArray();
      if (message != null) for (NdefRecord record : message.getRecords()) {
        JSONObject item = new JSONObject();
        item.put("type", record.getTnf() + ":" + bytesToHex(record.getType()));
        byte[] payload = record.getPayload();
        item.put("payloadBase64", Base64.encodeToString(payload, Base64.NO_WRAP));
        if (record.getTnf() == NdefRecord.TNF_WELL_KNOWN && java.util.Arrays.equals(record.getType(), NdefRecord.RTD_TEXT)) {
          int langLength = payload.length > 0 ? payload[0] & 0x3F : 0;
          if (payload.length > langLength + 1) item.put("text", new String(payload, langLength + 1, payload.length - langLength - 1, Charset.forName("UTF-8")));
        } else if (record.getTnf() == NdefRecord.TNF_WELL_KNOWN && java.util.Arrays.equals(record.getType(), NdefRecord.RTD_URI)) {
          String[] prefixes = {"","http://www.","https://www.","http://","https://"};
          int p = payload.length > 0 ? payload[0] & 0xff : 0;
          String suffix = payload.length > 1 ? new String(payload,1,payload.length-1,Charset.forName("UTF-8")) : "";
          item.put("url", (p < prefixes.length ? prefixes[p] : "") + suffix);
        }
        records.put(item);
      }
      result.put("records", records);
      notifyListeners("tagRead", result);
    } catch (Exception e) {
      JSObject error = new JSObject(); error.put("message", e.getMessage() == null ? "Operasi NFC gagal." : e.getMessage());
      notifyListeners("nfcError", error);
    }
  }

  private String bytesToHex(byte[] bytes) {
    StringBuilder sb = new StringBuilder();
    for (byte b : bytes) sb.append(String.format(Locale.US, "%02X", b));
    return sb.toString();
  }
}
