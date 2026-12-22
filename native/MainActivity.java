package com.nfcstudio.app;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
  @Override
  public void onCreate(Bundle savedInstanceState) {
    registerPlugin(NFCBridgePlugin.class);
    super.onCreate(savedInstanceState);
  }
}
