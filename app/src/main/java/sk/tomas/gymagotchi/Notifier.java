package sk.tomas.gymagotchi;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import org.json.JSONArray;
import org.json.JSONObject;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

/** Plánuje vždy jeden najbližší budík pre jedlo a jeden pre vodu. */
public class Notifier extends BroadcastReceiver {
    private static final String CHANNEL = "gymbro";
    private static final int FOOD = 1, WATER = 2;

    static String load(Context c) {
        return c.getSharedPreferences("gym", Context.MODE_PRIVATE).getString("state", "");
    }

    private static int minutes(String hhmm) {
        String[] p = hhmm.split(":");
        return Integer.parseInt(p[0]) * 60 + Integer.parseInt(p[1]);
    }

    private static boolean[] meals(JSONObject s) throws Exception {
        JSONArray a = s.getJSONObject("meals").getJSONArray("on");
        boolean[] on = new boolean[Logic.MEALS.length];
        for (int i = 0; i < on.length; i++) on[i] = a.getBoolean(i);
        return on;
    }

    static void schedule(Context c) {
        try {
            JSONObject s = new JSONObject(load(c));
            JSONObject sleep = s.getJSONObject("sleep"), food = s.getJSONObject("meals"), water = s.getJSONObject("water");
            int from = minutes(sleep.getString("from")), to = minutes(sleep.getString("to"));
            long now = System.currentTimeMillis();
            long nextFood = 0, nextWater = 0;
            if (food.getBoolean("set") && food.getBoolean("notify")) {
                boolean[] on = meals(s);
                int n = 0;
                for (boolean b : on) if (b) n++;
                int[] m = new int[n];
                for (int i = 0, j = 0; i < on.length; i++) if (on[i]) m[j++] = Logic.MEALS[i];
                nextFood = Logic.next(m, from, to, now);
            }
            if (water.getBoolean("notify")) {
                nextWater = Logic.next(Logic.waterSlots(water.getInt("from"), water.getInt("to"), water.getInt("every")), from, to, now);
            }
            set(c, FOOD, nextFood);
            set(c, WATER, nextWater);
        } catch (Exception ignored) {
            // stav ešte nie je uložený
        }
    }

    private static void set(Context c, int type, long when) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent pi = PendingIntent.getBroadcast(c, type, new Intent(c, Notifier.class).putExtra("type", type),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        am.cancel(pi);
        if (when > 0) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, pi);
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        int type = intent.getIntExtra("type", 0);
        if (type != 0) notifyIfNeeded(c, type);
        schedule(c); // aj po reštarte telefónu a po aktualizácii
    }

    private void notifyIfNeeded(Context c, int type) {
        try {
            JSONObject s = new JSONObject(load(c));
            JSONObject sleep = s.getJSONObject("sleep");
            long now = System.currentTimeMillis();
            Calendar cal = Calendar.getInstance();
            int minute = cal.get(Calendar.HOUR_OF_DAY) * 60 + cal.get(Calendar.MINUTE);
            if (sleep.getBoolean("on") || Logic.inSleep(minutes(sleep.getString("from")), minutes(sleep.getString("to")), minute)) return;
            String name = s.optString("name").trim();
            if (name.isEmpty()) name = "Gym Bro";
            if (type == FOOD) {
                if (Logic.hungry(meals(s), s.optLong("lastFood"), now)) show(c, type, name + " je hladný", "Daj mu najesť.");
            } else {
                // rovnaký formát dňa ako Date.toDateString() v JavaScripte
                String today = new SimpleDateFormat("EEE MMM dd yyyy", Locale.US).format(now);
                JSONObject drunk = s.getJSONObject("drunk");
                int ml = today.equals(drunk.optString("day")) ? drunk.optInt("ml") : 0;
                if (ml < s.getJSONObject("water").getInt("goal") && now - s.optLong("lastDrink") > 30 * 60000L) {
                    show(c, type, name + ": čas napiť sa", "Dnes vypité " + ml + " ml.");
                }
            }
        } catch (Exception ignored) {
            // poškodený stav: radšej žiadne upozornenie
        }
    }

    private void show(Context c, int id, String title, String text) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Gym Bro", NotificationManager.IMPORTANCE_DEFAULT));
        PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
        nm.notify(id, new Notification.Builder(c, CHANNEL)
                .setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(title)
                .setContentText(text)
                .setContentIntent(open)
                .setAutoCancel(true)
                .build());
    }
}
