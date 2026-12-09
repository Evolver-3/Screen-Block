package expo.modules.devicemanager

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.drawable.Drawable
import android.os.Build
import android.os.Process
import android.provider.Settings
import android.util.Base64
import android.app.usage.UsageStatsManager
import java.io.ByteArrayOutputStream

class DeviceManagerModule : Module() {

    //helper converts an Android icon into a string
    private fun drawableToBase64(drawable: Drawable): String {
        val iconSize = 96
        val bitmap = Bitmap.createBitmap(iconSize, iconSize, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)

        drawable.setBounds(0, 0, canvas.width, canvas.height)
        drawable.draw(canvas)

        val output = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.PNG, 100, output)
        bitmap.recycle()

        return Base64.encodeToString(output.toByteArray(), Base64.NO_WRAP)
    }

    override fun definition() = ModuleDefinition {

        //kotlin file name that can be imported for uses
        Name("DeviceManager")

        OnCreate {
            appContext.reactContext?.let { context ->
                UsageLimitService.startIfConfigured(context)
            }
        }

        AsyncFunction("requestUsageAccess") {
            
            //?: is kotlin's null safety operator, it throws an exception if reactContext is null
            val context = appContext.reactContext
                ?: throw Exception("React context unavailable")

            val intent = Intent(Settings.ACTION_USAGE_ACCESS_SETTINGS)
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)

            //to open android settings page
            context.startActivity(intent)
        }

        Function("hasUsageAccess") {
            val context = appContext.reactContext
                ?: throw Exception("React context unavailable")

            val appOps = context.getSystemService(
                Context.APP_OPS_SERVICE
            ) as AppOpsManager

            val mode = appOps.checkOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )

            mode == AppOpsManager.MODE_ALLOWED
        }


        AsyncFunction("getInstalledAppsUsageTime"){
            val context=appContext.reactContext?:throw IllegalStateException("React Context unavailable")
            
            //check if the usage enbles the services
            
            val appOps=context.getSystemService(
                Context.APP_OPS_SERVICE
            ) as AppOpsManager
            
            val accessMode = appOps.checkOpNoThrow(
                AppOpsManager.OPSTR_GET_USAGE_STATS,
                Process.myUid(),
                context.packageName
            )
            
            if (accessMode != AppOpsManager.MODE_ALLOWED) {
                throw IllegalStateException(
                    "Usage Access is not enabled"
                )
            }
            
            //Get android usage stats services.
            
            val usageManager=context.getSystemService(
                Context.USAGE_STATS_SERVICE
            )  as? UsageStatsManager ?: throw IllegalStateException(" Usage stats services unavailable")
            
            val startTime=startOfTodayMillis()
            
            val endTime=System.currentTimeMillis()
            
            // Group usage records by package ID and sum foreground time.
            
            val usageByPackage=usageManager.queryUsageStats(
                UsageStatsManager.INTERVAL_DAILY,
                startTime,
                endTime
            ).orEmpty()
                .groupBy { it.packageName }
                .mapValues { (_, records) -> records.sumOf { it.totalTimeInForeground } }
            
            val packageManager=context.packageManager
            
            val launcherIntent=Intent(Intent.ACTION_MAIN).addCategory(Intent.CATEGORY_LAUNCHER)
            
            val apps = packageManager
                .queryIntentActivities(launcherIntent, 0)
                .mapNotNull { it.activityInfo?.applicationInfo }
                .distinctBy { it.packageName }
                .filter {
                    app -> app.packageName != context.packageName &&
                        (app.flags and ApplicationInfo.FLAG_SYSTEM) == 0 &&
                        (app.flags and ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0
                }.map {
                    app -> val category = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        app.category
                    } else {
                        ApplicationInfo.CATEGORY_UNDEFINED
                    }
            val icon=packageManager.getApplicationIcon(app)
            val iconBase64=drawableToBase64(icon)

            mapOf(
                "packageName" to app.packageName,
                "name" to packageManager.getApplicationLabel(app).toString(),
                "iconBase64" to iconBase64,
                "usageMs" to (usageByPackage[app.packageName] ?: 0L),
                "category" to when (category) {
                    ApplicationInfo.CATEGORY_SOCIAL -> "social"
                    ApplicationInfo.CATEGORY_GAME -> "game"
                    else -> "other"
                }
            )
            }
            apps
        }
        
        AsyncFunction("saveAppLimit"){
            packageName:String,
            limitMs:Double->
            
            val context=appContext.reactContext?:throw IllegalStateException("React context unavailable")
            if (packageName.isBlank() || !limitMs.isFinite() || limitMs <= 0.0) {
                throw IllegalArgumentException("A package name and positive limit are required")
            }

            val limits = context.getSharedPreferences("screenblock_limits", Context.MODE_PRIVATE)
            val saved = limits.edit().putLong(packageName, limitMs.toLong()).commit()
            if (!saved) throw IllegalStateException("Could not save the app limit")

            UsageLimitService.start(context)
        }

        AsyncFunction("removeAppLimit") { packageName: String ->
            val context = appContext.reactContext
                ?: throw IllegalStateException("React context unavailable")
            val limits = context.getSharedPreferences("screenblock_limits", Context.MODE_PRIVATE)
            val removed = limits.edit().remove(packageName).commit()
            if (!removed) throw IllegalStateException("Could not remove the app limit")
            UsageLimitService.cancelLimitNotification(context, packageName)

            if (limits.all.isEmpty()) {
                UsageLimitService.stop(context)
            } else {
                UsageLimitService.start(context)
            }
        }
        
    }
}
