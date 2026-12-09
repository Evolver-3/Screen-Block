package expo.modules.devicemanager

import android.app.AppOpsManager
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.app.usage.UsageStatsManager
import android.content.Context
import android.content.Intent
import android.content.pm.ServiceInfo
import android.os.Build
import android.os.Handler
import android.os.HandlerThread
import android.os.IBinder
import android.os.Process
import android.util.Log

/**
 * Monitors saved daily limits while ScreenBlock has a foreground service running.
 * Limits are stored by DeviceManagerModule in `screenblock_limits`.
 */
class UsageLimitService : Service() {

  companion object {
    private const val TAG = "UsageLimitService"
    private const val LIMITS_PREFS = "screenblock_limits"
    private const val NOTIFICATIONS_PREFS = "screenblock_limit_notifications"
    private const val MONITOR_CHANNEL_ID = "screenblock_usage_monitor"
    private const val ALERT_CHANNEL_ID = "screenblock_limit_alerts"
    private const val MONITOR_NOTIFICATION_ID = 7401
    private const val CHECK_INTERVAL_MS = 60_000L

    //start the service
    fun start(context: Context) {
      val intent = Intent(context, UsageLimitService::class.java)

      //check the android version
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
        //after checking version from Android 8.0 and newer. ask the android to start as a foregroundService
        context.startForegroundService(intent)
      } else {
        //on older android version, starts it using the older service starting  method
        context.startService(intent)
      }
    }

    //stop the service, it stops monitoring
    fun stop(context: Context) {
      context.stopService(Intent(context, UsageLimitService::class.java))
    }


    //cancel the notification associated with one monitored app
    fun cancelLimitNotification(context: Context, appPackageName: String) {
      val notificationId = appPackageName.hashCode() and Int.MAX_VALUE
      context.getSystemService(NotificationManager::class.java)?.cancel(notificationId)
    }
    
