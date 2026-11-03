package expo.modules.fastingnotification

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import expo.modules.kotlin.records.Field
import expo.modules.kotlin.records.Record

private const val CHANNEL_ID = "fasting-timer"
private const val NOTIFICATION_ID = 4210

class OngoingOptions : Record {
  @Field
  val title: String = ""

  @Field
  val body: String = ""

  @Field
  val endsAt: Double = 0.0

  @Field
  val deepLink: String = ""
}

class FastingNotificationModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("FastingNotification")

    AsyncFunction("showOngoing") { options: OngoingOptions ->
      val ctx = context
      ensureChannel(ctx)

      val endsAt = options.endsAt.toLong()
      val remaining = endsAt - System.currentTimeMillis()
      if (remaining <= 0) {
        NotificationManagerCompat.from(ctx).cancel(NOTIFICATION_ID)
        return@AsyncFunction
      }

      val intent = Intent(Intent.ACTION_VIEW, Uri.parse(options.deepLink)).setPackage(ctx.packageName)
      val contentIntent = PendingIntent.getActivity(
        ctx,
        0,
        intent,
        PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
      )

      val notification = NotificationCompat.Builder(ctx, CHANNEL_ID)
        .setSmallIcon(smallIcon(ctx))
        .setColor(Color.parseColor("#F25914"))
        .setContentTitle(options.title)
        .setContentText(options.body)
        .setContentIntent(contentIntent)
        .setCategory(NotificationCompat.CATEGORY_PROGRESS)
        .setPriority(NotificationCompat.PRIORITY_LOW)
        .setOngoing(true)
        .setOnlyAlertOnce(true)
        .setShowWhen(true)
        .setWhen(endsAt)
        .setUsesChronometer(true)
        .setChronometerCountDown(true)
        .setTimeoutAfter(remaining)
        .build()

      // Sem a permissão POST_NOTIFICATIONS (Android 13+) o sistema descarta em silêncio.
      try {
        NotificationManagerCompat.from(ctx).notify(NOTIFICATION_ID, notification)
      } catch (_: SecurityException) {
      }
    }

    AsyncFunction("cancelOngoing") {
      NotificationManagerCompat.from(context).cancel(NOTIFICATION_ID)
    }
  }

  private fun ensureChannel(ctx: Context) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
    val manager = ctx.getSystemService(NotificationManager::class.java)
    if (manager.getNotificationChannel(CHANNEL_ID) != null) return
    val channel = NotificationChannel(CHANNEL_ID, "Timer de Jejum", NotificationManager.IMPORTANCE_LOW).apply {
      setSound(null, null)
      enableVibration(false)
    }
    manager.createNotificationChannel(channel)
  }

  // Ícone monocromático gerado pelo plugin do expo-notifications; cai no ícone do app se faltar.
  private fun smallIcon(ctx: Context): Int {
    val id = ctx.resources.getIdentifier("notification_icon", "drawable", ctx.packageName)
    return if (id != 0) id else ctx.applicationInfo.icon
  }
}
