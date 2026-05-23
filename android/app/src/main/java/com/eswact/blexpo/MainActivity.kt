package com.eswact.blexpo

import android.content.Intent
import android.os.Build
import android.os.Bundle
import android.util.Log
import org.json.JSONObject

import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate

import expo.modules.ReactActivityDelegateWrapper
import expo.modules.splashscreen.SplashScreenManager

class MainActivity : ReactActivity() {

  private val pavoResultActions = setOf(
    "pavopay.intent.action.get.device.info.result",
    "pavopay.intent.action.enter.inflight.mode.result",
    "pavopay.intent.action.exit.inflight.mode.result",
  )

  override fun onCreate(savedInstanceState: Bundle?) {
    SplashScreenManager.registerOnActivity(this)
    super.onCreate(null)
    handleIntent(intent)
  }

  override fun getMainComponentName(): String = "main"

  override fun createReactActivityDelegate(): ReactActivityDelegate {
    return ReactActivityDelegateWrapper(
      this,
      BuildConfig.IS_NEW_ARCHITECTURE_ENABLED,
      object : DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled) {}
    )
  }

  override fun invokeDefaultOnBackPressed() {
    if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.R) {
      if (!moveTaskToBack(false)) super.invokeDefaultOnBackPressed()
      return
    }
    super.invokeDefaultOnBackPressed()
  }

  override fun onNewIntent(intent: Intent?) {
    super.onNewIntent(intent)
    if (intent != null) {
      setIntent(intent)
      handleIntent(intent)
    }
  }

  private fun handleIntent(intent: Intent?) {
    if (intent?.action !in pavoResultActions) return

    Log.d("PAVO", "Handling intent: ${intent?.action}")

    val jsonData = bundleToJson(intent!!.extras)
    val payload = JSONObject(jsonData).apply {
      put("action", intent.action)
      put("timestamp", System.currentTimeMillis())
    }.toString()

    PavoModule.sendEventStatic(payload)
  }

  private fun bundleToJson(bundle: Bundle?): String {
    if (bundle == null) return "{}"

    val json = JSONObject()
    try {
      for (key in bundle.keySet()) {
        when (val value = bundle.get(key)) {
          is String, is Int, is Double, is Boolean -> json.put(key, value)
          is Float -> json.put(key, value.toDouble())
          is Long -> json.put(key, value.toDouble())
          is Bundle -> json.put(key, JSONObject(bundleToJson(value)))
          null -> json.put(key, JSONObject.NULL)
          else -> json.put(key, value.toString())
        }
      }
    } catch (e: Exception) {
      Log.e("PAVO", "Error converting bundle to JSON", e)
      json.put("error", "Error parsing data: ${e.message}")
    }

    return json.toString()
  }
}