    //start only when atleast one limit exist
    fun startIfConfigured(context: Context) {
      val hasLimits = context
        .getSharedPreferences(LIMITS_PREFS, Context.MODE_PRIVATE)
        .all
        .values
        .any { value -> (value as? Number)?.toLong()?.let { it > 0L } == true }

      if (hasLimits) start(context)
    }
  }
  
  //declare a variable to hold a background thread, private and initially null
  private var workerThread: HandlerThread? = null
  
  //declare a handler that will schedule work, initial null
  private var workerHandler: Handler? = null

  //object to implement android's runnable interface
  private val monitorRunnable = object : Runnable {
    
    //this fun will run when the android executes the runnable
    
    override fun run() {
      
      //check for permissions
      if (!hasUsageAccess()) {
        
        //warning message
        Log.w(TAG, "Usage access was revoked; stopping the monitor")
        
        //asks android to stop this UsageLimitService
        stopSelf()
        return
      }

      //load the saved app limits from SharedPreferences
      val limits = readSavedLimits()
      
      //stop the service when the limits has nothing to monitor
      if (limits.isEmpty()) {
        stopSelf()
        return
      }
      
      //comparing the today's usage withe the saved limits
      checkLimits(limits)
      
      //schedule the same Runnable to run again after CHECK_INTERVAL_MS-60 sec
      workerHandler?.postDelayed(this, CHECK_INTERVAL_MS)
    }
  }

  override fun onCreate() {
    super.onCreate()
    
    workerThread = HandlerThread("ScreenBlockUsageMonitor").also { it.start() }
    
    workerHandler = Handler(workerThread!!.looper)
    
    createNotificationChannels()
  }

  override fun onBind(intent: Intent?): IBinder? = null

  override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
    // Android requires a foreground service to show its ongoing notification promptly.
    val notification = buildMonitorNotification()
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
      startForeground(
        MONITOR_NOTIFICATION_ID,
        notification,
        ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE,
      )
    } else {
      startForeground(MONITOR_NOTIFICATION_ID, notification)
    }

    if (!hasUsageAccess() || readSavedLimits().isEmpty()) {
      stopSelf(startId)
      return START_NOT_STICKY
    }

    workerHandler?.removeCallbacks(monitorRunnable)
    workerHandler?.post(monitorRunnable)
    return START_STICKY
  }

  override fun onDestroy() {
    workerHandler?.removeCallbacksAndMessages(null)
    workerThread?.quitSafely()
    workerHandler = null
    workerThread = null
    stopForeground(STOP_FOREGROUND_REMOVE)
    super.onDestroy()
  }

  private fun hasUsageAccess(): Boolean {
    val appOps = getSystemService(Context.APP_OPS_SERVICE) as? AppOpsManager ?: return false
    return appOps.checkOpNoThrow(
      AppOpsManager.OPSTR_GET_USAGE_STATS,
      Process.myUid(),
      packageName,
    ) == AppOpsManager.MODE_ALLOWED
  }

  private fun readSavedLimits(): Map<String, Long> {
    return getSharedPreferences(LIMITS_PREFS, Context.MODE_PRIVATE)
      .all
      .mapNotNull { (packageName, rawLimit) ->
        val limitMs = (rawLimit as? Number)?.toLong() ?: return@mapNotNull null
        if (packageName.isBlank() || limitMs <= 0L) null else packageName to limitMs
      }
      .toMap()
  }

  private fun checkLimits(limits: Map<String, Long>) {
    val usageManager = getSystemService(Context.USAGE_STATS_SERVICE) as? UsageStatsManager
    if (usageManager == null) {
      Log.e(TAG, "UsageStatsManager is unavailable")
      return
    }

    val todayStart = startOfTodayMillis()
    val now = System.currentTimeMillis()
    val usageByPackage = try {
      usageManager.queryUsageStats(
        UsageStatsManager.INTERVAL_DAILY,
        todayStart,
        now,
      ).orEmpty()
        .groupBy { it.packageName }
        .mapValues { (_, records) -> records.sumOf { it.totalTimeInForeground } }
    } catch (error: SecurityException) {
      Log.e(TAG, "Unable to read app usage; usage access may have been revoked", error)
      return
    }

    val todayKey = todayStart.toString()
    val notificationPrefs = getSharedPreferences(NOTIFICATIONS_PREFS, Context.MODE_PRIVATE)

    limits.forEach { (appPackageName, limitMs) ->
      val usedMs = usageByPackage[appPackageName] ?: 0L
      val alreadyNotifiedToday = notificationPrefs.getString(appPackageName, null) == todayKey

      if (usedMs >= limitMs && !alreadyNotifiedToday && postLimitNotification(appPackageName)) {
        notificationPrefs.edit().putString(appPackageName, todayKey).apply()
      }
    }
  }

  private fun createNotificationChannels() {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return

    val notificationManager = getSystemService(NotificationManager::class.java) ?: return
    notificationManager.createNotificationChannel(
      NotificationChannel(
        MONITOR_CHANNEL_ID,
        "Usage monitoring",
        NotificationManager.IMPORTANCE_LOW,
      ).apply {
        description = "Shows that ScreenBlock is monitoring your app limits"
        setShowBadge(false)
      },
    )
    notificationManager.createNotificationChannel(
      NotificationChannel(
        ALERT_CHANNEL_ID,
        "App limit alerts",
        NotificationManager.IMPORTANCE_HIGH,
      ).apply {
        description = "Alerts when a selected app reaches its daily limit"
        enableVibration(true)
        vibrationPattern = longArrayOf(0L, 250L, 150L, 250L)
      },
    )
  }

  private fun buildMonitorNotification(): Notification {
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(this, MONITOR_CHANNEL_ID)
    } else {
      Notification.Builder(this)
    }

    return builder
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setContentTitle("ScreenBlock is active")
      .setContentText("Monitoring your selected app limits")
      .setCategory(Notification.CATEGORY_SERVICE)
      .setOngoing(true)
      .setOnlyAlertOnce(true)
      .build()
  }

  private fun postLimitNotification(appPackageName: String): Boolean {
    val notificationManager = getSystemService(NotificationManager::class.java) ?: return false
    if (!notificationManager.areNotificationsEnabled()) return false

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      val channel = notificationManager.getNotificationChannel(ALERT_CHANNEL_ID)
      if (channel == null || channel.importance == NotificationManager.IMPORTANCE_NONE) return false
    }

    val appName = try {
      packageManager.getApplicationLabel(packageManager.getApplicationInfo(appPackageName, 0)).toString()
    } catch (_: Exception) {
      appPackageName
    }

    val launchIntent = packageManager.getLaunchIntentForPackage(packageName)
    val contentIntent = launchIntent?.let {
      PendingIntent.getActivity(
        this,
        0,
        it.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )
    }

    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      Notification.Builder(this, ALERT_CHANNEL_ID)
    } else {
      Notification.Builder(this).setDefaults(Notification.DEFAULT_VIBRATE)
    }

    val notification = builder
      .setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
      .setContentTitle("$appName limit reached")
      .setContentText("You’ve reached your daily limit for this app.")
      .setCategory(Notification.CATEGORY_REMINDER)
      .setAutoCancel(true)
      .apply { if (contentIntent != null) setContentIntent(contentIntent) }
      .build()

    val notificationId = appPackageName.hashCode() and Int.MAX_VALUE
    return try {
      notificationManager.notify(notificationId, notification)
      true
    } catch (error: SecurityException) {
      Log.w(TAG, "Notification permission is unavailable", error)
      false
    }
  }
}
