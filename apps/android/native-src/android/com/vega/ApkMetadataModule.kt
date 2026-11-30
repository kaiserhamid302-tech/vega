package com.vega

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import java.io.File

class ApkMetadataModule(
    private val context: ReactApplicationContext,
) : ReactContextBaseJavaModule(context) {
    override fun getName() = "ApkMetadata"

    @Suppress("DEPRECATION")
    @ReactMethod
    fun getPackageName(filePath: String, promise: Promise) {
        try {
            val apkFile = File(filePath)
            if (!apkFile.isFile) {
                promise.reject("APK_NOT_FOUND", "APK file does not exist")
                return
            }

            val packageName = context.packageManager
                .getPackageArchiveInfo(apkFile.absolutePath, 0)
                ?.packageName
            if (packageName.isNullOrBlank()) {
                promise.reject("APK_METADATA_INVALID", "APK package metadata is unavailable")
                return
            }
            promise.resolve(packageName)
        } catch (error: Exception) {
            promise.reject("APK_METADATA_READ_FAILED", error)
        }
    }
}
