package expo.modules.devicemanager

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import android.app.AppOpsManager
import android.content.Context
import android.content.Intent
import android.os.Process
import android.provider.Settings
import android.app.usage.UsageStatsManager
import java.util.Calendar

class DeviceManagerModule : Module() {

    override fun definition() = ModuleDefinition {

        Name("DeviceManager")

        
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
            
            val startTime=Calendar.getInstance().apply{
                set(Calendar.HOUR_OF_DAY,0)
                set(Calendar.MINUTE,0)
                set(Calendar.SECOND,0)
                set(Calendar.MILLISECOND,0)
            }.timeInMillis
            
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
    .filter { app ->
        app.packageName != context.packageName &&
        (app.flags and ApplicationInfo.FLAG_SYSTEM) == 0 &&
        (app.flags and ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0
    }
    .map { app ->
        val category = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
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
            
        }
    }
}
