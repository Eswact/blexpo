package com.eswact.blexpo

import android.content.Intent
import android.util.Log
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.Promise
import com.facebook.react.modules.core.DeviceEventManagerModule

class PavoModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    companion object {
        private var pendingData: String? = null
        private var moduleInstance: PavoModule? = null

        fun sendEventStatic(data: String) {
            moduleInstance?.sendEvent(data) ?: run {
                Log.w("PAVO", "Module not ready, storing data")
                pendingData = data
            }
        }
    }

    init {
        moduleInstance = this
    }

    override fun getName(): String = "PavoModule"

    @ReactMethod
    fun getPendingResult(promise: Promise) {
        try {
            val data = pendingData
            promise.resolve(data)
            if (data != null) pendingData = null
        } catch (e: Exception) {
            promise.reject("ERROR_PENDING_RESULT", "Could not retrieve pending result", e)
        }
    }

    fun sendEvent(data: String) {
        try {
            if (reactContext.hasActiveCatalystInstance()) {
                reactContext
                    .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                    .emit("PAVO_RESULT", data)
                pendingData = null
            } else {
                pendingData = data
                Log.d("PAVO", "ReactContext not ready, data stored for pending retrieval")
            }
        } catch (e: Exception) {
            Log.e("PAVO", "Error sending event", e)
            pendingData = data
        }
    }

    @ReactMethod
    fun launchPavoIntent(action: String, extrasJson: String?, promise: Promise) {
        try {
            val intent = Intent(action).apply {
                setPackage("tr.com.overtech.overpay_pos_demo")
                addCategory(Intent.CATEGORY_DEFAULT)
                flags = Intent.FLAG_ACTIVITY_NEW_TASK
                type = "application/json"

                extrasJson?.let { jsonString ->
                    try {
                        val json = org.json.JSONObject(jsonString)
                        val keys = json.keys()
                        while (keys.hasNext()) {
                            val key = keys.next()
                            when (val value = json.get(key)) {
                                is String -> putExtra(key, value)
                                is Int -> putExtra(key, value)
                                is Double -> putExtra(key, value)
                                is Boolean -> putExtra(key, value)
                                is org.json.JSONObject -> putExtra(key, value.toString())
                                is org.json.JSONArray -> putExtra(key, value.toString())
                                else -> putExtra(key, value.toString())
                            }
                        }
                    } catch (e: Exception) {
                        Log.e("PAVO", "Error parsing extras JSON", e)
                    }
                }
            }

            reactContext.startActivity(intent)
            promise.resolve(true)
        } catch (e: Exception) {
            Log.e("PAVO", "Error launching intent", e)
            promise.reject("INTENT_LAUNCH_ERROR", "Could not launch intent: ${e.message}", e)
        }
    }
}
